import { ULID } from "ulid";

export const TODO_STATUSES = {
    UNTOUCHED: "untouched",
    IN_PROGRESS: "in-progress",
    COMPLETED: "completed",
    ARCHIVED: "archived",
  } as const;  
export type ToDoStatus = (typeof TODO_STATUSES)[keyof typeof TODO_STATUSES];

export type ToDo = {
  id: ULID;
  title: string;
  status: ToDoStatus;
  description?: string | null;
  deadline?: string | null;
};

