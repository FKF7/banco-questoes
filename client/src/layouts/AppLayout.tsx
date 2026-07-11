import { Outlet } from "react-router-dom";
import { Navbar } from "../components/navbar/Navbar";
import "./AppLayout.css";

export function AppLayout() {
  return (
    <div className="app-layout">
      <Navbar />

      <main className="app-content">
        <Outlet />
      </main>
    </div>
  );
}