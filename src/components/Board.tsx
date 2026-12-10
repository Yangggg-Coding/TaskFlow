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
import { getTodayLabel } from "../utils/dates";

const TASKS_STORAGE_KEY = "taskflow.tasks";
const ACTIVITY_STORAGE_KEY = "taskflow.activity";
const NOTE_STORAGE_KEY = "taskflow.note";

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
    () => getStorage<BoardTask[] | null>(TASKS_STORAGE_KEY, null) ?? [],
  );
  const [activity, setActivity] = useState<ActivityEntry[]>(() =>
    getStorage<ActivityEntry[]>(ACTIVITY_STORAGE_KEY, []),
  );
  const [note, setNote] = useState(() =>
    getStorage<string>(NOTE_STORAGE_KEY, ""),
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
