import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Topbar() {
  const { user, logout } = useAuth();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigate(`/tasks?search=${encodeURIComponent(q)}`);
        }}
      >
        <input className="search" placeholder="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} />
      </form>
      <div className="topbar-right">
        <Link to="/tasks/new" className="btn-outline">+ Create New</Link>
        <div className="dropdown">
          <button className="user user-btn" onClick={() => setOpen((o) => !o)}>
            <div className="avatar">{user?.name[0]}</div>
            <div>
              <strong>{user?.name}</strong>
              <small>{user?.role}</small>
            </div>
          </button>
          {open && (
            <div className="menu right" onClick={() => setOpen(false)}>
              <span className="menu-info">{user?.email}</span>
              <button onClick={logout}>Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
