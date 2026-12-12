import { useRef, useState, type ChangeEvent } from "react";
import { Database, Download, RefreshCw, Upload } from "lucide-react";
import { SlidersHorizontal } from "lucide-react";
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
  const importInputRef = useRef<HTMLInputElement>(null);
  const [dataMessage, setDataMessage] = useState("");

  const exportData = () => {
    const backup: Record<string, unknown> = {};
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key?.startsWith("taskflow.")) continue;
      try {
        backup[key] = JSON.parse(localStorage.getItem(key) ?? "null");
      } catch {
        backup[key] = localStorage.getItem(key);
      }
    }

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `taskflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDataMessage("Backup downloaded.");
  };

  const importData = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const backup = JSON.parse(String(reader.result));
        if (
          typeof backup !== "object" ||
          backup === null ||
          Array.isArray(backup)
        ) {
          throw new Error("Invalid backup");
        }

        const keys = Object.keys(backup).filter((key) =>
          key.startsWith("taskflow."),
        );
        if (keys.length === 0) throw new Error("No TaskFlow data found");

        keys.forEach((key) => {
          localStorage.setItem(key, JSON.stringify(backup[key]));
        });
        setDataMessage("Backup imported. Refreshing...");
        window.setTimeout(() => window.location.reload(), 500);
      } catch {
        setDataMessage("Import failed. Choose a valid TaskFlow backup.");
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  const resetData = () => {
    if (!window.confirm("Reset all TaskFlow data on this device? This cannot be undone.")) {
      return;
    }

    const keys: string[] = [];
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key?.startsWith("taskflow.")) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
    window.location.reload();
  };

  return (
    <div className="w-full space-y-4">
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

      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-start gap-3">
          <Database
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-muted"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold">Your data</h2>
            <p className="mt-1 text-sm leading-6 text-muted">
              Tasks, notes, and settings are saved automatically in this browser.
              Download a backup or restore one from another device.
            </p>
          </div>
        </div>

        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          onChange={importData}
          className="hidden"
        />
        <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={exportData}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-medium hover:bg-page"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            Download backup
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-medium hover:bg-page"
          >
            <Upload aria-hidden="true" className="h-4 w-4" />
            Import backup
          </button>
          <button
            type="button"
            onClick={resetData}
            className="ml-auto inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-red-700 hover:bg-red-50"
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            Reset data
          </button>
        </div>
        {dataMessage && (
          <p role="status" className="mt-3 text-xs text-muted">
            {dataMessage}
          </p>
        )}
      </section>
    </div>
  );
}
