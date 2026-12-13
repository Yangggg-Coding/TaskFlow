import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Clock3, ListTodo } from "lucide-react";
import { BoardSummary } from "./BoardSummary";
import { TaskBoard } from "./TaskBoard";
import { WorkspacePage } from "./WorkspacePage";
import { getStorage, setStorage } from "../hooks/useLocalStroage";
import type {
  ActivityEntry,
  BoardTask,
  NoteEntry,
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

const isNoteEntry = (value: unknown): value is NoteEntry => {
  if (typeof value !== "object" || value === null) return false;
  const note = value as Record<string, unknown>;

  return (
    typeof note.id === "number" &&
    Number.isFinite(note.id) &&
    typeof note.text === "string" &&
    typeof note.createdAt === "string" &&
    Number.isFinite(Date.parse(note.createdAt))
  );
};

const isNoteList = (value: unknown): value is NoteEntry[] =>
  Array.isArray(value) && value.every(isNoteEntry);

const isStoredNotes = (value: unknown): value is NoteEntry[] | string =>
  isNoteList(value) || isString(value);

type BoardProps = {
  page: NavigationPage;
  sidebarWidth: number;
  onSidebarWidthChange: (width: number) => void;
  onNavigate?: (page: NavigationPage) => void;
};

export function Board({
  page,
  sidebarWidth,
  onSidebarWidthChange,
  onNavigate,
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
  const [notes, setNotes] = useState<NoteEntry[]>(() => {
    const stored = getStorage<NoteEntry[] | string>(
      NOTE_STORAGE_KEY,
      [],
      isStoredNotes,
    );

    if (isString(stored)) {
      return stored.trim()
        ? [
            {
              id: Date.now(),
              text: stored,
              createdAt: new Date().toISOString(),
            },
          ]
        : [];
    }

    return stored;
  });

  useEffect(() => {
    setStorage(TASKS_STORAGE_KEY, tasks);
  }, [tasks]);

  useEffect(() => {
    setStorage(ACTIVITY_STORAGE_KEY, activity);
  }, [activity]);

  useEffect(() => {
    setStorage(NOTE_STORAGE_KEY, notes);
  }, [notes]);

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

  const addNote = (text: string) => {
    const trimmedText = text.trim();
    if (!trimmedText) return;

    setNotes((currentNotes) => [
      {
        id: Date.now(),
        text: trimmedText,
        createdAt: new Date().toISOString(),
      },
      ...currentNotes,
    ]);
  };

  const deleteNote = (id: number) => {
    setNotes((currentNotes) =>
      currentNotes.filter((noteEntry) => noteEntry.id !== id),
    );
  };

  if (page !== "Dashboard" && page !== "Tasks") {
    return (
      <WorkspacePage
        page={page}
        tasks={tasks}
        activity={activity}
        notes={notes}
        onAddNote={addNote}
        onDeleteNote={deleteNote}
        sidebarWidth={sidebarWidth}
        onSidebarWidthChange={onSidebarWidthChange}
      />
    );
  }

  if (page === "Dashboard") {
    const doneCount = tasks.filter((task) => task.status === "Done").length;
    const inProgressCount = tasks.filter(
      (task) => task.status === "In progress",
    ).length;
    const remainingCount = tasks.length - doneCount;
    const progress =
      tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
    const dueDateCounts = getDueDateCounts(tasks);
    const openTasks = tasks
      .filter((task) => task.status !== "Done")
      .slice(-5)
      .reverse();

    const openTaskBoard = () => {
      if (onNavigate) {
        onNavigate("Tasks");
        return;
      }
      window.history.pushState({ page: "Tasks" }, "", "/tasks");
      window.dispatchEvent(new PopStateEvent("popstate"));
    };

    return (
      <main className="flex min-h-screen min-w-0 flex-1 flex-col overflow-y-auto bg-[#F7F8FA] px-5 pb-5 pt-4 sm:px-7">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-muted">{getTodayLabel()}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-text">
              Overview
            </h1>
          </div>
          <button
            type="button"
            onClick={openTaskBoard}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-white shadow-sm hover:bg-[#0055CC]"
          >
            Open board
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </header>

        <div className="mt-5">
          <BoardSummary
            taskCount={tasks.length}
            remainingCount={remainingCount}
            inProgressCount={inProgressCount}
            doneCount={doneCount}
            progress={progress}
            overdueCount={dueDateCounts.overdue}
            upcomingCount={dueDateCounts.upcoming}
          />
        </div>

        <div className="mt-4 grid min-h-90 flex-1 gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,.7fr)]">
          <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex h-12 items-center justify-between border-b border-border px-4">
              <h2 className="text-sm font-semibold text-text">Up next</h2>
              <button
                type="button"
                onClick={openTaskBoard}
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                Open board
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
            {openTasks.length ? (
              <div className="divide-y divide-border">
                {openTasks.map((task) => (
                  <button
                    type="button"
                    key={task.id}
                    onClick={openTaskBoard}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-page"
                  >
                    {task.status === "In progress" ? (
                      <Clock3 aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <ListTodo aria-hidden="true" className="h-4 w-4 shrink-0 text-accent" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text">{task.title}</p>
                      {task.detail && (
                        <p className="mt-0.5 truncate text-xs text-muted">{task.detail}</p>
                      )}
                    </div>
                    <span className="rounded-md bg-page px-2 py-1 text-[11px] text-muted">
                      {task.status}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 px-4 py-5 text-sm text-muted">
                <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-emerald-600" />
                Everything is complete.
              </div>
            )}
          </section>

          <section className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex h-12 items-center border-b border-border px-4">
              <h2 className="text-sm font-semibold text-text">Recent activity</h2>
            </div>
            {activity.length ? (
              <div className="divide-y divide-border">
                {activity.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="px-4 py-3">
                    <p className="text-sm leading-5 text-text">{entry.message}</p>
                    <p className="mt-1 text-xs text-muted">{entry.time}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="px-4 py-5 text-sm text-muted">
                Your updates will appear here.
              </p>
            )}
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen min-w-0 flex-1 flex-col overflow-hidden bg-[#CFE1F7]">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-black/10 bg-white/75 px-4 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-xs font-bold text-white">T</span>
          <span className="text-sm font-semibold text-text">TaskFlow</span>
          <span className="text-[#8590A2]">/</span>
          <span className="text-sm text-muted">Tasks</span>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DFE1E6] text-xs font-bold text-muted">Y</div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col">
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
