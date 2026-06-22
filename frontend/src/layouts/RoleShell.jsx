import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBars,
  FaBell,
  FaCrown,
  FaMoon,
  FaSearch,
  FaSignOutAlt,
  FaSun,
} from "react-icons/fa";
import { clearSession, roleLabel } from "../utils/auth.js";

function RoleShell({
  title,
  subtitle,
  eyebrow,
  user,
  navItems,
  activePage,
  setActivePage,
  children,
  planTitle = "Workspace Plan",
  planText = "Plan usage, deliverability, and workspace controls",
}) {
  const [open, setOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  const roleSlug = (user?.role || "User").toLowerCase();

  const handleNav = (item) => {
    if (item.to) {
      navigate(item.to);
      return;
    }
    setActivePage(item.name);
  };

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <div className={`layout role-shell role-${roleSlug} ${darkMode ? "dark-mode" : ""}`}>
      <aside className={open ? "sidebar" : "sidebar collapsed"}>
        <div className="top-section">
          <h2>
            Mail<span>Nova</span>
          </h2>
          <FaBars className="menu-icon" onClick={() => setOpen(!open)} />
        </div>

        <ul>
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <li
                key={`${item.name}-${item.to || ""}`}
                className={activePage === item.name && !item.to ? "active" : ""}
                onClick={() => handleNav(item)}
                style={{ "--item-index": index }}
              >
                <Icon />
                {open && item.name}
              </li>
            );
          })}
          <li onClick={logout}>
            <FaSignOutAlt />
            {open && "Logout"}
          </li>
        </ul>

        {open && (
          <div className="upgrade-box">
            <FaCrown style={{ fontSize: "22px", marginBottom: "8px" }} />
            <h4>{planTitle}</h4>
            <p>{planText}</p>
            <button>Open Billing</button>
          </div>
        )}
      </aside>

      <main className="main">
        <div className="welcome-text">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        <div className="navbar">
          <div className="role-search">
            <FaSearch />
            <input type="text" placeholder="Search campaigns..." />
          </div>

          <div className="nav-right">
            <div className="icon-box">
              <FaBell />
            </div>
            <div className="icon-box" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <FaSun /> : <FaMoon />}
            </div>
            <div className="profile">
              <img src="https://i.pravatar.cc/45" alt="profile" />
              <div>
                <h4>{user?.name || "MailNova User"}</h4>
                <p>{roleLabel(user?.role)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="workspace-strip">
          <div className="breadcrumbs">
            <span>MailNova Pro</span>
            <strong>{activePage}</strong>
          </div>
          <button type="button" className="command-trigger">
            {eyebrow}
            <span>{user?.role || "User"}</span>
          </button>
        </div>

        <section className="dashboard-stage" key={activePage}>
          {children}
        </section>
      </main>
    </div>
  );
}

export default RoleShell;
