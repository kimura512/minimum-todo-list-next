"use client";

import { useEffect, useState } from "react";
import { IoMdRadioButtonOff } from "react-icons/io"; // 未着手
import { CgPlayButtonO } from "react-icons/cg"; // 進行中
import { IoRadioButtonOn } from "react-icons/io5"; // 完了・アーカイブ
import { CiTrash, CiEdit } from "react-icons/ci"; // 削除・編集アイコン
import EditToDoModal from "./EditToDoModal";

import { createToDoAction, updateToDoAction, deleteToDoAction } from "@/app/actions/todos";
import { useRouter } from "next/navigation";
import ToDoList from "./ToDoList";

// 型アサーションでアイコンコンポーネントをラップ
type IconProps = { className?: string; size?: number; onClick?: () => void };
const RadioButtonOff = IoMdRadioButtonOff as React.ComponentType<IconProps>;
const PlayButtonO = CgPlayButtonO as React.ComponentType<IconProps>;
const RadioButtonOn = IoRadioButtonOn as React.ComponentType<IconProps>;
const EditIcon = CiEdit as React.ComponentType<IconProps>;

/**
* @description ToDoListコンポーネント
* ToDoリストを表示するコンポーネント
* タイトル、ステータス、期限、詳細からなります。
* ステータスは、未着手、進行中、完了、アーカイブの4つのステータスがあります。
* 期限は、日付で表示されます。
* 詳細は、テキストで表示されます。
* @function ToDoList
* @param {ToDo[]} toDoList - ToDoリスト
* @param {ToDo[]} filteredToDoList - フィルターされたToDoリスト
* @param {ToDo[]} sortedToDoList - ソートされたToDoリスト
* @param {ToDo[]} sortedUntouched - 未着手のToDoリスト
* @param {ToDo[]} sortedInProgress - 進行中のToDoリスト
* @param {ToDo[]} sortedCompleted - 完了のToDoリスト
* @param {ToDo[]} sortedArchived - アーカイブのToDoリスト
* @param {void} addToDo - ToDoを追加する関数
* @param {void} updateStatus - ToDoのステータスを更新する関数
* @param {void} editToDo - ToDoを編集する関数
* @param {void} deleteToDo - ToDoを削除する関数
* @param {void} setToDoList - ToDoリストを設定する関数
* @param {void} setNewToDoTitle - 新規ToDoのタイトルを設定する関数
* @param {void} setEditingTodo - 編集中のToDoを設定する関数
* @param {void} setFilterStatus - フィルターステータスを設定する関数
* @param {void} setSortBy - ソートステータスを設定する関数
* @function EditTodoModal
* @param {ToDo} todo - ToDo
* @param {void} onClose - モーダルを閉じる関数
* @param {void} onSave - ToDoを保存する関数
* @function ExpandableText
* @param {string} text - テキスト
* @param {number} limit - 省略表示する文字数
* @function ExpandableText
* @param {string} text - テキスト
* @param {number} limit - 省略表示する文字数
* @param {void} setOpen - モーダルを開く関数
* @param {boolean} open - モーダルが開いているかどうか
* @param {boolean} isLong - テキストが長いかどうか
* @param {string} shown - 省略表示されたテキスト
* @returns {React.ReactNode}
*/

// 型定義
import { type ToDoStatus, type ToDo } from "@/lib/todos/types";
import { TODO_STATUSES } from "@/lib/todos/types";
type SortBy = "none" | "deadline" | "title";

// メインコンポーネント
export default function ToDoApp({ initialToDos }: { initialToDos: ToDo[] }) {
    const [toDoList, setToDoList] = useState<ToDo[]>(initialToDos);
    // initialToDosが変わったらtoDoListを更新
    useEffect(() => {
      setToDoList(initialToDos);
    }, [initialToDos]);
    const [newToDoTitle, setNewToDoTitle] = useState<string>("");
    const [editingTodo, setEditingTodo] = useState<ToDo | undefined>();
    const [filterStatus, setFilterStatus] = useState<ToDoStatus | "none">("none");
    const filteredToDoList = filterStatus === "none"
        ? toDoList
        : toDoList.filter(t => t.status === filterStatus);
    const [sortBy, setSortBy] = useState<SortBy>("none");
    const sortedToDoList = sortBy === "none"
        ? filteredToDoList
        : [...filteredToDoList].sort((a, b) => {
            if (sortBy === "deadline") {
              // 期限でソート
              const ad = a.deadline ?? "9999-12-31";
              const bd = b.deadline ?? "9999-12-31";
              return ad.localeCompare(bd);
            } else if (sortBy === "title") {
              // タイトルでソート
              return a.title.localeCompare(b.title);            
            } else {
              // ソートなし
                return 0;
            }
        });
    //console.log(sortedToDoList);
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
      if (title.trim() === "") return;
      await createToDoAction({ title, status: TODO_STATUSES.UNTOUCHED } as Omit<ToDo, "id">);
      setNewToDoTitle("");
      router.refresh();
    };
    const updateStatus = async(id: string, status: ToDoStatus) => {
      const existing = toDoList.find(t => t.id === id);
      if (!existing) return;
      await updateToDoAction({ ...existing, status } as ToDo);
      router.refresh();
    };
    // 編集モーダルを開く関数
    const editToDo = async(toDo: ToDo) => {
      setEditingTodo(toDo);
    };
    // 編集モーダルで保存する関数
    const saveToDo = async (updated: ToDo) => {
      await updateToDoAction(updated);
      setEditingTodo(undefined);
      router.refresh();
    };
    // 削除するときの関数
    const deleteToDo = async(id: string) => {
      console.log("deleteToDo", id);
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
          {editingTodo && 
          /* 編集モーダル */
          (<EditToDoModal
              todo={editingTodo}
              onClose={() => setEditingTodo(undefined)}
              onSave={saveToDo}
          />)
          }
          {/* メニュー */}
          <div className="menu">
            {/* 新規 To Do 追加入力フィールド */}
            <input className="add-input" type="text" placeholder="新規 To Do" value={newToDoTitle} onChange={(e) => setNewToDoTitle(e.target.value)} />
            {/* 新規 To Do 追加ボタン */}
            <button className="add-button" onClick={() => addToDo(newToDoTitle)}>追加</button>
            {/* ステータスフィルタリングボタン */}
              <select className="filter-button" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as ToDoStatus)}>
                <option value="none">フィルターなし</option>
                <option value={TODO_STATUSES.UNTOUCHED}>未着手</option>
                <option value={TODO_STATUSES.IN_PROGRESS}>進行中</option>
                <option value={TODO_STATUSES.COMPLETED}>完了</option>
                <option value={TODO_STATUSES.ARCHIVED}>アーカイブ</option>
            </select>
            {/* 期限でソートボタン */}
            <select className="sort-button" value={sortBy} onChange={(e) => setSortBy(e.target.value as SortBy)}>
                <option value="none">ソートなし</option>
                <option value="deadline">期限</option>
                <option value="title">タイトル</option>
            </select>
          </div>
          {listConfigs
            .filter(config => config.showAlways || filterStatus === TODO_STATUSES.ARCHIVED)
            .map(config => (
              <ToDoList key={config.className} title={config.title} todos={config.todos} statusIcon={config.statusIcon} nextStatus={config.nextStatus} className={config.className} onUpdateStatus={updateStatus} onEdit={editToDo} onDelete={deleteToDo} />
            ))
          }
        </div>
    );
}

// テキストを省略表示するコンポーネント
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