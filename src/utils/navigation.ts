import type { NavigationPage } from "../layout/Sidebar";

export const navigationPaths: Record<NavigationPage, string> = {
  Tasks: "#/tasks",
  Activities: "#/activities",
  Dashboard: "#/dashboard",
  Note: "#/note",
  Products: "#/products",
  Report: "#/report",
  Team: "#/team",
  Clients: "#/clients",
  Setting: "#/setting",
  Support: "#/support",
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

export function getNavigationPage(locationValue: string): NavigationPage {
  const hashPath = locationValue.includes("#")
    ? locationValue.slice(locationValue.indexOf("#") + 1)
    : locationValue;
  const normalizedPath =
    (`/${hashPath.replace(/^\/+/, "")}`).replace(/\/+$/, "").toLowerCase() || "/";
  return (
    navigationPages.find((page) => {
      const pagePath = navigationPaths[page].replace(/^#/, "");
      return pagePath === normalizedPath;
    }) ?? "Dashboard"
  );
}
