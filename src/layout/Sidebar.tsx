import { useEffect, useState, type MouseEvent } from "react";
import {
  Activity,
  BarChart3,
  CircleHelp,
  LayoutDashboard,
  LayoutGrid,
  ListChecks,
  Menu,
  Package,
  Settings,
  StickyNote,
  UserRound,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { navigationPaths } from "../utils/navigation";
import { getStorage, setStorage } from "../hooks/useLocalStroage";

type NavItem = {
  label: NavigationPage;
  icon: LucideIcon;
};

export type NavigationPage =
  | "Tasks"
  | "Activities"
  | "Dashboard"
  | "Note"
  | "Products"
  | "Report"
  | "Team"
  | "Clients"
  | "Setting"
  | "Support";

const navigationGroups: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      { label: "Tasks", icon: ListChecks },
      { label: "Activities", icon: Activity },
    ],
  },
  {
    title: "Main",
    items: [
      { label: "Dashboard", icon: LayoutDashboard },
      { label: "Note", icon: StickyNote },
      { label: "Products", icon: Package },
      { label: "Report", icon: BarChart3 },
    ],
  },
  {
    title: "Record",
    items: [
      { label: "Team", icon: UsersRound },
      { label: "Clients", icon: UserRound },
    ],
  },
];

const MIN_SIDEBAR_WIDTH = 200;
const MAX_SIDEBAR_WIDTH = 480;
const DEFAULT_SIDEBAR_WIDTH = 288;

function SidebarItem({
  label,
  icon,
  active,
  onSelect,
}: NavItem & {
  active: boolean;
  onSelect: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const Icon = icon;

  return (
    <a
      href={navigationPaths[label]}
      aria-current={active ? "page" : undefined}
      onClick={onSelect}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
        active
          ? "bg-black text-white"
          : "text-muted hover:bg-neutral-100 hover:text-black"
      }`}
    >
      <Icon aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={1.7} />
      <span>{label}</span>
    </a>
  );
}

type SideBarProps = {
  activeItem: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
};

export function SideBar({ activeItem, onNavigate }: SideBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const savedWidth = getStorage<number>("taskflow.sidebar-width", DEFAULT_SIDEBAR_WIDTH);
    return Number.isFinite(savedWidth)
      ? Math.min(MAX_SIDEBAR_WIDTH, Math.max(MIN_SIDEBAR_WIDTH, savedWidth))
      : DEFAULT_SIDEBAR_WIDTH;
  });
  const [isResizing, setIsResizing] = useState(false);

  useEffect(() => {
    setStorage("taskflow.sidebar-width", sidebarWidth);
  }, [sidebarWidth]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const selectItem = (label: NavigationPage) => (
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onNavigate(label);
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-white text-black shadow-sm sm:hidden"
      >
        <Menu aria-hidden="true" className="h-5 w-5" />
      </button>

      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px] sm:hidden"
        />
      )}

      <aside
        aria-label="Sidebar"
        style={{ width: `${sidebarWidth}px` }}
        className={`fixed inset-y-0 left-0 z-50 flex min-h-dvh max-w-[85vw] flex-col border-r border-border bg-card px-5 py-5 text-text shadow-2xl transition-transform duration-300 ease-out sm:static sm:z-auto sm:max-w-none sm:shadow-none ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full invisible sm:visible sm:translate-x-0"
        }`}
      >
        <div
          role="separator"
          aria-label="Resize sidebar"
          aria-orientation="vertical"
          aria-valuemin={MIN_SIDEBAR_WIDTH}
          aria-valuemax={MAX_SIDEBAR_WIDTH}
          aria-valuenow={sidebarWidth}
          tabIndex={0}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            setIsResizing(true);
          }}
          onPointerMove={(event) => {
            if (!isResizing) return;
            setSidebarWidth(
              Math.max(
                MIN_SIDEBAR_WIDTH,
                Math.min(MAX_SIDEBAR_WIDTH, event.clientX),
              ),
            );
          }}
          onPointerUp={() => setIsResizing(false)}
          onPointerCancel={() => setIsResizing(false)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const change = event.key === "ArrowLeft" ? -16 : 16;
            setSidebarWidth((width) =>
              Math.max(
                MIN_SIDEBAR_WIDTH,
                Math.min(MAX_SIDEBAR_WIDTH, width + change),
              ),
            );
          }}
          className={`absolute right-0 top-0 z-10 hidden h-full w-1.5 translate-x-1/2 cursor-col-resize touch-none sm:block ${
            isResizing ? "bg-black/20" : "hover:bg-black/10"
          } focus-visible:outline-2 focus-visible:outline-black`}
        />
        <div className="mb-8 flex items-center gap-3 px-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black text-white">
            <LayoutGrid
              aria-hidden="true"
              className="h-6 w-6"
              strokeWidth={2.2}
            />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold tracking-tight">TaskFlow</p>
            <p className="mt-0.5 text-xs text-muted">Organize your work</p>
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setIsOpen(false)}
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-page hover:text-text sm:hidden"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-5">
          {navigationGroups.map((group, groupIndex) => (
            <div
              key={group.title ?? `group-${groupIndex}`}
              className="space-y-2"
            >
              {group.title && (
                <h2 className="px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/80">
                  {group.title}
                </h2>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <SidebarItem
                    key={item.label}
                    {...item}
                    active={activeItem === item.label}
                    onSelect={selectItem(item.label)}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-6 space-y-1 border-t border-border pt-4">
          <SidebarItem
            label="Setting"
            icon={Settings}
            active={activeItem === "Setting"}
            onSelect={selectItem("Setting")}
          />
          <SidebarItem
            label="Support"
            icon={CircleHelp}
            active={activeItem === "Support"}
            onSelect={selectItem("Support")}
          />
          <div className="mt-3 flex items-center gap-3 rounded-2xl bg-page p-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-sm font-semibold text-black">
              Y
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">You</p>
              <p className="truncate text-xs text-muted">Personal workspace</p>
            </div>
            <span aria-hidden="true" className="ml-auto text-muted">
              ···
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
