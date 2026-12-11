type BoardSummaryProps = {
  taskCount: number;
  remainingCount: number;
  inProgressCount: number;
  doneCount: number;
  progress: number;
  overdueCount: number;
  upcomingCount: number;
};

export function BoardSummary({
  taskCount,
  remainingCount,
  inProgressCount,
  doneCount,
  progress,
  overdueCount,
  upcomingCount,
}: BoardSummaryProps) {
  return (
    <section
      aria-label="Task summary"
      className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-5 lg:divide-x"
    >
      <div className="px-4 py-3 sm:px-5">
        <p className="text-sm text-muted">Still on the list</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {remainingCount}
          <span className="ml-1.5 text-sm font-normal text-muted">
            {remainingCount === 1 ? "task" : "tasks"}
          </span>
        </p>
      </div>
      <div className="px-4 py-3 sm:px-5">
        <p className="text-sm text-muted">In progress</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {inProgressCount}
          <span className="ml-1.5 text-sm font-normal text-muted">
            {inProgressCount === 1 ? "task" : "tasks"}
          </span>
        </p>
      </div>
      <div className="px-4 py-3 sm:px-5">
        <p className="text-sm text-muted">Overdue</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {overdueCount}
          <span className="ml-1.5 text-sm font-normal text-muted">
            {overdueCount === 1 ? "task" : "tasks"}
          </span>
        </p>
      </div>
      <div className="px-4 py-3 sm:px-5">
        <p className="text-sm text-muted">Due in 7 days</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {upcomingCount}
          <span className="ml-1.5 text-sm font-normal text-muted">
            {upcomingCount === 1 ? "task" : "tasks"}
          </span>
        </p>
      </div>
      <div className="px-4 py-3 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">Finished</p>
          <span className="text-sm font-medium text-text">
            {doneCount} of {taskCount}
          </span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-page"
          role="progressbar"
          aria-label="Tasks finished"
          aria-valuemin={0}
          aria-valuemax={taskCount}
          aria-valuenow={doneCount}
        >
          <div
            className="h-full rounded-full bg-accent transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
