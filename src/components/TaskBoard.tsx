import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Column } from "./Column";
import { FilterBar } from "./FilterBar";
import { TaskForm } from "./TaskForm";
import { TASK_STATUSES, type BoardTask, type TaskDraft, type TaskFilter, type TaskStatus } from "../types/board";

type TaskBoardProps = {
  tasks: BoardTask[];
  onCreateTask: (draft: TaskDraft) => void;
  onUpdateTask: (id: number, draft: TaskDraft) => void;
  onDeleteTask: (id: number) => void;
  onMoveTask: (id: number, status: TaskStatus) => void;
};

export function TaskBoard({
  tasks,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onMoveTask,
}: TaskBoardProps) {
  const [filter, setFilter] = useState<TaskFilter>("All");
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<BoardTask | null>(null);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter(
      (task) =>
        (filter === "All" || task.status === filter) &&
        (query.length === 0 ||
          task.title.toLowerCase().includes(query) ||
          task.detail.toLowerCase().includes(query)),
    );
  }, [filter, search, tasks]);

  const openNewTaskForm = () => {
    setFilter("All");
    setSearch("");
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const saveTask = (draft: TaskDraft) => {
    if (editingTask) {
      onUpdateTask(editingTask.id, draft);
    } else {
      onCreateTask(draft);
    }
    setIsFormOpen(false);
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col" aria-labelledby="task-board-title">
      <div className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-2 bg-white/25 px-4 py-2 backdrop-blur-sm">
        <div className="ml-4 flex items-center gap-3 sm:ml-6">
          <h2
            id="task-board-title"
            className="text-lg font-bold tracking-tight text-text"
          >
            Personal board
          </h2>
          <span className="rounded-md bg-white/70 px-2 py-1 text-xs font-medium text-muted">Private</span>
        </div>
        <div className="flex items-center gap-2">
          <FilterBar
            filter={filter}
            search={search}
            onFilterChange={setFilter}
            onSearchChange={setSearch}
          />
          <button
            type="button"
            onClick={openNewTaskForm}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-white shadow-sm hover:bg-[#0055CC]"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add task
          </button>
        </div>
      </div>

      {isFormOpen && (
        <TaskForm
          key={editingTask?.id ?? "new"}
          task={editingTask}
          onSave={saveTask}
          onCancel={() => setIsFormOpen(false)}
        />
      )}

      <div className="flex min-h-0 flex-1 items-start gap-3 overflow-x-auto px-4 pb-5 pt-3">
        {(filter === "All" ? TASK_STATUSES : [filter]).map((status) => (
          <Column
            key={status}
            status={status}
            tasks={visibleTasks.filter((task) => task.status === status)}
            onAddTask={openNewTaskForm}
            onMoveTask={onMoveTask}
            onEditTask={(task) => {
              setEditingTask(task);
              setIsFormOpen(true);
            }}
            onDeleteTask={onDeleteTask}
          />
        ))}
      </div>
    </section>
  );
}
