import { PrismaClient, $Enums } from "@/lib/generated/prisma/client";
import { TODO_STATUSES, type ToDo, type ToDoStatus } from "@/lib/todos/types";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

// PostgreSQL接続プールを作成
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || process.env.DIRECT_URL,
});

// Prismaアダプターを作成
const adapter = new PrismaPg(pool);

// PrismaClientをadapter付きで初期化
const prisma = new PrismaClient({ adapter });


// PrismaのToDoStatus（大文字・アンダースコア）をアプリのToDoStatus（小文字・ハイフン）に変換
function mapPrismaStatusToAppStatus(prismaStatus: $Enums.ToDoStatus): ToDoStatus {
  const statusMap: Record<$Enums.ToDoStatus, ToDoStatus> = {
    UNTOUCHED: TODO_STATUSES.UNTOUCHED,        // "untouched"
    IN_PROGRESS: TODO_STATUSES.IN_PROGRESS,     // "in-progress"
    COMPLETED: TODO_STATUSES.COMPLETED,         // "completed"
    ARCHIVED: TODO_STATUSES.ARCHIVED,            // "archived"
  };
  return statusMap[prismaStatus];
}

// 逆変換：アプリのToDoStatus → PrismaのToDoStatus
function mapAppStatusToPrismaStatus(appStatus: ToDoStatus): $Enums.ToDoStatus {
  const statusMap: Record<ToDoStatus, $Enums.ToDoStatus> = {
    [TODO_STATUSES.UNTOUCHED]: $Enums.ToDoStatus.UNTOUCHED,
    [TODO_STATUSES.IN_PROGRESS]: $Enums.ToDoStatus.IN_PROGRESS,
    [TODO_STATUSES.COMPLETED]: $Enums.ToDoStatus.COMPLETED,
    [TODO_STATUSES.ARCHIVED]: $Enums.ToDoStatus.ARCHIVED,
  };
  return statusMap[appStatus];
}

// PrismaのToDoをアプリのToDo型に変換
function mapPrismaToDoToAppToDo(prismaToDo: any): ToDo {
  return {
    id: prismaToDo.id,
    title: prismaToDo.title,
    status: mapPrismaStatusToAppStatus(prismaToDo.status),
    description: prismaToDo.description,
    deadline: prismaToDo.deadline 
      ? prismaToDo.deadline.toISOString().split('T')[0]  // DateTime → "YYYY-MM-DD"
      : null,
  };
}

export default {
  getToDos: async (): Promise<ToDo[]> => {
    const prismaToDos = await prisma.toDo.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return prismaToDos.map(mapPrismaToDoToAppToDo);
  },
  createToDo: async (toDo: Omit<ToDo, "id">): Promise<ToDo> => {
    const prismaToDo = await prisma.toDo.create({
      data: {
        title: toDo.title,
        status: mapAppStatusToPrismaStatus(toDo.status),
        description: toDo.description,
        deadline: toDo.deadline ? new Date(toDo.deadline) : null,
      },
    });
    return mapPrismaToDoToAppToDo(prismaToDo);
  },
  updateToDo: async (toDo: ToDo): Promise<ToDo> => {
    const prismaToDo = await prisma.toDo.update({
      where: { id: toDo.id },
      data: {
        title: toDo.title,
        status: mapAppStatusToPrismaStatus(toDo.status),
        description: toDo.description,
        deadline: toDo.deadline ? new Date(toDo.deadline) : null,
      },
    });
    return mapPrismaToDoToAppToDo(prismaToDo);
  },
  deleteToDo: async (id: string): Promise<void> => {
    await prisma.toDo.delete({
      where: { id },
    });
  },
};