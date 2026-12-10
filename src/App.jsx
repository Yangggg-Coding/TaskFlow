
import { useEffect, useState } from "react";
import { SideBar } from "./layout/Sidebar";
import { Board } from "./components/Board";
import { getNavigationPage, navigationPaths } from "./utils/navigation";

function App() {
  const [activePage, setActivePage] = useState(() =>
    getNavigationPage(window.location.pathname),
  );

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
      <SideBar activeItem={activePage} onNavigate={navigateTo} />
      <Board page={activePage} />
    </div>
  );
}

export default App;
