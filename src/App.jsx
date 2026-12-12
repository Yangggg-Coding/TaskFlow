
import { useEffect, useState } from "react";
import { SideBar } from "./layout/Sidebar";
import { Board } from "./components/Board";
import { getNavigationPage, navigationPaths } from "./utils/navigation";
import { getStorage, setStorage } from "./hooks/useLocalStroage";
import {
  clampSidebarWidth,
  DEFAULT_SIDEBAR_WIDTH,
  SIDEBAR_WIDTH_STORAGE_KEY,
} from "./utils/sidebarSettings";

const isFiniteNumber = (value) =>
  typeof value === "number" && Number.isFinite(value);

function App() {
  const [activePage, setActivePage] = useState(() =>
    getNavigationPage(window.location.pathname),
  );
  const [sidebarWidth, setSidebarWidth] = useState(() =>
    clampSidebarWidth(
      getStorage(
        SIDEBAR_WIDTH_STORAGE_KEY,
        DEFAULT_SIDEBAR_WIDTH,
        isFiniteNumber,
      ),
    ),
  );

  useEffect(() => {
    setStorage(SIDEBAR_WIDTH_STORAGE_KEY, sidebarWidth);
  }, [sidebarWidth]);

  useEffect(() => {
    const syncPageWithUrl = () => {
      setActivePage(getNavigationPage(window.location.pathname));
    };

    window.addEventListener("popstate", syncPageWithUrl);
    return () => window.removeEventListener("popstate", syncPageWithUrl);
  }, []);

  const navigateTo = (page) => {
    const path = navigationPaths[page];
    if (window.location.pathname !== path) {
      window.history.pushState({ page }, "", path);
    }
    setActivePage(page);
  };

  return (
    <div className="flex min-h-screen">
      <SideBar
        activeItem={activePage}
        onNavigate={navigateTo}
        sidebarWidth={sidebarWidth}
        onSidebarWidthChange={setSidebarWidth}
      />
      <Board
        page={activePage}
        sidebarWidth={sidebarWidth}
        onSidebarWidthChange={setSidebarWidth}
        onNavigate={navigateTo}
      />
    </div>
  );
}

export default App;
