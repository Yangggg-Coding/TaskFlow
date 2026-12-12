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
      className="max-h-full w-68 shrink-0 overflow-hidden rounded-xl bg-page p-2 shadow-[0_1px_2px_rgba(9,30,66,.12)]"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const taskId = Number(event.dataTransfer.getData("text/plain"));
        if (Number.isInteger(taskId)) onMoveTask(taskId, status);
      }}
    >
      <header className="flex h-9 items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              status === "Done"
                ? "bg-emerald-500"
                : status === "In progress"
                  ? "bg-amber-500"
                  : "bg-[#579DFF]"
            }`}
          />
          <h3 id={columnId} className="text-sm font-semibold text-text">
            {status}
          </h3>
        </div>
        <span className="flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-medium text-muted">
          {tasks.length}
        </span>
      </header>

      <ul className="max-h-[calc(100vh-210px)] space-y-2 overflow-y-auto px-0.5 py-1">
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

      <button
        type="button"
        onClick={onAddTask}
        className="mt-1 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-muted  transition-colors hover:bg-[#091E4224] hover:text-muted"
      >
        <Plus aria-hidden="true" className="h-4 w-4" />
        Add a card
      </button>
    </section>
  );
}