import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { BoardTask, TaskDraft, TaskPriority } from "../types/board";

type TaskFormProps = {
  task: BoardTask | null;
  onSave: (draft: TaskDraft) => void;
  onCancel: () => void;
};

export function TaskForm({ task, onSave, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [detail, setDetail] = useState(task?.detail ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? "Medium",
  );

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    onSave({
      title: cleanTitle,
      detail: detail.trim(),
      dueDate,
      priority,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#091E42]/35 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
    <form
      onSubmit={submit}
      className="w-full max-w-lg rounded-xl border border-[#091E4224] bg-white p-5 shadow-[0_16px_40px_rgba(9,30,66,.24)]"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">{task ? "Edit card" : "Add a card"}</h3>
        <button
          type="button"
          aria-label="Close task form"
          onClick={onCancel}
          className="rounded-md p-1.5 text-muted hover:bg-neutral-100 hover:text-black"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 grid gap-4">
        <label className="grid gap-1.5 text-sm font-medium">
          Title
          <input
            autoFocus
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs doing?"
            className="h-10 rounded-md border border-border px-3 font-normal outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Description <span className="font-normal text-muted">optional</span>
          <textarea
            rows={3}
            maxLength={500}
            value={detail}
            onChange={(event) => setDetail(event.target.value)}
            placeholder="Add a little context"
            className="resize-y rounded-md border border-border px-3 py-2 font-normal leading-5 outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            Due date <span className="font-normal text-muted">optional</span>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="h-10 rounded-md border border-border px-3 font-normal outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Priority
            <select
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as TaskPriority)
              }
              className="h-10 rounded-md border border-border bg-white px-3 font-normal outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-neutral-100 hover:text-black"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-[#0055CC]"
        >
          {task ? "Save changes" : "Add card"}
        </button>
      </div>
    </form>
    </div>
  );
}