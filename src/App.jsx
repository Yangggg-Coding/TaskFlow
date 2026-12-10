
import { SideBar } from "./layout/Sidebar";
import { Board } from "./components/Board";

function App() {
  return (
    <div className="flex min-h-screen">
      <SideBar />
      <Board />
    </div>
  );
}

export default App;
