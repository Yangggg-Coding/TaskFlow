import { Plus } from "lucide-react";
import { TaskCard } from "./TaskCard";
import type { BoardTask, TaskStatus } from "../types/board";

type ColumnProps = {
  status: TaskStatus;
  tasks: BoardTask[];
  onAddTask: () => void;
  onMoveTask: (id: number, status: TaskStatus) => void;
  onEditTask: (task: BoardTask) => void;
  onDeleteTask: (id: number) => void;
};

export function Column({
  status,
  tasks,
  onAddTask,
  onMoveTask,
  onEditTask,
  onDeleteTask,
}: ColumnProps) {
  const columnId = `column-${status.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <section
      aria-labelledby={columnId}
      aria-label={`${status} column`}
      className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-100 p-2.5"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const taskId = Number(event.dataTransfer.getData("text/plain"));
        if (Number.isInteger(taskId)) onMoveTask(taskId, status);
      }}
    >
      <header className="flex items-center justify-between px-1 pb-2">
        <h3 id={columnId} className="text-sm font-semibold">
          {status}
        </h3>
        <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-muted">
          {tasks.length}
        </span>
      </header>

      <ul className="space-y-2.5">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={() => onEditTask(task)}
            onDelete={() => onDeleteTask(task.id)}
            onStatusChange={(nextStatus) => onMoveTask(task.id, nextStatus)}
          />
        ))}
      </ul>

      {tasks.length === 0 && (
        <p className="rounded-lg border border-dashed border-neutral-300 bg-white/70 px-3 py-4 text-center text-xs text-muted">
          No cards here yet
        </p>
      )}

      {status === "To do" && (
        <button
          type="button"
          onClick={onAddTask}
          className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-muted transition-colors hover:bg-white hover:text-black"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add a card
        </button>
      )}
    </section>
  );
}