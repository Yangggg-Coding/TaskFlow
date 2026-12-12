import {
  useEffect,
  useState,
  type Dispatch,
  type MouseEvent,
  type SetStateAction,
} from "react";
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
import {
  clampSidebarWidth,
  MAX_SIDEBAR_WIDTH,
  MIN_SIDEBAR_WIDTH,
} from "../utils/sidebarSettings";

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
    title: "Workspace",
    items: [
      { label: "Dashboard", icon: LayoutDashboard },
      { label: "Tasks", icon: ListChecks },
      { label: "Activities", icon: Activity },
    ],
  },
  {
    title: "Boards",
    items: [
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
      className={`flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active
          ? "bg-[#E9F2FF] text-[#0C66E4]"
          : "text-muted hover:bg-[#091E4224] hover:text-text"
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
  sidebarWidth: number;
  onSidebarWidthChange: Dispatch<SetStateAction<number>>;
};

export function SideBar({
  activeItem,
  onNavigate,
  sidebarWidth,
  onSidebarWidthChange,
}: SideBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isResizing, setIsResizing] = useState(false);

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
        className={`fixed inset-y-0 left-0 z-50 flex min-h-dvh max-w-[85vw] flex-col border-r border-border bg-card px-3 py-4 text-text shadow-2xl transition-transform duration-300 ease-out sm:static sm:z-auto sm:max-w-none sm:shadow-none ${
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
            onSidebarWidthChange(clampSidebarWidth(event.clientX));
          }}
          onPointerUp={() => setIsResizing(false)}
          onPointerCancel={() => setIsResizing(false)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const change = event.key === "ArrowLeft" ? -16 : 16;
            onSidebarWidthChange((width) =>
              clampSidebarWidth(width + change),
            );
          }}
          className={`absolute right-0 top-0 z-10 hidden h-full w-1.5 translate-x-1/2 cursor-col-resize touch-none sm:block ${
            isResizing ? "bg-black/20" : "hover:bg-black/10"
          } focus-visible:outline-2 focus-visible:outline-black`}
        />
        <div className="mb-5 flex items-center gap-2 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0C66E4] text-white">
            <LayoutGrid
              aria-hidden="true"
              className="h-5 w-5"
              strokeWidth={2.2}
            />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-bold tracking-tight">TaskFlow</p>
            <p className="mt-0.5 text-[11px] text-muted">Personal workspace</p>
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
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-border p-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DFE1E6] text-xs font-bold text-[#44546F]">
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
