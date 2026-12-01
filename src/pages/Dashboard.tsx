import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { api, errorMessage } from "../api";
import StatCards, { type StatKey } from "../components/StatCards";
import { PriorityPill, StatusBadge } from "../components/TaskTable";
import { fmtDate } from "../api";
import type { Stats, Task, TaskPage } from "../types";

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Task[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get<Stats>("/tasks/stats"), api.get<TaskPage>("/tasks", { params: { limit: 5 } })])
      .then(([s, t]) => {
        setStats(s.data);
        setRecent(t.data.items);
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const go = (k: StatKey) => {
    if (k === "all") navigate("/tasks");
    else if (k === "overdue") navigate("/tasks?overdue=true");
    else navigate(`/tasks?status=${k}`);
  };

  return (
    <section className="page">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          {stats && <small className="muted">{stats.scope === "all" ? "All tasks" : "Tasks assigned to or created by you"}</small>}
        </div>
        <Link to="/tasks/new" className="btn-primary">+ Create New Task</Link>
      </div>

      {error && <div className="alert">{error}</div>}
      <StatCards stats={stats} onSelect={go} />

      <div className="section-head">
        <h2>Recent tasks</h2>
        <Link to="/tasks">View all →</Link>
      </div>
      {loading ? (
        <p className="empty-note">Loading…</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Task</th><th>Due</th><th>Status</th><th>Priority</th></tr>
            </thead>
            <tbody>
              {recent.length === 0 && <tr><td colSpan={4} className="empty">No tasks yet</td></tr>}
              {recent.map((t) => (
                <tr key={t.id}>
                  <td><Link className="link" to={`/tasks/${t.id}`}>{t.title}</Link></td>
                  <td className={t.overdue ? "text-danger" : ""}>{fmtDate(t.dueDate)}</td>
                  <td><StatusBadge task={t} /></td>
                  <td><PriorityPill task={t} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
