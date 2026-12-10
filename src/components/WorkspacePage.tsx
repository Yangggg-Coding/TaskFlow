import {
  Activity,
  FileText,
  LifeBuoy,
  Settings,
} from "lucide-react";
import { CollectionSection } from "./CollectionSection";
import type {
  ActivityEntry,
  BoardTask,
  CollectionPage,
} from "../types/board";
import type { NavigationPage } from "../layout/Sidebar";
import { getTodayLabel } from "../utils/dates";

type WorkspacePageProps = {
  page: Exclude<NavigationPage, "Dashboard" | "Tasks">;
  tasks: BoardTask[];
  activity: ActivityEntry[];
  note: string;
  onNoteChange: (note: string) => void;
};

const descriptions: Record<WorkspacePageProps["page"], string> = {
  Activities: "A running record of the changes you make to your tasks.",
  Note: "A place to leave yourself a note and pick up where you left off.",
  Products: "Keep track of the products you're working on.",
  Report: "A straightforward look at how your tasks are moving.",
  Team: "Keep the people you work with close at hand.",
  Clients: "A simple place to keep your client list.",
  Setting: "A few details about how to use your workspace.",
  Support: "Quick answers to common TaskFlow questions.",
};

export function WorkspacePage({
  page,
  tasks,
  activity,
  note,
  onNoteChange,
}: WorkspacePageProps) {
  const todayLabel = getTodayLabel();
  const doneCount = tasks.filter((task) => task.status === "Done").length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "In progress",
  ).length;
  const todoCount = tasks.filter((task) => task.status === "To do").length;
  const progress =
    tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
  const isCollectionPage = (
    value: WorkspacePageProps["page"],
  ): value is CollectionPage =>
    value === "Products" || value === "Team" || value === "Clients";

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
          <p className="mb-2 text-sm font-medium text-muted">
            Personal workspace
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {page}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {descriptions[page]}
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
              onChange={(event) => onNoteChange(event.target.value)}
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
                { label: "To do", value: todoCount },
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

        {isCollectionPage(page) && <CollectionSection page={page} />}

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
                  Drag its right edge on desktop, or focus the divider and use
                  the left and right arrow keys.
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
              <LifeBuoy aria-hidden="true" className="h-4 w-4 text-muted" />
              <h2 className="text-sm font-semibold">A few quick tips</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-muted">
              <li>Use the task filters to narrow down your list.</li>
              <li>Drag cards between columns or use the status menu.</li>
              <li>Your tasks and notes stay saved in this browser.</li>
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
