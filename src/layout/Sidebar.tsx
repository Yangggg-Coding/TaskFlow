  import { useState } from "react";
  import {
    Activity,
    BarChart3,
    CircleHelp,
    LayoutDashboard,
    LayoutGrid,
    ListChecks,
    Package,
    Settings,
    StickyNote,
    UserRound,
    UsersRound,
    type LucideIcon,
  } from "lucide-react";

  type NavItem = {
    label: string;
    icon: LucideIcon;
  };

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

  function SidebarItem({
    label,
    icon,
    active,
    onSelect,
  }: NavItem & { active: boolean; onSelect: () => void }) {
    const Icon = icon;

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
        <Icon aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={1.7} />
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
            <LayoutGrid aria-hidden="true" className="h-6 w-6" strokeWidth={2.2} />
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
            icon={Settings}
            active={activeItem === "Setting"}
            onSelect={() => setActiveItem("Setting")}
          />
          <SidebarItem
            label="Support"
            icon={CircleHelp}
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
