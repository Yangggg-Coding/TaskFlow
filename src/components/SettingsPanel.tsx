import { Database, SlidersHorizontal } from "lucide-react";
import {
  DEFAULT_SIDEBAR_WIDTH,
  MAX_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
} from "../utils/sidebarSettings";

type SettingsPanelProps = {
  sidebarWidth: number;
  onSidebarWidthChange: (width: number) => void;
};

export function SettingsPanel({
  sidebarWidth,
  onSidebarWidthChange,
}: SettingsPanelProps) {
  return (
    <div className="max-w-3xl space-y-4">
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-start gap-3">
          <SlidersHorizontal
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-muted"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold">Sidebar width</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Adjust the sidebar to fit your screen. You can also drag its edge
              or use the arrow keys on its resize handle.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <label
                htmlFor="sidebar-width"
                className="text-sm font-medium"
              >
                Width
              </label>
              <span className="rounded-md bg-page px-2 py-1 text-xs font-medium tabular-nums">
                {sidebarWidth}px
              </span>
            </div>
            <input
              id="sidebar-width"
              type="range"
              min={MIN_SIDEBAR_WIDTH}
              max={MAX_SIDEBAR_WIDTH}
              step={8}
              value={sidebarWidth}
              aria-valuetext={`${sidebarWidth} pixels`}
              onChange={(event) =>
                onSidebarWidthChange(Number(event.currentTarget.value))
              }
              className="mt-2 w-full accent-black"
            />
            <div
              aria-hidden="true"
              className="flex justify-between text-xs text-muted"
            >
              <span>Narrow</span>
              <span>Wide</span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end border-t border-border pt-3">
          <button
            type="button"
            onClick={() => onSidebarWidthChange(DEFAULT_SIDEBAR_WIDTH)}
            disabled={sidebarWidth === DEFAULT_SIDEBAR_WIDTH}
            className="rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-page disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset to default
          </button>
        </div>
      </section>

      <section className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
        <Database
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-muted"
        />
        <div>
          <h2 className="text-sm font-semibold">Your data</h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Tasks, notes, collections, and settings are saved in this browser on
            this device.
          </p>
        </div>
      </section>
    </div>
  );
}
