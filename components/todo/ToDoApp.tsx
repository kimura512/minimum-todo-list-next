"use client";

import { useEffect, useState, memo, startTransition } from "react";
import { IoMdRadioButtonOff } from "react-icons/io";
import { CgPlayButtonO } from "react-icons/cg";
import { IoRadioButtonOn } from "react-icons/io5";
import { createToDoAction, updateToDoAction, deleteToDoAction } from "@/app/actions/todos";
import { useRouter } from "next/navigation";
import { type ToDoStatus, type ToDo, TODO_STATUSES } from "@/lib/todos/types";
import ToDoList from "./ToDoList";
import EditToDoModal from "./EditToDoModal";
import { NodeNextRequest } from "next/dist/server/base-http/node";

/** アイコンコンポーネントのProps型 */
type IconProps = { className?: string; size?: number; onClick?: () => void };
const RadioButtonOff = IoMdRadioButtonOff as React.ComponentType<IconProps>;
const PlayButtonO = CgPlayButtonO as React.ComponentType<IconProps>;
const RadioButtonOn = IoRadioButtonOn as React.ComponentType<IconProps>;

/** ソート方法のオプション */
const SORT_BY_OPTIONS = {
  NONE: "none",
  DEADLINE: "deadline",
  TITLE: "title",
} as const;
/** ソート方法の型 */
type SortBy = (typeof SORT_BY_OPTIONS)[keyof typeof SORT_BY_OPTIONS];

/**
 * 新規ToDo追加フォーム（分離して親の再レンダリングを防ぐ）
 * @param props.onAdd - ToDo追加時のコールバック
 */
const AddToDoForm = memo(function AddToDoForm({ onAdd }: { onAdd: (title: string) => void }) {
  const [title, setTitle] = useState("");

  const handleSubmit = () => {
    if (title.trim() === "") return;
    onAdd(title);
    setTitle("");
  };

  return (
    <>
      <input
        className="add-input"
        type="text"
        placeholder="新規 To Do"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
      />
      <button className="add-button" onClick={handleSubmit}>追加</button>
    </>
  );
});

/**
 * ToDoアプリのメインコンポーネント
 * ToDoの追加・編集・削除・ステータス変更・フィルター・ソート機能を提供する
 * @param props.initialToDos - サーバーから取得した初期ToDoリスト
 */
export default function ToDoApp({ initialToDos }: { initialToDos: ToDo[] }) {
    const [toDoList, setToDoList] = useState<ToDo[]>(initialToDos);
    // initialToDosが変わったらtoDoListを更新
    useEffect(() => {
      setToDoList(initialToDos);
    }, [initialToDos]);
    // loadingIdのstateを追加
    const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
    const [editingTodo, setEditingTodo] = useState<ToDo | undefined>();
    const [filterStatus, setFilterStatus] = useState<ToDoStatus | "none">("none");
    const filteredToDoList = filterStatus === "none"
        ? toDoList
        : toDoList.filter(t => t.status === filterStatus);
    const [sortBy, setSortBy] = useState<SortBy>(SORT_BY_OPTIONS.NONE);
    const sortedToDoList = sortBy === SORT_BY_OPTIONS.NONE
        ? filteredToDoList
        : [...filteredToDoList].sort((a, b) => {
            if (sortBy === SORT_BY_OPTIONS.DEADLINE) {
              // 期限でソート
              const ad = a.deadline ?? "9999-12-31";
              const bd = b.deadline ?? "9999-12-31";
              return ad.localeCompare(bd);
            } else if (sortBy === SORT_BY_OPTIONS.TITLE) {
              // タイトルでソート
              return a.title.localeCompare(b.title);            
            } else {
              // ソートなし
                return 0;
            }
        });
    const sortedUntouched = sortedToDoList.filter(t => t.status === TODO_STATUSES.UNTOUCHED);
    const sortedInProgress = sortedToDoList.filter(t => t.status === TODO_STATUSES.IN_PROGRESS);
    const sortedCompleted = sortedToDoList.filter(t => t.status === TODO_STATUSES.COMPLETED);
    const sortedArchived = sortedToDoList.filter(t => t.status === TODO_STATUSES.ARCHIVED);
    const listConfigs = [
      { 
        title: "未着手", 
        todos: sortedUntouched, 
        statusIcon: <RadioButtonOff className="list-item-status" size={20} />,
        nextStatus: TODO_STATUSES.IN_PROGRESS, 
        className: "untouched",
        showAlways: true,
      },
      { 
        title: "進行中", 
        todos: sortedInProgress, 
        statusIcon: <PlayButtonO className="list-item-status" size={20} />,
        nextStatus: TODO_STATUSES.COMPLETED, 
        className: "in-progress",
        showAlways: true,
      },
      { 
        title: "完了", 
        todos: sortedCompleted, 
        statusIcon: <RadioButtonOn className="list-item-status" size={20} />,
        nextStatus: TODO_STATUSES.ARCHIVED, 
        className: "completed",
        showAlways: true,
      },
      {
        title: "アーカイブ",
        todos: sortedArchived,
        statusIcon: <RadioButtonOn className="list-item-status" size={20} />,
        nextStatus: TODO_STATUSES.ARCHIVED,
        className: "archived",
        showAlways: false,
      }
    ];
    const router = useRouter();
    const addToDo = async (title: string) => {
      await createToDoAction({ title, status: TODO_STATUSES.UNTOUCHED } as Omit<ToDo, "id">);
      router.refresh();
    };
    /**
     * ステータスを更新する関数（オプティミスティック更新）
     * @param id - 更新対象のToDoのID
     * @param status - 更新後のステータス
     */
    const updateStatus = async(id: string, status: ToDoStatus) => {
      const existing = toDoList.find(t => t.id === id);
      if (!existing) return;
      /* loadingIdの状態を更新 */
      setLoadingIds(prev => new Set(prev).add(id));
      try{
        // Server Actionの戻り値を使う
        const updated = await updateToDoAction({ ...existing, status } as ToDo);
        // stateを直接更新（router.refreshは使わない）
        setToDoList(prev => prev.map(t => t.id === id ? updated : t));
      } catch(error){
        console.error("ステータス更新に失敗しました", error);
        alert("ステータス更新に失敗しました。レコードが見つかりません。");
      } finally{
        /* loadingIdの状態を更新 */
        setLoadingIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }
    };
    /**
     * 編集モーダルを開く関数
     * @param toDo - 編集対象のToDoオブジェクト
     */
    const editToDo = async(toDo: ToDo) => {
      setEditingTodo(toDo);
    };
    /**
     * 編集モーダルで保存する関数
     * @param updated - 更新後のToDoオブジェクト
     */
    const saveToDo = async (updated: ToDo) => {
      await updateToDoAction(updated);
      setEditingTodo(undefined);
      router.refresh();
    };
    /**
     * 削除するときの関数
     * @param id - 削除対象のToDoのID
     */
    const deleteToDo = async(id: string) => {
      const result = window.confirm("本当に削除しますか？");
      if(!result) return;
      try{
      await deleteToDoAction(id);
      } catch(error){
        console.error("削除に失敗しました", error);
        alert("削除に失敗しました。レコードが見つかりません。");
      } finally{
        router.refresh();
      }
    };
    
    return (
    /* カラムコンテナ */
    <div className="column-container">
      <h1>Minimum To Do List Next</h1>
      {editingTodo && <EditToDoModal todo={editingTodo} onClose={() => setEditingTodo(undefined)} onSave={saveToDo} />}
      {/* メニュー */}
        <div className="menu">
          {/* 新規ToDo追加フォーム */}
          <AddToDoForm onAdd={addToDo} />
          {/* ステータスフィルタリングセレクトボックス */}
            <select className="filter-button" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as ToDoStatus | "none")}>
              <option value="none">フィルターなし</option>
              <option value={TODO_STATUSES.UNTOUCHED}>未着手</option>
              <option value={TODO_STATUSES.IN_PROGRESS}>進行中</option>
              <option value={TODO_STATUSES.COMPLETED}>完了</option>
              <option value={TODO_STATUSES.ARCHIVED}>アーカイブ</option>
            </select>
          {/* 期限でソートセレクトボックス */}
            <select className="sort-button" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
              <option value="none">ソートなし</option>
              <option value="deadline">期限</option>
              <option value="title">タイトル</option>
            </select>
        </div>
      {/* ToDoリストコンポーネント */}
        {listConfigs
          .filter(config => config.showAlways || filterStatus === TODO_STATUSES.ARCHIVED)
          .map(config => (
            <ToDoList key={config.className} title={config.title} todos={config.todos} statusIcon={config.statusIcon} nextStatus={config.nextStatus} className={config.className} onUpdateStatus={updateStatus} onEdit={editToDo} onDelete={deleteToDo} loadingIds={loadingIds} />
          ))
      }
    </div>
    );
}

/**
 * テキストを省略表示するコンポーネント
 * 指定文字数を超える場合は「…」で省略し、クリックで全文表示
 * @param props.className - CSSクラス名
 * @param props.text - 表示するテキスト
 * @param props.limit - 省略表示する文字数（デフォルト: 10）
 */
export function ExpandableText({
  className,
  text,
  limit = 10,
}: {
  className?: string;
  text?: string;
  limit?: number;
}) {
  const [open, setOpen] = useState(false);

  if (!text) return null;

  const isLong = text.length > limit;
  const shown = !open && isLong ? text.slice(0, limit) + "…" : text;

  return (
    <span
      onClick={() => isLong && setOpen((v) => !v)}
      style={{ cursor: isLong ? "pointer" : "default" }}
      title={isLong ? "クリックで全文" : undefined}
    >
      {shown}
    </span>
  );
}