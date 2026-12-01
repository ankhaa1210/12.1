import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api, errorMessage, fmtDate } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import { PriorityPill, StatusBadge } from "../components/TaskTable";
import { useToast } from "../context/ToastContext";
import { STATUS_LABEL, type Status, type Task } from "../types";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get<Task>(`/tasks/${id}`)
      .then((r) => setTask(r.data))
      .catch((e) => setError(errorMessage(e)));
  }, [id]);

  const changeStatus = async (s: Status) => {
    if (!task) return;
    setStatus(task.id);
    try {
      const { data } = await api.patch<Task>(`/tasks/${task.id}/status`, { status: s });
      setTask(data);
      toast.success(`Status: ${STATUS_LABEL[s]}`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setStatus(null);
    }
  };

  const remove = async () => {
    if (!task) return;
    setBusy(true);
    try {
      await api.delete(`/tasks/${task.id}`);
      toast.success("Task deleted");
      navigate("/tasks");
    } catch (e) {
      toast.error(errorMessage(e));
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  };

  if (error)
    return (
      <section className="page">
        <div className="alert">{error}</div>
        <Link to="/tasks" className="btn-outline">← Back to tasks</Link>
      </section>
    );
  if (!task) return <p className="empty-note">Loading…</p>;

  return (
    <section className="page">
      <div className="page-head">
        <h1>{task.title}</h1>
        <div className="head-actions">
          {task.permissions.canEdit && <Link to={`/tasks/${task.id}/edit`} className="btn-outline">Edit</Link>}
          {task.permissions.canDelete && (
            <button className="btn-danger" onClick={() => setConfirm(true)}>Delete</button>
          )}
        </div>
      </div>

      <div className="detail">
        <dl>
          <dt>Status</dt>
          <dd>
            <StatusBadge task={task} />
            {task.permissions.canChangeStatus && (
              <select
                className="inline-select"
                value={task.status}
                disabled={status === task.id}
                onChange={(e) => changeStatus(e.target.value as Status)}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Complete</option>
              </select>
            )}
          </dd>
          <dt>Priority</dt><dd><PriorityPill task={task} /></dd>
          <dt>Due date</dt><dd className={task.overdue ? "text-danger" : ""}>{fmtDate(task.dueDate)}</dd>
          <dt>Assignee</dt><dd>{task.assignedTo?.name ?? <span className="muted">Unassigned</span>}</dd>
          <dt>Created by</dt><dd>{task.createdBy?.name ?? "—"}</dd>
          <dt>Created</dt><dd>{fmtDate(task.createdAt)}</dd>
          <dt>Updated</dt><dd>{fmtDate(task.updatedAt)}</dd>
        </dl>
        <h3>Description</h3>
        <p className="desc">{task.description || <span className="muted">No description</span>}</p>
      </div>

      <Link to="/tasks" className="link">← Back to tasks</Link>

      {confirm && (
        <ConfirmDialog
          title="Delete task?"
          message={`“${task.title}” will be permanently deleted.`}
          busy={busy}
          onConfirm={remove}
          onCancel={() => setConfirm(false)}
        />
      )}
    </section>
  );
}
