import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <h1>404</h1>
        <p className="empty-note">Page not found</p>
        <Link to="/" className="btn-primary">Go to Dashboard</Link>
      </div>
    </div>
  );
}
