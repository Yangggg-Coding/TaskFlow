import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import { TASK_STATUSES, type BoardTask, type TaskStatus } from "../types/board";
import {
  getDueDateLabel,
  getDueDateStatus,
} from "../utils/dates";

type TaskCardProps = {
  task: BoardTask;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: TaskStatus) => void;
};

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskCardProps) {
  const dueDateStatus = getDueDateStatus(task.dueDate, task.status);

  return (
    <li
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", String(task.id));
        event.dataTransfer.effectAllowed = "move";
      }}
      className="group cursor-grab rounded-lg border border-[#091E4224] bg-white p-3 shadow-[0_1px_2px_rgba(9,30,66,.12)] transition-shadow hover:border-[#091E4240] hover:shadow-[0_3px_8px_rgba(9,30,66,.14)] active:cursor-grabbing"
    >
      <div
        className={`mb-2 h-1.5 w-10 rounded-full ${
          task.priority === "High"
            ? "bg-[#F87168]"
            : task.priority === "Medium"
              ? "bg-[#F5CD47]"
              : "bg-[#579DFF]"
        }`}
        aria-label={`${task.priority} priority`}
      />
      <div className="flex items-start justify-between gap-3">
        <p
          className={`text-sm font-medium leading-5 ${
            task.status === "Done" ? "text-muted line-through" : "text-text"
          }`}
        >
          {task.title}
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label={`Edit ${task.title}`}
            onClick={onEdit}
            className="rounded-md p-1 text-muted opacity-70 hover:bg-[#091E4224] hover:opacity-100"
          >
            <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label={`Delete ${task.title}`}
            onClick={onDelete}
            className="rounded-md p-1 text-muted opacity-70 hover:bg-[#091E4224] hover:opacity-100"
          >
            <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {task.detail && (
        <p className="mt-2 text-xs leading-5 text-muted">{task.detail}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select
          aria-label={`Status for ${task.title}`}
          value={task.status}
          onChange={(event) =>
            onStatusChange(event.target.value as TaskStatus)
          }
          className="h-7 rounded-md border border-neutral-200 bg-white px-2 text-[11px] text-neutral-700 outline-none focus:border-black"
        >
          {TASK_STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        {task.dueDate && (
          <time
            dateTime={task.dueDate}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] ${
              dueDateStatus === "overdue"
                ? "bg-red-100 text-red-800"
                : dueDateStatus === "upcoming"
                  ? "bg-amber-100 text-amber-900"
                  : "bg-neutral-100 text-neutral-700"
            }`}
          >
            <CalendarDays aria-hidden="true" className="h-3 w-3" />
            {getDueDateLabel(task.dueDate)}
          </time>
        )}
        <span className="rounded-md border border-neutral-200 px-2 py-1 text-[11px] text-neutral-700">
          {task.priority}
        </span>
      </div>
    </li>
  );
}