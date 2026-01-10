/*
3.2 Server Actionを作成（app/actions/todos.ts）
createTodo Server Actionを実装
repo.createTodo()を呼び出し
revalidatePath('/')でページを再取得
*/

"use server";
import repo from "@/lib/todos/repo";
import { type ToDo } from "@/lib/todos/types";
import { revalidatePath } from "next/cache";

// 新規ToDoを作成（idは不要なのでOmit）
export async function createToDoAction(data: Omit<ToDo, "id">) {
  const toDo = await repo.createToDo(data);
  revalidatePath("/");
  return toDo;
}

// ToDoを更新
export async function updateToDoAction(data: ToDo) {
  const toDo = await repo.updateToDo(data);
  revalidatePath("/");
  return toDo;
}

// ToDoを削除
export async function deleteToDoAction(id: string) {
  await repo.deleteToDo(id);
  revalidatePath("/");
}