
import { SideBar } from "./layout/Sidebar";

function App() {
  return (
    <div className="flex min-h-screen">
      <SideBar />
      <main className="min-w-0 flex-1 sm:pl-0" />
    </div>
  );
}

export default App;
