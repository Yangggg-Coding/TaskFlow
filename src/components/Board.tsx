import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity,
  Clock3,
  FileText,
  LifeBuoy,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  X,
} from "lucide-react";
import { getStorage, setStorage } from "../hooks/useLocalStroage";
import type { NavigationPage } from "../layout/Sidebar";

type TaskStatus = "To do" | "In progress" | "Done";
type TaskPriority = "Low" | "Medium" | "High";
type BoardTask = {
  id: number;
  title: string;
  detail: string;
  time: string;
  status: TaskStatus;
  priority: TaskPriority;
};
type ActivityEntry = { id: number; message: string; time: string };
type CollectionPage = Extract<NavigationPage, "Products" | "Team" | "Clients">;

const STORAGE_KEY = "taskflow.tasks";
const ACTIVITY_KEY = "taskflow.activity";

const starterTasks: BoardTask[] = [];

const filters: Array<"All" | TaskStatus> = [
  "All",
  "To do",
  "In progress",
  "Done",
];
const boardStatuses: TaskStatus[] = ["To do", "In progress", "Done"];

const todayLabel = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());

const sectionDescriptions: Record<
  Exclude<NavigationPage, "Dashboard" | "Tasks">,
  string
> = {
  Activities: "A running record of the changes you make to your tasks.",
  Note: "A place to leave yourself a note and pick up where you left off.",
  Products: "Keep track of the products you're working on.",
  Report: "A straightforward look at how your tasks are moving.",
  Team: "Keep the people you work with close at hand.",
  Clients: "A simple place to keep your client list.",
  Setting: "A few details about how to use your workspace.",
  Support: "Quick answers to common TaskFlow questions.",
};

export function Board({ page }: { page: NavigationPage }) {
  const [tasks, setTasks] = useState<BoardTask[]>(
    () => getStorage<BoardTask[] | null>(STORAGE_KEY, null) ?? starterTasks,
  );
  const [activity, setActivity] = useState<ActivityEntry[]>(() =>
    getStorage<ActivityEntry[]>(ACTIVITY_KEY, []),
  );
  const [note, setNote] = useState(() =>
    getStorage<string>("taskflow.note", ""),
  );
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [search, setSearch] = useState("");
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formDetail, setFormDetail] = useState("");
  const [formTime, setFormTime] = useState("");
  const [formPriority, setFormPriority] = useState<TaskPriority>("Medium");

  useEffect(() => {
    setStorage(STORAGE_KEY, tasks);
  }, [tasks]);

  useEffect(() => {
    setStorage(ACTIVITY_KEY, activity);
  }, [activity]);

  useEffect(() => {
    setStorage("taskflow.note", note);
  }, [note]);

  useEffect(() => {
    document.title = `${page} | TaskFlow`;
  }, [page]);

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesFilter = filter === "All" || task.status === filter;
      const matchesSearch =
        query.length === 0 ||
        task.title.toLowerCase().includes(query) ||
        task.detail.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search, tasks]);

  const doneCount = tasks.filter((task) => task.status === "Done").length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "In progress",
  ).length;
  const remainingCount = tasks.length - doneCount;
  const progress =
    tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);

  const recordActivity = (message: string) => {
    setActivity((currentActivity) => [
      {
        id: Date.now(),
        message,
        time: new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        }),
      },
      ...currentActivity,
    ].slice(0, 50));
  };

  const changeTaskStatus = (id: number, status: TaskStatus) => {
    const task = tasks.find((item) => item.id === id);
    if (!task || task.status === status) return;

    setTasks((currentTasks) =>
      currentTasks.map((item) => (item.id === id ? { ...item, status } : item)),
    );
    recordActivity(`Moved "${task.title}" to ${status}`);
  };

  const openNewTaskForm = () => {
    setFilter("All");
    setSearch("");
    setEditingTaskId(null);
    setFormTitle("");
    setFormDetail("");
    setFormTime("");
    setFormPriority("Medium");
    setIsTaskFormOpen(true);
  };

  const openEditTaskForm = (task: BoardTask) => {
    setEditingTaskId(task.id);
    setFormTitle(task.title);
    setFormDetail(task.detail);
    setFormTime(task.time === "Anytime" ? "" : task.time);
    setFormPriority(task.priority);
    setIsTaskFormOpen(true);
  };

  const saveTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = formTitle.trim();
    if (!title) return;

    if (editingTaskId !== null) {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                title,
                detail: formDetail.trim(),
                time: formTime.trim() || "Anytime",
                priority: formPriority,
              }
            : task,
        ),
      );
      recordActivity(`Updated "${title}"`);
    } else {
      setTasks((currentTasks) => [
        ...currentTasks,
        {
          id: Date.now(),
          title,
          detail: formDetail.trim(),
          time: formTime.trim() || "Anytime",
          status: "To do",
          priority: formPriority,
        },
      ]);
      recordActivity(`Added "${title}"`);
    }

    setIsTaskFormOpen(false);
  };

  const deleteTask = (id: number) => {
    const task = tasks.find((item) => item.id === id);
    if (!task) return;
    setTasks((currentTasks) => currentTasks.filter((item) => item.id !== id));
    recordActivity(`Deleted "${task.title}"`);
  };

  if (page !== "Dashboard" && page !== "Tasks") {
    return (
      <main className="min-h-screen min-w-0 flex-1 px-5 pb-10 pt-7 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-6xl">
          <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
            <div className="flex items-center gap-2 text-sm text-muted">
              <span>Personal workspace</span>
              <span aria-hidden="true">/</span>
              <span className="text-text">{page}</span>
            </div>
            <span className="hidden text-sm text-muted sm:inline">
              {todayLabel}
            </span>
          </header>

          <section className="py-8">
            <p className="mb-2 text-sm font-medium text-accent">
              Personal workspace
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {page}
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {sectionDescriptions[page]}
            </p>
          </section>

          {page === "Activities" && (
            <section className="max-w-3xl rounded-2xl border border-border bg-card">
              <div className="flex items-center gap-2 border-b border-border px-5 py-4">
                <Activity aria-hidden="true" className="h-4 w-4 text-muted" />
                <h2 className="text-sm font-semibold">Recent activity</h2>
              </div>
              {activity.length ? (
                <ul className="divide-y divide-border">
                  {activity.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-4 px-5 py-4"
                    >
                      <span className="text-sm">{entry.message}</span>
                      <time className="shrink-0 text-xs text-muted">
                        {entry.time}
                      </time>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-8 text-sm text-muted">
                  Your task updates will show up here.
                </p>
              )}
            </section>
          )}

          {page === "Note" && (
            <section className="max-w-3xl rounded-2xl border border-border bg-card p-5">
              <label htmlFor="workspace-note" className="text-sm font-semibold">
                Your note
              </label>
              <textarea
                id="workspace-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Write something you want to remember..."
                rows={9}
                className="mt-3 w-full resize-y rounded-xl border border-border bg-page/50 p-4 text-sm leading-6 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
              />
              <p className="mt-2 text-xs text-muted">
                Saved automatically on this device.
              </p>
            </section>
          )}

          {page === "Report" && (
            <section className="max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-sm font-semibold">Task summary</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                {[
                  {
                    label: "To do",
                    value: tasks.filter((task) => task.status === "To do")
                      .length,
                  },
                  { label: "In progress", value: inProgressCount },
                  { label: "Done", value: doneCount },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl bg-page p-4">
                    <p className="text-sm text-muted">{item.label}</p>
                    <p className="mt-2 text-2xl font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <div className="flex justify-between text-sm">
                  <span>Overall completion</span>
                  <span className="text-muted">{progress}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-page">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </section>
          )}

          {(page === "Products" || page === "Team" || page === "Clients") && (
            <CollectionSection page={page} />
          )}

          {page === "Setting" && (
            <section className="max-w-3xl divide-y divide-border rounded-2xl border border-border bg-card">
              <div className="flex items-start gap-3 p-5">
                <Settings
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 text-muted"
                />
                <div>
                  <h2 className="text-sm font-semibold">Resize the sidebar</h2>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Drag its right edge on desktop, or focus the divider and
                    use the left and right arrow keys.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-5">
                <FileText
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 text-muted"
                />
                <div>
                  <h2 className="text-sm font-semibold">Your data</h2>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Tasks and notes are stored in this browser on this device.
                  </p>
                </div>
              </div>
            </section>
          )}

          {page === "Support" && (
            <section className="max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <LifeBuoy
                  aria-hidden="true"
                  className="h-4 w-4 text-muted"
                />
                <h2 className="text-sm font-semibold">A few quick tips</h2>
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
                <li>Use the task filters to narrow down your list.</li>
                <li>Select the circle beside a task to mark it done.</li>
                <li>Your tasks and notes stay saved in this browser.</li>
              </ul>
            </section>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen min-w-0 flex-1 px-5 pb-10 pt-7 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>Personal workspace</span>
            <span aria-hidden="true">/</span>
            <span className="text-text">{page === "Dashboard" ? "Board" : "Tasks"}</span>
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

        <section className="flex flex-wrap items-end justify-between gap-5 py-8">
          <div>
            <p className="mb-2 text-sm font-medium text-muted">{todayLabel}</p>
            <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {page === "Dashboard" ? "My board" : "Tasks"}
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">
              {page === "Dashboard"
                ? "A clear view of what needs doing."
                : "Everything you're keeping track of, in one place."}
            </p>
          </div>
          <button
            type="button"
            onClick={openNewTaskForm}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-text px-4 text-sm font-medium text-white transition-colors hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text"
          >
            <Plus aria-hidden="true" className="h-4 w-4" />
            Add a task
          </button>
        </section>

        <section
          aria-label="Task summary"
          className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0"
        >
          <div className="px-5 py-4 sm:px-6">
            <p className="text-sm text-muted">Still on the list</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">
              {remainingCount}
              <span className="ml-1.5 text-sm font-normal text-muted">
                {remainingCount === 1 ? "task" : "tasks"}
              </span>
            </p>
          </div>
          <div className="px-5 py-4 sm:px-6">
            <p className="text-sm text-muted">In progress</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight">
              {inProgressCount}
              <span className="ml-1.5 text-sm font-normal text-muted">
                {inProgressCount === 1 ? "task" : "tasks"}
              </span>
            </p>
          </div>
          <div className="px-5 py-4 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted">Finished</p>
              <span className="text-sm font-medium text-text">
                {doneCount} of {tasks.length}
              </span>
            </div>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-page"
              role="progressbar"
              aria-label="Tasks finished"
              aria-valuemin={0}
              aria-valuemax={tasks.length}
              aria-valuenow={doneCount}
            >
              <div
                className="h-full rounded-full bg-accent transition-[width]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>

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
              <label className="relative min-w-50 flex-1 sm:w-56 sm:flex-none">
                <span className="sr-only">Search tasks</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search cards"
                  className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
                />
              </label>
              <div
                aria-label="Filter tasks"
                className="flex gap-1 rounded-lg border border-border bg-white p-1"
              >
                {filters.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={filter === item}
                    onClick={() => setFilter(item)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      filter === item
                        ? "bg-black text-white"
                        : "text-muted hover:bg-neutral-100 hover:text-black"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isTaskFormOpen && (
            <form
              onSubmit={saveTask}
              className="mt-4 max-w-3xl rounded-xl border border-border bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold">
                  {editingTaskId === null ? "Add a card" : "Edit card"}
                </h3>
                <button
                  type="button"
                  aria-label="Close task form"
                  onClick={() => setIsTaskFormOpen(false)}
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
                    value={formTitle}
                    onChange={(event) => setFormTitle(event.target.value)}
                    placeholder="What needs doing?"
                    className="h-10 rounded-lg border border-border px-3 font-normal outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Description <span className="font-normal text-muted">optional</span>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={formDetail}
                    onChange={(event) => setFormDetail(event.target.value)}
                    placeholder="Add a little context"
                    className="resize-y rounded-lg border border-border px-3 py-2 font-normal leading-5 outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-medium">
                    Due time <span className="font-normal text-muted">optional</span>
                    <input
                      value={formTime}
                      onChange={(event) => setFormTime(event.target.value)}
                      placeholder="e.g. 2:30 PM"
                      maxLength={40}
                      className="h-10 rounded-lg border border-border px-3 font-normal outline-none focus:border-black focus:ring-2 focus:ring-black/10"
                    />
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Priority
                    <select
                      value={formPriority}
                      onChange={(event) =>
                        setFormPriority(event.target.value as TaskPriority)
                      }
                      className="h-10 rounded-lg border border-border bg-white px-3 font-normal outline-none focus:border-black focus:ring-2 focus:ring-black/10"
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
                  onClick={() => setIsTaskFormOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-neutral-100 hover:text-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
                >
                  {editingTaskId === null ? "Add card" : "Save changes"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-5 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(filter === "All" ? boardStatuses : [filter]).map((status) => {
              const columnTasks = visibleTasks.filter(
                (task) => task.status === status,
              );
              const columnId = `column-${status.toLowerCase().replace(/\s+/g, "-")}`;

              return (
                <section
                  key={status}
                  aria-labelledby={columnId}
                  aria-label={`${status} column`}
                  className="min-w-0 rounded-xl border border-neutral-200 bg-neutral-100 p-3"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    const taskId = Number(event.dataTransfer.getData("text/plain"));
                    if (Number.isInteger(taskId)) {
                      changeTaskStatus(taskId, status);
                    }
                  }}
                >
                  <header className="flex items-center justify-between px-1 pb-3">
                    <h3
                      id={columnId}
                      className="text-sm font-semibold"
                    >
                      {status}
                    </h3>
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-muted">
                      {columnTasks.length}
                    </span>
                  </header>

                  <ul className="space-y-2.5">
                    {columnTasks.map((task) => (
                      <li
                        key={task.id}
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData(
                            "text/plain",
                            String(task.id),
                          );
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        className="cursor-grab rounded-lg border border-neutral-200 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p
                            className={`text-sm font-medium leading-5 ${
                              task.status === "Done"
                                ? "text-muted line-through"
                                : "text-text"
                            }`}
                          >
                            {task.title}
                          </p>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${task.title}`}
                              onClick={() => openEditTaskForm(task)}
                              className="rounded-md p-1 text-muted hover:bg-neutral-100 hover:text-black"
                            >
                              <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${task.title}`}
                              onClick={() => deleteTask(task.id)}
                              className="rounded-md p-1 text-muted hover:bg-neutral-100 hover:text-black"
                            >
                              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        {task.detail && (
                          <p className="mt-2 text-xs leading-5 text-muted">
                            {task.detail}
                          </p>
                        )}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Status for ${task.title}`}
                            value={task.status}
                            onChange={(event) =>
                              changeTaskStatus(
                                task.id,
                                event.target.value as TaskStatus,
                              )
                            }
                            className="h-7 rounded-md border border-neutral-200 bg-white px-2 text-[11px] text-neutral-700 outline-none focus:border-black"
                          >
                            {boardStatuses.map((statusOption) => (
                              <option key={statusOption}>{statusOption}</option>
                            ))}
                          </select>
                          {task.time !== "Anytime" && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2 py-1 text-[11px] text-neutral-700">
                              <Clock3 aria-hidden="true" className="h-3 w-3" />
                              {task.time}
                            </span>
                          )}
                          <span className="rounded-md border border-neutral-200 px-2 py-1 text-[11px] text-neutral-700">
                            {task.priority}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {columnTasks.length === 0 && (
                    <p className="rounded-lg border border-dashed border-neutral-300 bg-white/70 px-3 py-5 text-center text-xs text-muted">
                      No cards here yet
                    </p>
                  )}

                  {status === "To do" && !isTaskFormOpen && (
                    <button
                      type="button"
                      onClick={openNewTaskForm}
                      className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-muted transition-colors hover:bg-white hover:text-black"
                    >
                      <Plus aria-hidden="true" className="h-4 w-4" />
                      Add a card
                    </button>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

function CollectionSection({ page }: { page: CollectionPage }) {
  const storageKey = `taskflow.${page.toLowerCase()}`;
  const [items, setItems] = useState<string[]>(() =>
    getStorage<string[]>(storageKey, []),
  );
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    setStorage(storageKey, items);
  }, [items, storageKey]);

  const addItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = newItem.trim();
    if (!name) return;
    setItems((currentItems) => [...currentItems, name]);
    setNewItem("");
  };

  const itemName =
    page === "Team" ? "person" : page.slice(0, -1).toLowerCase();

  return (
    <section className="max-w-3xl overflow-hidden rounded-2xl border border-border bg-card">
      <form
        onSubmit={addItem}
        className="flex gap-2 border-b border-border p-4 sm:p-5"
      >
        <label className="sr-only" htmlFor={`new-${page.toLowerCase()}`}>
          {itemName} name
        </label>
        <input
          id={`new-${page.toLowerCase()}`}
          value={newItem}
          onChange={(event) => setNewItem(event.target.value)}
          placeholder={`Add a ${itemName}`}
          className="h-10 min-w-0 flex-1 rounded-lg border border-border px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-text px-3 text-sm font-medium text-white hover:bg-slate-700"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Add
        </button>
      </form>
      {items.length > 0 ? (
        <ul className="divide-y divide-border">
          {items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-center justify-between gap-3 px-5 py-3.5"
            >
              <span className="text-sm font-medium">{item}</span>
              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() =>
                  setItems((currentItems) =>
                    currentItems.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="rounded-md px-2 py-1 text-xs text-muted hover:bg-page hover:text-text"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-8 text-sm text-muted">
          Nothing here yet. Add your first {itemName} above.
        </p>
      )}
    </section>
  );
}
