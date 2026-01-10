import repo from "@/lib/todos/repo";
import ToDoApp from "@/components/todo/ToDoApp";

// メインコンポーネント
export default async function Home() {
  const initialToDos = await repo.getToDos();
  return (
    <ToDoApp initialToDos={initialToDos} />
  );
}