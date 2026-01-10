import { ToDo, ToDoStatus } from "@/lib/todos/types";
import { CiTrash, CiEdit } from "react-icons/ci";
import { ExpandableText } from "./ToDoApp";

/** アイコンコンポーネントのProps型 */
type IconProps = { className?: string; size?: number; onClick?: () => void };

const TrashIcon = CiTrash as React.ComponentType<IconProps>;
const EditIcon = CiEdit as React.ComponentType<IconProps>;

/** ToDoListコンポーネントのProps型 */
type ToDoListProps = {
  /** リストのタイトル（例: "未着手", "進行中"） */
  title: string;
  /** 表示するToDoの配列 */
  todos: ToDo[];
  /** ステータスを示すアイコン */
  statusIcon: React.ReactNode;
  /** アイコンクリック時に遷移する次のステータス */
  nextStatus: ToDoStatus;
  /** スタイル用のCSSクラス名 */
  className: string;
  /** ステータス更新時のコールバック */
  onUpdateStatus: (id: string, status: ToDoStatus) => void;
  /** 編集ボタンクリック時のコールバック */
  onEdit: (toDo: ToDo) => void;
  /** 削除ボタンクリック時のコールバック */
  onDelete: (id: string) => void;
  /** ローディング中のIDのSet */
  loadingIds: Set<string>;
};

/**
 * ToDoリストを表示するコンポーネント
 * ステータスごとにグループ化されたToDoアイテムを一覧表示する
 * @param props - ToDoListProps
 */
export default function ToDoList({ title, todos, statusIcon, nextStatus, className, onUpdateStatus, onEdit, onDelete, loadingIds }: ToDoListProps) {
return (
    <div className={`list ${className}`}>
    <h4>{title}</h4>
    <ul>
        {todos.map(t => (
        <li key={t.id} style={{ viewTransitionName: t.id }} className="list-item">
            <div className="list-item-left-wrapper">
            {loadingIds.has(t.id) ? (
            <span className="loading-spinner">⏳</span>
          ) : (
            <span onClick={() => onUpdateStatus(t.id, nextStatus)}>{statusIcon}</span>
          )}<p className="list-item-title">{t.title}</p>
            </div>
            <div className="list-item-right-wrapper">
            <EditIcon size={20} className="list-item-button" onClick={() => onEdit(t)} />
            <TrashIcon size={20} className="list-item-button" onClick={() => onDelete(t.id)} />
            <p className="list-item-deadline">{t.deadline}</p>
            <ExpandableText className="list-item-description" text={t.description || undefined} limit={10} />
            </div>
        </li>
        ))}
    </ul>
    </div>
);
}