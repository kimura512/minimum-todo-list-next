"use server";

import repo from "@/lib/todos/repo";
import { type ToDo } from "@/lib/todos/types";
import { revalidatePath } from "next/cache";

/**
 * 新規ToDoを作成するServer Action
 * @param data - 作成するToDoデータ（idは自動生成されるため不要）
 * @returns 作成されたToDoオブジェクト
 */
export async function createToDoAction(data: Omit<ToDo, "id">) {
  const toDo = await repo.createToDo(data);
  revalidatePath("/");
  return toDo;
}

/**
 * 既存のToDoを更新するServer Action
 * @param data - 更新するToDoデータ（id必須）
 * @returns 更新されたToDoオブジェクト
 */
export async function updateToDoAction(data: ToDo) {
  const toDo = await repo.updateToDo(data);
  revalidatePath("/");
  return toDo;
}

/**
 * ToDoを削除するServer Action
 * @param id - 削除対象のToDoのID
 */
export async function deleteToDoAction(id: string) {
  await repo.deleteToDo(id);
  revalidatePath("/");
}