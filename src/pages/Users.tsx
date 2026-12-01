import { useEffect, useState } from "react";
import { api, errorMessage, fmtDate } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import type { Role, User } from "../types";

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get<User[]>("/users")
      .then((r) => setUsers(r.data))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const setRole = async (u: User, role: Role) => {
    try {
      const { data } = await api.patch<User>(`/users/${u.id}/role`, { role });
      setUsers((list) => list.map((x) => (x.id === u.id ? { ...x, role: data.role } : x)));
      toast.success(`${u.name} is now ${role}`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <section className="page">
      <div className="page-head"><h1>Users</h1></div>
      {error && <div className="alert">{error}</div>}
      {loading ? (
        <p className="empty-note">Loading…</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><span className="dot">{u.name[0]}</span>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      className="inline-select"
                      value={u.role}
                      disabled={u.id === me?.id}
                      title={u.id === me?.id ? "You cannot change your own role" : ""}
                      onChange={(e) => setRole(u, e.target.value as Role)}
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td>{fmtDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
