import type { NavigationPage } from "../layout/Sidebar";

export const navigationPaths: Record<NavigationPage, string> = {
  Tasks: "/tasks",
  Activities: "/activities",
  Dashboard: "/dashboard",
  Note: "/note",
  Products: "/products",
  Report: "/report",
  Team: "/team",
  Clients: "/clients",
  Setting: "/setting",
  Support: "/support",
};

const navigationPages: NavigationPage[] = [
  "Tasks",
  "Activities",
  "Dashboard",
  "Note",
  "Products",
  "Report",
  "Team",
  "Clients",
  "Setting",
  "Support",
];

export function getNavigationPage(pathname: string): NavigationPage {
  const normalizedPath = pathname.replace(/\/+$/, "").toLowerCase() || "/";
  return (
    navigationPages.find(
      (page) => navigationPaths[page] === normalizedPath,
    ) ?? "Dashboard"
  );
}
