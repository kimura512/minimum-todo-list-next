import { ToDo, ToDoStatus } from "@/lib/todos/types";
import { CiTrash, CiEdit } from "react-icons/ci"; // 削除・編集アイコン
import { ExpandableText } from "./ToDoApp";

const TrashIcon = CiTrash as React.ComponentType<IconProps>;
const EditIcon = CiEdit as React.ComponentType<IconProps>;

type IconProps = { className?: string; size?: number; onClick?: () => void };

type ToDoListProps = {
    title: string;
    todos: ToDo[];
    statusIcon: React.ReactNode;
    nextStatus: ToDoStatus;
    className: string;
    onUpdateStatus: (id: string, status: ToDoStatus) => void;
    onEdit: (toDo: ToDo) => void;
    onDelete: (id: string) => void;
  };
  
export default function ToDoList({ title, todos, statusIcon, nextStatus, className, onUpdateStatus, onEdit, onDelete }: ToDoListProps) {
return (
    <div className={`list ${className}`}>
    <h4>{title}</h4>
    <ul>
        {todos.map(t => (
        <li key={t.id} style={{ viewTransitionName: t.id }} className="list-item">
            <div className="list-item-left-wrapper">
            <span onClick={() => onUpdateStatus(t.id, nextStatus)}>{statusIcon}</span>
            <p className="list-item-title">{t.title}</p>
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