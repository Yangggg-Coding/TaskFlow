
import { useState } from "react";
import { SideBar } from "./layout/Sidebar";
import { Board } from "./components/Board";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="flex min-h-screen">
      <SideBar activeItem={activePage} onNavigate={setActivePage} />
      <Board page={activePage} />
    </div>
  );
}

export default App;
