import { Link } from "react-router";
import { fmtDate } from "../api";
import { PRIORITY_LABEL, STATUS_CLASS, STATUS_LABEL, type Task } from "../types";

export function StatusBadge({ task }: { task: Task }) {
  return (
    <>
      <span className={`badge ${STATUS_CLASS[task.status]}`}>● {STATUS_LABEL[task.status]}</span>
      {task.overdue && <span className="badge overdue" style={{ marginLeft: 6 }}>Overdue</span>}
    </>
  );
}

export function PriorityPill({ task }: { task: Task }) {
  return <span className={`pill ${task.priority.toLowerCase()}`}>{PRIORITY_LABEL[task.priority]}</span>;
}

interface Props {
  tasks: Task[];
  onDelete: (t: Task) => void;
}

export default function TaskTable({ tasks, onDelete }: Props) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Task Title</th>
            <th>Assignee</th>
            <th>Due Date</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Created</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {tasks.length === 0 && (
            <tr>
              <td colSpan={7} className="empty">No tasks found</td>
            </tr>
          )}
          {tasks.map((t) => (
            <tr key={t.id}>
              <td><Link className="link" to={`/tasks/${t.id}`}>{t.title}</Link></td>
              <td>
                {t.assignedTo ? (
                  <>
                    <span className="dot">{t.assignedTo.name[0]}</span>
                    {t.assignedTo.name}
                  </>
                ) : (
                  <span className="muted">Unassigned</span>
                )}
              </td>
              <td className={t.overdue ? "text-danger" : ""}>{fmtDate(t.dueDate)}</td>
              <td><StatusBadge task={t} /></td>
              <td><PriorityPill task={t} /></td>
              <td>{fmtDate(t.createdAt)}</td>
              <td className="row-actions">
                <Link to={`/tasks/${t.id}`}>View</Link>
                {t.permissions.canEdit && <Link to={`/tasks/${t.id}/edit`}>Edit</Link>}
                {t.permissions.canDelete && (
                  <button className="link-btn danger" onClick={() => onDelete(t)}>Delete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
