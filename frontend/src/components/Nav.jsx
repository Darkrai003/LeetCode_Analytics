import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Nav() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const linkClass = (path) => `nav-link${location.pathname === path ? " active" : ""}`;

  return (
    <nav className="top-nav">
      <div className="nav-brand">LeetCode Analytics</div>
      <div className="nav-links">
        <Link className={linkClass("/")} to="/">
          Dashboard
        </Link>
        <Link className={linkClass("/compare")} to="/compare">
          Compare
        </Link>
        <Link className={linkClass("/coach")} to="/coach">
          AI Coach
        </Link>
        <Link className={linkClass("/resume")} to="/resume">
          Resume
        </Link>
      </div>
      <div className="nav-right">
        <span>{user?.username}</span>
        <button className="ghost-btn" onClick={logout}>
          Log out
        </button>
      </div>
    </nav>
  );
}
