import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { api, errorMessage } from "../api";
import ConfirmDialog from "../components/ConfirmDialog";
import Pager from "../components/Pager";
import StatCards, { type StatKey } from "../components/StatCards";
import TaskTable from "../components/TaskTable";
import { useToast } from "../context/ToastContext";
import type { Stats, Task, TaskPage, UserRef } from "../types";

const LIMIT = 10;

export default function TaskList() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<TaskPage | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [assignees, setAssignees] = useState<UserRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [reload, setReload] = useState(0);
  const [search, setSearch] = useState(params.get("search") ?? "");

  const query = params.toString();

  // update one URL param (filters live in the URL so refresh keeps them)
  const setParam = useCallback(
    (key: string, value: string) =>
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== "page") next.delete("page");
        return next;
      }),
    [setParams],
  );

  // load list
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get<TaskPage>("/tasks", { params: { ...Object.fromEntries(new URLSearchParams(query)), limit: LIMIT } })
      .then((r) => !cancelled && (setData(r.data), setError("")))
      .catch((e) => !cancelled && setError(errorMessage(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query, reload]);

  // stats + assignees
  useEffect(() => {
    api.get<Stats>("/tasks/stats").then((r) => setStats(r.data)).catch(() => {});
  }, [reload]);
  useEffect(() => {
    api.get<UserRef[]>("/users/assignees").then((r) => setAssignees(r.data)).catch(() => {});
  }, []);

  // debounce search typing
  useEffect(() => {
    const t = setTimeout(() => {
      if (search !== (params.get("search") ?? "")) setParam("search", search.trim());
    }, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);
  // keep the box in sync when the Topbar search navigates here
  const urlSearch = params.get("search") ?? "";
  useEffect(() => setSearch(urlSearch), [urlSearch]);

  const active: StatKey = params.get("overdue") === "true" ? "overdue" : ((params.get("status") as StatKey) ?? "all");
  const pickStat = (k: StatKey) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("status");
      next.delete("overdue");
      next.delete("page");
      if (k === "overdue") next.set("overdue", "true");
      else if (k !== "all") next.set("status", k);
      return next;
    });

  const sort = `${params.get("sortBy") ?? "createdAt"}:${params.get("order") ?? "DESC"}`;
  const setSort = (v: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      const [by, order] = v.split(":");
      next.set("sortBy", by);
      next.set("order", order);
      next.delete("page");
      return next;
    });

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/tasks/${toDelete.id}`);
      toast.success("Task deleted");
      setToDelete(null);
      setReload((n) => n + 1);
    } catch (e) {
      toast.error(errorMessage(e));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const page = data?.page ?? 1;

  return (
    <section className="page">
      <div className="page-head">
        <h1>Tasks</h1>
        <Link to="/tasks/new" className="btn-primary">+ Create New Task</Link>
      </div>

      <div className="filters">
        <input placeholder="Search by title" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={params.get("status") ?? ""} onChange={(e) => pickStat((e.target.value || "all") as StatKey)}>
          <option value="">All Status</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Complete</option>
        </select>
        <select value={params.get("priority") ?? ""} onChange={(e) => setParam("priority", e.target.value)}>
          <option value="">All Priority</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <select value={params.get("assignedTo") ?? ""} onChange={(e) => setParam("assignedTo", e.target.value)}>
          <option value="">All Assignees</option>
          {assignees.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="createdAt:DESC">Newest first</option>
          <option value="createdAt:ASC">Oldest first</option>
          <option value="dueDate:ASC">Due date ↑</option>
          <option value="dueDate:DESC">Due date ↓</option>
        </select>
      </div>

      <StatCards stats={stats} active={active} onSelect={pickStat} />

      {error && <div className="alert">{error}</div>}
      {loading && !data ? (
        <p className="empty-note">Loading…</p>
      ) : (
        <div style={{ opacity: loading ? 0.6 : 1 }}>
          <TaskTable tasks={data?.items ?? []} onDelete={setToDelete} />
          <Pager page={page} pages={data?.pages ?? 1} total={data?.total ?? 0} onChange={(p) => setParam("page", String(p))} />
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete task?"
          message={`“${toDelete.title}” will be permanently deleted.`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </section>
  );
}
