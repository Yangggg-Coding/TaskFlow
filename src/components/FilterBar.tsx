import { Search } from "lucide-react";
import type { TaskFilter } from "../types/board";

const filters: TaskFilter[] = ["All", "To do", "In progress", "Done"];

type FilterBarProps = {
  filter: TaskFilter;
  search: string;
  onFilterChange: (filter: TaskFilter) => void;
  onSearchChange: (search: string) => void;
};

export function FilterBar({
  filter,
  search,
  onFilterChange,
  onSearchChange,
}: FilterBarProps) {
  return (
    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap">
      <label className="relative min-w-40 flex-1 sm:w-44 sm:flex-none">
        <span className="sr-only">Search tasks</span>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search cards"
          className="h-10 w-full rounded-lg border border-border bg-white pl-9 pr-3 text-sm outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
        />
      </label>
      <div
        aria-label="Filter tasks"
        className="flex gap-0.5 rounded-lg border border-border bg-white p-0.5"
      >
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => onFilterChange(item)}
            className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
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
  );
}