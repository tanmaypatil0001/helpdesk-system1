import { NavLink, useNavigate } from "react-router-dom";
import { getUser } from "../utils/auth";
import "../styles/app.css";

const MENUS = {
  admin: [
    ["/admin/dashboard", "Dashboard"],
    ["/admin/tickets", "All Tickets"],
    ["/admin/users", "Users & Agents"],
    ["/admin/reports", "Reports"],
    ["/profile", "My Profile"],
  ],
  agent: [
    ["/agent/dashboard", "Dashboard"],
    ["/agent/tickets", "Assigned Tickets"],
    ["/profile", "My Profile"],
  ],
  user: [
    ["/dashboard", "Dashboard"],
    ["/create-ticket", "Create Ticket"],
    ["/my-tickets", "My Tickets"],
    ["/profile", "My Profile"],
  ],
};

export default function Layout({ title, children }) {
  const navigate = useNavigate();
  const user = getUser();
  const menu = MENUS[user.role] || MENUS.user;

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">Helpdesk</div>
        <nav>
          {menu.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <h1>{title}</h1>
          <div className="topbar-right">
            <div className="avatar small">
              {user.profilePicture ? (
                <img src={user.profilePicture} alt="" />
              ) : (
                (user.name || "?").charAt(0).toUpperCase()
              )}
            </div>
            <div className="who">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </div>
            <button className="btn danger-soft" onClick={logout}>Logout</button>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
