import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { api, errorMessage, toDateInput } from "../api";
import { useToast } from "../context/ToastContext";
import type { Priority, Task, UserRef } from "../types";

export default function TaskForm() {
  const { id } = useParams();
  const editing = !!id;
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [due, setDue] = useState("");
  const [assignee, setAssignee] = useState("");
  const [assignees, setAssignees] = useState<UserRef[]>([]);
  const [loading, setLoading] = useState(editing);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get<UserRef[]>("/users/assignees").then((r) => setAssignees(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!id) return;
    api
      .get<Task>(`/tasks/${id}`)
      .then(({ data: t }) => {
        if (!t.permissions.canEdit) return setForbidden(true);
        setTitle(t.title);
        setDescription(t.description ?? "");
        setPriority(t.priority);
        setDue(toDateInput(t.dueDate));
        setAssignee(t.assignedTo ? String(t.assignedTo.id) : "");
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) return setError("Title is required");
    const dueIso = due ? new Date(`${due}T00:00:00`).toISOString() : null;
    setBusy(true);
    try {
      if (editing) {
        await api.patch(`/tasks/${id}`, {
          title: title.trim(),
          description: description.trim(),
          priority,
          dueDate: dueIso,
          assignedTo: assignee ? Number(assignee) : null,
        });
        toast.success("Task updated");
        navigate(`/tasks/${id}`);
      } else {
        const { data } = await api.post<Task>("/tasks", {
          title: title.trim(),
          ...(description.trim() && { description: description.trim() }),
          priority,
          ...(dueIso && { dueDate: dueIso }),
          ...(assignee && { assignedTo: Number(assignee) }),
        });
        toast.success("Task created");
        navigate(`/tasks/${data.id}`);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="empty-note">Loading…</p>;
  if (forbidden)
    return (
      <section className="page">
        <h1>403</h1>
        <p className="empty-note">Only the creator or an ADMIN can edit this task.</p>
        <Link to={`/tasks/${id}`} className="btn-outline">Back to task</Link>
      </section>
    );

  return (
    <section className="page">
      <div className="page-head">
        <h1>{editing ? "Edit Task" : "New Task"}</h1>
      </div>
      <form className="form" onSubmit={submit} noValidate>
        {error && <div className="alert">{error}</div>}
        <label>
          Title *
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} placeholder="e.g. Design review" />
        </label>
        <label>
          Description
          <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <label>
          Priority
          <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </label>
        <label>
          Due date
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <label>
          Assignee
          <select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Unassigned</option>
            {assignees.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </label>
        <div className="form-actions">
          <Link to={editing ? `/tasks/${id}` : "/tasks"} className="btn-outline">Cancel</Link>
          <button className="btn-primary" type="submit" disabled={busy}>
            {busy ? "Saving…" : editing ? "Save changes" : "Create Task"}
          </button>
        </div>
      </form>
    </section>
  );
}
