import {
  Activity,
  LifeBuoy,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { CollectionSection } from "./CollectionSection";
import { SettingsPanel } from "./SettingsPanel";
import type {
  ActivityEntry,
  BoardTask,
  CollectionPage,
  NoteEntry,
} from "../types/board";
import type { NavigationPage } from "../layout/Sidebar";
import { getDueDateCounts, getTodayLabel } from "../utils/dates";

type WorkspacePageProps = {
  page: Exclude<NavigationPage, "Dashboard" | "Tasks">;
  tasks: BoardTask[];
  activity: ActivityEntry[];
  notes: NoteEntry[];
  onAddNote: (text: string) => void;
  onDeleteNote: (id: number) => void;
  sidebarWidth: number;
  onSidebarWidthChange: (width: number) => void;
};

const descriptions: Record<WorkspacePageProps["page"], string> = {
  Activities: "A running record of the changes you make to your tasks.",
  Note: "A place to leave yourself a note and pick up where you left off.",
  Products: "Keep track of the products you're working on.",
  Report: "A straightforward look at how your tasks are moving.",
  Team: "Keep the people you work with close at hand.",
  Clients: "A simple place to keep your client list.",
  Setting: "Personalize your workspace and resize the sidebar.",
  Support: "Quick answers to common TaskFlow questions.",
};

export function WorkspacePage({
  page,
  tasks,
  activity,
  notes,
  onAddNote,
  onDeleteNote,
  sidebarWidth,
  onSidebarWidthChange,
}: WorkspacePageProps) {
  const [noteDraft, setNoteDraft] = useState("");
  const todayLabel = getTodayLabel();
  const doneCount = tasks.filter((task) => task.status === "Done").length;
  const inProgressCount = tasks.filter(
    (task) => task.status === "In progress",
  ).length;
  const todoCount = tasks.filter((task) => task.status === "To do").length;
  const progress =
    tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
  const { overdue, upcoming } = getDueDateCounts(tasks);
  const isCollectionPage = (
    value: WorkspacePageProps["page"],
  ): value is CollectionPage =>
    value === "Products" || value === "Team" || value === "Clients";

  return (
    <main className="min-h-screen min-w-0 flex-1 px-4 pb-8 pt-5 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1600px]">
        <header className="flex items-center justify-between gap-4 border-b border-border pb-3">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span>Personal workspace</span>
            <span aria-hidden="true">/</span>
            <span className="text-text">{page}</span>
          </div>
          <span className="hidden text-sm text-muted sm:inline">
            {todayLabel}
          </span>
        </header>

        <section className="py-5">
          <h1 className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {page}
          </h1>
          <p className="mt-1.5 text-sm text-muted sm:text-base">
            {descriptions[page]}
          </p>
        </section>

        {page === "Activities" && (
          <section className="w-full rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <Activity aria-hidden="true" className="h-4 w-4 text-muted" />
              <h2 className="text-sm font-semibold">Recent activity</h2>
            </div>
            {activity.length ? (
              <ul className="divide-y divide-border">
                {activity.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-4 px-5 py-3"
                  >
                    <span className="text-sm">{entry.message}</span>
                    <time className="shrink-0 text-xs text-muted">
                      {entry.time}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-sm text-muted">
                Your task updates will show up here.
              </p>
            )}
          </section>
        )}

        {page === "Note" && (
          <div className="space-y-4">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                onAddNote(noteDraft);
                setNoteDraft("");
              }}
              className="w-full rounded-2xl border border-border bg-card p-5"
            >
              <label htmlFor="workspace-note" className="text-sm font-semibold">
                Add a new note
              </label>
              <textarea
                id="workspace-note"
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                placeholder="Write something you want to remember..."
                rows={4}
                className="mt-3 w-full resize-y rounded-xl border border-border bg-page/50 p-4 text-sm leading-6 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10"
              />
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  Notes are saved automatically on this device.
                </p>
                <button
                  type="submit"
                  disabled={!noteDraft.trim()}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  Add note
                </button>
              </div>
            </form>

            {notes.length > 0 ? (
              <div className="flex flex-wrap items-start gap-3">
                {notes.map((noteEntry) => (
                  <article
                    key={noteEntry.id}
                    className="h-fit w-fit min-w-[220px] max-w-full rounded-2xl border border-border bg-card p-5 sm:max-w-[520px]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <time
                        dateTime={noteEntry.createdAt}
                        className="text-xs font-medium text-muted"
                      >
                        {new Date(noteEntry.createdAt).toLocaleString([], {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </time>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(noteEntry.id)}
                        aria-label="Delete note"
                        className="rounded-md p-1.5 text-muted transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-3 max-w-full whitespace-pre-wrap break-words text-sm leading-6 text-text">
                      {noteEntry.text}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <section className="w-full rounded-2xl border border-dashed border-border bg-card px-5 py-10 text-center">
                <p className="text-sm text-muted">
                  No notes yet. Add your first one above.
                </p>
              </section>
            )}
          </div>
        )}

        {page === "Report" && (
          <section className="w-full rounded-2xl border border-border bg-card p-5 sm:p-6">
            <h2 className="text-sm font-semibold">Task summary</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { label: "To do", value: todoCount },
                { label: "In progress", value: inProgressCount },
                { label: "Done", value: doneCount },
                { label: "Overdue", value: overdue },
                { label: "Due in 7 days", value: upcoming },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-page p-4">
                  <p className="text-sm text-muted">{item.label}</p>
                  <p className="mt-2 text-2xl font-semibold">{item.value}</p>
                </div>
              ))}
            </div>
            <div className="mt-5">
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

        {isCollectionPage(page) && (
          <CollectionSection key={page} page={page} />
        )}

        {page === "Setting" && (
          <SettingsPanel
            sidebarWidth={sidebarWidth}
            onSidebarWidthChange={onSidebarWidthChange}
          />
        )}

        {page === "Support" && (
          <section className="w-full rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <LifeBuoy aria-hidden="true" className="h-4 w-4 text-muted" />
              <h2 className="text-sm font-semibold">A few quick tips</h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
              <li>Use the task filters to narrow down your list.</li>
              <li>Set due dates to spot overdue and upcoming tasks.</li>
              <li>Drag cards between columns or use the status menu.</li>
              <li>Your tasks and notes stay saved in this browser.</li>
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
