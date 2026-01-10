# 学習記録 - ToDo List アプリ開発

## 2026-01-10 の学び

---

## 1. Next.js App Router の設計

### Server Components vs Client Components

| 種類 | 特徴 | 使う場面 |
|------|------|---------|
| **Server Component** | サーバーでレンダリング、DB直接アクセス可 | データ取得、SEO重要なページ |
| **Client Component** | ブラウザで動く、`useState`等使用可 | インタラクティブなUI |

```typescript
// Server Component (page.tsx)
export default async function Home() {
  const data = await repo.getToDos();  // DB直接アクセスOK
  return <ClientComponent initialData={data} />;
}

// Client Component
"use client";
export default function ClientComponent({ initialData }) {
  const [state, setState] = useState(initialData);
  // ...
}
```

### Server Actions

- `"use server"` ディレクティブで定義
- クライアントから直接呼べるサーバー側関数
- `revalidatePath()` でキャッシュを無効化

```typescript
"use server";
export async function updateToDoAction(data: ToDo) {
  const result = await repo.updateToDo(data);
  revalidatePath("/");
  return result;
}
```

---

## 2. `router.refresh()` の落とし穴

### 問題
`router.refresh()` は **データ取得を待たない**！

```typescript
// ❌ 悪い例
await updateToDoAction(data);
router.refresh();  // これは待たない！キャッシュが返ることがある
setLoadingIds(...)  // ローディング解除しちゃう
```

### 解決策
Server Action の戻り値を使って state を直接更新：

```typescript
// ✅ 良い例
const updated = await updateToDoAction(data);
setToDoList(prev => prev.map(t => t.id === id ? updated : t));
```

---

## 3. Prisma + Supabase

### ビルド時に `prisma generate` が必要

```json
// package.json
{
  "scripts": {
    "build": "prisma generate && next build"
  }
}
```

### 型変換が必要

Prisma の型（`UNTOUCHED`）とアプリの型（`"untouched"`）は別物：

```typescript
function mapPrismaStatusToAppStatus(prismaStatus: $Enums.ToDoStatus): ToDoStatus {
  const statusMap = {
    UNTOUCHED: "untouched",
    IN_PROGRESS: "in-progress",
    // ...
  };
  return statusMap[prismaStatus];
}
```

---

## 4. Vercel デプロイ

### リージョン設定（重要！）

```json
// vercel.json
{
  "regions": ["hnd1"]  // Tokyo
}
```

Supabase と同じリージョンにすると速い！

### 環境変数

| 変数 | 用途 |
|------|------|
| `DATABASE_URL` | アプリからの接続（Pooler） |
| `DIRECT_URL` | マイグレーション用（Direct） |

**`NEXT_PUBLIC_` は DB接続には絶対つけない！**（セキュリティリスク）

---

## 5. パフォーマンス最適化

### 入力フィールドを分離

入力のたびに親コンポーネント全体が再レンダリングされる問題：

```typescript
// ❌ 悪い例：親に state がある
function Parent() {
  const [inputValue, setInputValue] = useState("");  // 入力のたびに全体再レンダリング
}

// ✅ 良い例：子に state を閉じ込める
const InputForm = memo(function InputForm({ onSubmit }) {
  const [value, setValue] = useState("");  // 親は再レンダリングされない
});
```

---

## 6. ローディング状態の管理

### アイテム単位でローディング表示

```typescript
const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());

const updateStatus = async (id: string) => {
  setLoadingIds(prev => new Set(prev).add(id));  // 開始
  try {
    await updateToDoAction(...);
  } finally {
    setLoadingIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });  // 終了
  }
};
```

---

## 7. フォントの適用

### next/font を使う

```typescript
// layout.tsx
import { Geist } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// CSS変数を body に設定
<body className={geistSans.variable}>
```

```css
/* style.css で使う */
* {
  font-family: var(--font-geist-sans), sans-serif;
}
```

---

## 8. 設計パターン

### Container/Presentational パターン

| 役割 | 責務 |
|------|------|
| **Container** (ToDoApp) | ロジック、状態管理、Server Action呼び出し |
| **Presentational** (ToDoList) | 表示のみ、props を受け取って描画 |

### スケールする場合

ロジックが増えたら **カスタムフック** に切り出す：

```typescript
// hooks/useToDos.ts
export function useToDos(initialToDos: ToDo[]) {
  // 全てのロジックをここに
  return { toDoList, addToDo, updateStatus, ... };
}

// ToDoApp.tsx
const { toDoList, addToDo } = useToDos(initialToDos);
// UIだけに集中
```

---

## まとめ

1. **Server/Client の分離** を意識する
2. **`router.refresh()` よりServer Actionの戻り値** を使う
3. **ローディング状態** でUXを改善
4. **リージョン設定** でパフォーマンス改善
5. **コンポーネント分離** で再レンダリングを防ぐ
