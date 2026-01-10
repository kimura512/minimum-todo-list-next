import { ToDo, ToDoStatus } from "@/lib/todos/types";
import { useState } from "react";
import { TODO_STATUSES } from "@/lib/todos/types";

/** EditToDoModalコンポーネントのProps型 */
type EditToDoModalProps = {
  /** 編集対象のToDoオブジェクト */
  todo: ToDo;
  /** モーダルを閉じる時のコールバック */
  onClose: () => void;
  /** 保存ボタン押下時のコールバック */
  onSave: (t: ToDo) => void;
};

/**
 * ToDo編集用モーダルコンポーネント
 * タイトル、ステータス、詳細、期限を編集できる
 * @param props - EditToDoModalProps
 */
export default function EditToDoModal({ todo, onClose, onSave }: EditToDoModalProps) {
    const [title, setTitle] = useState(todo.title);    
    const [status, setStatus] = useState(todo.status);
    const [description, setDescription] = useState(todo.description || "");
    const [deadline, setDeadline] = useState(todo.deadline || "");  
    return (
      <div className="edit-todo-modal-overlay">
        <div className="edit-todo-modal-container">
          <h3>編集</h3>
          <label className="edit-todo-modal-label">タイトル</label>
          <input className="edit-todo-modal-input" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label className="edit-todo-modal-label">ステータス</label>
          <select className="edit-todo-modal-select" value={status} onChange={(e) => setStatus(e.target.value as ToDoStatus)}>
            <option value={TODO_STATUSES.UNTOUCHED}>未着手</option>
            <option value={TODO_STATUSES.IN_PROGRESS}>進行中</option>
            <option value={TODO_STATUSES.COMPLETED}>完了</option>
            <option value={TODO_STATUSES.ARCHIVED}>アーカイブ</option>
          </select>
          <label className="edit-todo-modal-label">詳細</label>
          <textarea className="edit-todo-modal-textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
          <label className="edit-todo-modal-label">期限</label>
          <input className="edit-todo-modal-input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          <div className="edit-todo-modal-button-container">
            <button className="edit-todo-modal-button" onClick={() => onSave({ ...todo, title, status, description, deadline})}>保存</button>
            <button className="edit-todo-modal-button" onClick={onClose}>キャンセル</button>
          </div>
          </div>
      </div>
    );
  }
  