import { useState } from "react";

type NavIconName =
  | "tasks"
  | "activity"
  | "dashboard"
  | "note"
  | "products"
  | "report"
  | "team"
  | "clients"
  | "settings"
  | "support";

type NavItem = {
  label: string;
  icon: NavIconName;
};

const navigationGroups: { title?: string; items: NavItem[] }[] = [
  {
    items: [
      { label: "Tasks", icon: "tasks" },
      { label: "Activities", icon: "activity" },
    ],
  },
  {
    title: "Main",
    items: [
      { label: "Dashboard", icon: "dashboard" },
      { label: "Note", icon: "note" },
      { label: "Products", icon: "products" },
      { label: "Report", icon: "report" },
    ],
  },
  {
    title: "Record",
    items: [
      { label: "Team", icon: "team" },
      { label: "Clients", icon: "clients" },
    ],
  },
];

function NavIcon({ name }: { name: NavIconName }) {
  const icons = {
    tasks: (
      <>
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="m4 6 1 1 2-2m-3 7 1 1 2-2m-3 7 1 1 2-2" />
      </>
    ),
    activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
    dashboard: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="5" rx="1.5" />
        <rect x="13" y="10" width="8" height="11" rx="1.5" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" />
      </>
    ),
    note: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8m-8 4h8" />
      </>
    ),
    products: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5M12 13v8" />
      </>
    ),
    report: (
      <>
        <path d="M4 19V5m0 14h17" />
        <path d="m7 15 4-4 3 2 6-7" />
      </>
    ),
    team: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    clients: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M3 21v-2a6 6 0 0 1 12 0v2m3-13h4m-2-2v4" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4L7.3 15a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1-.1 2Z" />
      </>
    ),
    support: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.6 9a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.5M12 17h.01" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {icons[name]}
    </svg>
  );
}

function SidebarItem({
  label,
  icon,
  active,
  onSelect,
}: NavItem & { active: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active
          ? "bg-accent text-white shadow-sm shadow-indigo-200"
          : "text-muted hover:bg-page hover:text-text"
      }`}
    >
      <NavIcon name={icon} />
      <span>{label}</span>
    </button>
  );
}

export function SideBar() {
  const [activeItem, setActiveItem] = useState("Dashboard");

  return (
    <aside className="flex min-h-screen w-full max-w-72 flex-col border-r border-border bg-card px-5 py-5 text-text sm:w-72">
      <div className="mb-8 flex items-center gap-3 px-1">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-white shadow-lg shadow-indigo-200">
          <svg
            aria-hidden="true"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"
              fill="currentColor"
              opacity=".95"
            />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">TaskFlow</h1>
          <p className="mt-0.5 text-xs text-muted">Organize your work</p>
        </div>
      </div>

      <nav aria-label="Main navigation" className="flex-1 space-y-5">
        {navigationGroups.map((group, groupIndex) => (
          <div key={group.title ?? `group-${groupIndex}`} className="space-y-2">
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
                  onSelect={() => setActiveItem(item.label)}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-6 space-y-1 border-t border-border pt-4">
        <SidebarItem
          label="Setting"
          icon="settings"
          active={activeItem === "Setting"}
          onSelect={() => setActiveItem("Setting")}
        />
        <SidebarItem
          label="Support"
          icon="support"
          active={activeItem === "Support"}
          onSelect={() => setActiveItem("Support")}
        />
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-page p-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-accent">
            N
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Name</p>
            <p className="truncate text-xs text-muted">Email</p>
          </div>
          <span aria-hidden="true" className="ml-auto text-muted">
            ···
          </span>
        </div>
      </div>
    </aside>
  );
}
