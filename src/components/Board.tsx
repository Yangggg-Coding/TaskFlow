import { useEffect, useState } from "react";
import { BoardSummary } from "./BoardSummary";
import { TaskBoard } from "./TaskBoard";
import { WorkspacePage } from "./WorkspacePage";
import { getStorage, setStorage } from "../hooks/useLocalStroage";
import type {
  ActivityEntry,
  BoardTask,
  TaskDraft,
  TaskStatus,
} from "../types/board";
import type { NavigationPage } from "../layout/Sidebar";
import {
  getDueDateCounts,
  getTodayLabel,
  isISODate,
} from "../utils/dates";

const TASKS_STORAGE_KEY = "taskflow.tasks";
const ACTIVITY_STORAGE_KEY = "taskflow.activity";
const NOTE_STORAGE_KEY = "taskflow.note";

type LegacyBoardTask = Omit<BoardTask, "dueDate"> & { time: string };
type StoredBoardTask = BoardTask | LegacyBoardTask;

const isTaskStatus = (value: unknown): value is BoardTask["status"] =>
  value === "To do" || value === "In progress" || value === "Done";

const isTaskPriority = (value: unknown): value is BoardTask["priority"] =>
  value === "Low" || value === "Medium" || value === "High";

const isStoredTask = (value: unknown): value is StoredBoardTask => {
  if (typeof value !== "object" || value === null) return false;
  const task = value as Record<string, unknown>;

  return (
    typeof task.id === "number" &&
    Number.isFinite(task.id) &&
    typeof task.title === "string" &&
    typeof task.detail === "string" &&
    isTaskStatus(task.status) &&
    isTaskPriority(task.priority) &&
    ("dueDate" in task
      ? typeof task.dueDate === "string" && isISODate(task.dueDate, true)
      : typeof task.time === "string")
  );
};

const isStoredTaskList = (value: unknown): value is StoredBoardTask[] =>
  Array.isArray(value) && value.every(isStoredTask);

const migrateTask = (task: StoredBoardTask): BoardTask => {
  if ("dueDate" in task) return task;
  const { time: _legacyTime, ...legacyTask } = task;
  return { ...legacyTask, dueDate: "" };
};

const isActivityEntry = (value: unknown): value is ActivityEntry => {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;

  return (
    typeof entry.id === "number" &&
    Number.isFinite(entry.id) &&
    typeof entry.message === "string" &&
    typeof entry.time === "string"
  );
};

const isActivityList = (value: unknown): value is ActivityEntry[] =>
  Array.isArray(value) && value.every(isActivityEntry);

const isString = (value: unknown): value is string =>
  typeof value === "string";

type BoardProps = {
  page: NavigationPage;
  sidebarWidth: number;
  onSidebarWidthChange: (width: number) => void;
};

export function Board({
  page,
  sidebarWidth,
  onSidebarWidthChange,
}: BoardProps) {
  const [tasks, setTasks] = useState<BoardTask[]>(
    () =>
      getStorage<StoredBoardTask[]>(
        TASKS_STORAGE_KEY,
        [],
        isStoredTaskList,
      ).map(migrateTask),
  );
  const [activity, setActivity] = useState<ActivityEntry[]>(() =>
    getStorage<ActivityEntry[]>(
      ACTIVITY_STORAGE_KEY,
      [],
      isActivityList,
    ),
  );
  const [note, setNote] = useState(() =>
    getStorage<string>(NOTE_STORAGE_KEY, "", isString),
  );

  useEffect(() => {
    setStorage(TASKS_STORAGE_KEY, tasks);
  }, [tasks]);

  useEffect(() => {
    setStorage(ACTIVITY_STORAGE_KEY, activity);
  }, [activity]);

  useEffect(() => {
    setStorage(NOTE_STORAGE_KEY, note);
  }, [note]);

  useEffect(() => {
    document.title = `${page} | TaskFlow`;
  }, [page]);

  const recordActivity = (message: string) => {
    setActivity((currentActivity) =>
      [
        {
          id: Date.now(),
          message,
          time: new Date().toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
          }),
        },
        ...currentActivity,
      ].slice(0, 50),
    );
  };

  const createTask = (draft: TaskDraft) => {
    setTasks((currentTasks) => [
      ...currentTasks,
      { ...draft, id: Date.now(), status: "To do" },
    ]);
    recordActivity(`Added "${draft.title}"`);
  };

  const updateTask = (id: number, draft: TaskDraft) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;

    setTasks((currentTasks) =>
      currentTasks.map((item) => (item.id === id ? { ...item, ...draft } : item)),
    );
    recordActivity(`Updated "${draft.title}"`);
  };

  const moveTask = (id: number, status: TaskStatus) => {
    const task = tasks.find((item) => item.id === id);
    if (!task || task.status === status) return;

    setTasks((currentTasks) =>
      currentTasks.map((item) => (item.id === id ? { ...item, status } : item)),
    );
    recordActivity(`Moved "${task.title}" to ${status}`);
  };

  const deleteTask = (id: number) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) {
      return;
    }

    setTasks((currentTasks) => currentTasks.filter((item) => item.id !== id));
    recordActivity(`Deleted "${task.title}"`);
  };

  if (page !== "Dashboard" && page !== "Tasks") {
    return (
      <WorkspacePage
        page={page}
        tasks={tasks}
        activity={activity}
        note={note}
        onNoteChange={setNote}
        sidebarWidth={sidebarWidth}
        onSidebarWidthChange={onSidebarWidthChange}
      />
    );
  }

  const doneCount = tasks.filter((task) => task.status === "Done").length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "In progress",
  ).length;
  const remainingCount = tasks.length - doneCount;
  const progress =
    tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
  const dueDateCounts = getDueDateCounts(tasks);
  const todayLabel = getTodayLabel();

  return (
    <main className="min-h-screen min-w-0 flex-1 px-4 pb-8 pt-5 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1600px]">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-3">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>Personal workspace</span>
            <span aria-hidden="true">/</span>
            <span className="text-text">
              {page === "Dashboard" ? "Board" : "Tasks"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">
              {todayLabel}
            </span>
            <div
              aria-label="Your profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-200 text-xs font-semibold text-black"
            >
              Y
            </div>
          </div>
        </header>

        <section className="flex flex-wrap items-end justify-between gap-4 py-5">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {page === "Dashboard" ? "My board" : "Tasks"}
            </h1>
            <p className="mt-1.5 text-sm text-muted sm:text-base">
              {page === "Dashboard"
                ? "A clear view of what needs doing."
                : "Everything you're keeping track of, in one place."}
            </p>
          </div>
        </section>

        <BoardSummary
          taskCount={tasks.length}
          remainingCount={remainingCount}
          inProgressCount={inProgressCount}
          doneCount={doneCount}
          progress={progress}
          overdueCount={dueDateCounts.overdue}
          upcomingCount={dueDateCounts.upcoming}
        />
        <TaskBoard
          tasks={tasks}
          onCreateTask={createTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          onMoveTask={moveTask}
        />
      </div>
    </main>
  );
}
