export const TODO_STATUSES = {
    UNTOUCHED: "untouched",
    IN_PROGRESS: "in-progress",
    COMPLETED: "completed",
    ARCHIVED: "archived",
  } as const;  
export type ToDoStatus = (typeof TODO_STATUSES)[keyof typeof TODO_STATUSES];

export type ToDo = {
  id: string;// ULID → string に変更（cuidもstringなので）
  title: string;
  status: ToDoStatus;
  description?: string | null;
  deadline?: string | null;
};

