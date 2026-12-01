import { NavLink } from "react-router";
import { useAuth } from "../context/AuthContext";

const cls = (base: string) => ({ isActive }: { isActive: boolean }) => base + (isActive ? " active" : "");

export default function Sidebar() {
  const { user, logout } = useAuth();
  return (
    <aside className="sidebar">
      <div className="logo">◍ Atlas</div>
      <div className="nav-group">
        <NavLink to="/" end className={cls("nav-item")}>Dashboard</NavLink>
        <NavLink to="/tasks" end className={cls("nav-item")}>Tasks</NavLink>
        <NavLink to="/tasks/new" className={cls("nav-sub")}>New Task</NavLink>
        {user?.role === "ADMIN" && <NavLink to="/users" className={cls("nav-item")}>Users</NavLink>}
      </div>
      <button className="nav-item nav-logout" onClick={logout}>Logout</button>
    </aside>
  );
}
