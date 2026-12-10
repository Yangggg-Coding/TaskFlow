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
    <section className="mt-8" aria-labelledby="task-board-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="task-board-title"
            className="text-lg font-semibold tracking-tight"
          >
            Board
          </h2>
          <p className="mt-1 text-sm text-muted">
            Drag a card to move it, or change its status below.
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <FilterBar
            filter={filter}
            search={search}
            onFilterChange={setFilter}
            onSearchChange={setSearch}
          />
          <button
            type="button"
            onClick={openNewTaskForm}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-black px-3 text-sm font-medium text-white hover:bg-neutral-800"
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

      <div className="mt-5 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
