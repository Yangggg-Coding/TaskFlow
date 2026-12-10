import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  Circle,
  Clock3,
  Plus,
  Search,
} from "lucide-react";
import { getStorage, setStorage } from "../hooks/useLocalStroage";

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

const STORAGE_KEY = "taskflow.tasks";

const starterTasks: BoardTask[] = [
  {
    id: 1,
    title: "Send Maya the revised proposal",
    detail: "Add the notes from yesterday's call before sending.",
    time: "9:30",
    status: "Done",
    priority: "High",
  },
  {
    id: 2,
    title: "Review the onboarding flow",
    detail: "Check the first-run screens on mobile, too.",
    time: "11:00",
    status: "In progress",
    priority: "High",
  },
  {
    id: 3,
    title: "Write up the support handoff",
    detail: "Keep it short enough to scan between meetings.",
    time: "13:30",
    status: "To do",
    priority: "Medium",
  },
  {
    id: 4,
    title: "Book a check-in with Leo",
    detail: "Find a slot that works for both teams.",
    time: "15:00",
    status: "To do",
    priority: "Low",
  },
];

const filters: Array<"All" | TaskStatus> = [
  "All",
  "To do",
  "In progress",
  "Done",
];

const todayLabel = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());

export function Board() {
  const [tasks, setTasks] = useState<BoardTask[]>(() =>
    getStorage<BoardTask[] | null>(STORAGE_KEY, null) ?? starterTasks,
  );
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    setStorage(STORAGE_KEY, tasks);
  }, [tasks]);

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
  const progress = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
  const nextTask = tasks.find((task) => task.status !== "Done");

  const toggleTask = (id: number) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id
          ? { ...task, status: task.status === "Done" ? "To do" : "Done" }
          : task,
      ),
    );
  };

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;

    setTasks((currentTasks) => [
      ...currentTasks,
      {
        id: Date.now(),
        title,
        detail: "Added to today's list.",
        time: "Anytime",
        status: "To do",
        priority: "Medium",
      },
    ]);
    setNewTaskTitle("");
    setIsAdding(false);
  };

  return (
    <main className="min-h-screen min-w-0 flex-1 px-5 pb-10 pt-7 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>Personal workspace</span>
            <span aria-hidden="true">/</span>
            <span className="text-text">My day</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">
              {todayLabel}
            </span>
            <div
              aria-label="Alex Morgan"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8E4DA] text-xs font-semibold text-[#4C463B]"
            >
              AM
            </div>
          </div>
        </header>

        <section className="flex flex-wrap items-end justify-between gap-5 py-8">
          <div>
            <p className="mb-2 text-sm font-medium text-accent">{todayLabel}</p>
            <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              Your day, in order.
            </h1>
            <p className="mt-2 text-sm text-muted sm:text-base">
              A few things to move forward today.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAdding((current) => !current)}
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

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.8fr)]">
          <section aria-labelledby="task-list-title">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="task-list-title"
                  className="text-lg font-semibold tracking-tight"
                >
                  Today's list
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Keep the next step small and clear.
                </p>
              </div>
              <label className="relative block w-full sm:w-56">
                <span className="sr-only">Search tasks</span>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find a task"
                  className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/10"
                />
              </label>
            </div>

            <div
              aria-label="Filter tasks"
              className="mt-5 flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1"
            >
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                  className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                    filter === item
                      ? "bg-page text-text"
                      : "text-muted hover:text-text"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {isAdding && (
              <form
                onSubmit={addTask}
                className="mt-3 flex gap-2 rounded-2xl border border-accent/30 bg-card p-3 focus-within:ring-2 focus-within:ring-accent/10"
              >
                <label className="sr-only" htmlFor="new-task">
                  Task name
                </label>
                <input
                  id="new-task"
                  autoFocus
                  value={newTaskTitle}
                  onChange={(event) => setNewTaskTitle(event.target.value)}
                  placeholder="What needs doing?"
                  className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Save
                </button>
              </form>
            )}

            <div className="mt-3 overflow-hidden rounded-2xl border border-border bg-card">
              {visibleTasks.length > 0 ? (
                <ul className="divide-y divide-border">
                  {visibleTasks.map((task) => (
                    <li
                      key={task.id}
                      className="flex items-start gap-3 px-4 py-4 sm:gap-4 sm:px-5"
                    >
                      <button
                        type="button"
                        aria-label={
                          task.status === "Done"
                            ? `Mark ${task.title} as not done`
                            : `Mark ${task.title} as done`
                        }
                        onClick={() => toggleTask(task.id)}
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          task.status === "Done"
                            ? "border-accent bg-accent text-white"
                            : "border-slate-300 text-transparent hover:border-accent"
                        }`}
                      >
                        {task.status === "Done" ? (
                          <Check aria-hidden="true" className="h-3 w-3" />
                        ) : (
                          <Circle aria-hidden="true" className="h-2 w-2" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p
                            className={`text-sm font-medium ${
                              task.status === "Done"
                                ? "text-muted line-through"
                                : "text-text"
                            }`}
                          >
                            {task.title}
                          </p>
                          {task.status === "In progress" && (
                            <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">
                              In progress
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-5 text-muted">
                          {task.detail}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
                            {task.time}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${
                                task.priority === "High"
                                  ? "bg-red-500"
                                  : task.priority === "Medium"
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                              }`}
                            />
                            {task.priority} priority
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="px-5 py-12 text-center">
                  <p className="text-sm font-medium">Nothing matches that.</p>
                  <p className="mt-1 text-sm text-muted">
                    Try another search or filter.
                  </p>
                </div>
              )}
            </div>
          </section>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CalendarDays
                  aria-hidden="true"
                  className="h-4 w-4 text-muted"
                />
                A little perspective
              </div>
              <p className="mt-5 text-3xl font-semibold tracking-tight">
                {progress}%
              </p>
              <p className="mt-1 text-sm text-muted">
                of today's list is finished.
              </p>
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  Next up
                </p>
                {nextTask ? (
                  <div className="mt-2 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{nextTask.title}</p>
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
                        <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
                        {nextTask.time}
                      </p>
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-muted"
                    />
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-muted">
                    You're all caught up.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-[#E8E3D8] bg-[#F0EDE5] p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#3D392F]">
                <Check aria-hidden="true" className="h-4 w-4" />
                A note to self
              </div>
              <p className="mt-4 font-serif text-lg leading-7 text-[#3D392F]">
                “Done is better than keeping it in your head.”
              </p>
              <p className="mt-3 text-xs text-[#706A5E]">
                A small reminder for a busy day.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
