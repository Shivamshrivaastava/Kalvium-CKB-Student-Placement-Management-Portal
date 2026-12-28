import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  GraduationCap,
  ChartNoAxesCombined,
  ShieldCheck,
  ScrollText,
  LogOut,
  Menu,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
const links = [
  ["Overview", "/", LayoutDashboard],
  ["Students", "/students", Users],
  ["Placements", "/placements", BriefcaseBusiness],
  ["Internships", "/internships", GraduationCap],
  ["Belt Tests", "/belt-tests", ChartNoAxesCombined],
];
export default function Layout() {
  const { user, logout } = useAuth();
  const staff = user?.staff || {};
  const admin =
    staff.isAdmin ||
    staff.role === "Campus Manager" ||
    staff.role === "Administrator";
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">K</div>
          <div>
            <b>KALVIUM</b>
            <small>CKB STAFF PORTAL</small>
          </div>
        </div>
        <div className="campus">
          CHITKARA UNIVERSITY <span>· BADDI</span>
        </div>
        <nav>
          {links.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          {admin && (
            <>
              <div className="nav-caption">ADMINISTRATION</div>
              <NavLink className="nav-link" to="/staff">
                <ShieldCheck size={18} />
                Staff Management
              </NavLink>
              <NavLink className="nav-link" to="/activity">
                <ScrollText size={18} />
                Activity Logs
              </NavLink>
            </>
          )}
        </nav>
        <div className="sidebar-bottom">
          <div className="private">
            <span />
            Private workspace
          </div>
          <div className="profile">
            <div className="avatar">
              {(staff.name || user?.displayName || "S")
                .slice(0, 1)
                .toUpperCase()}
            </div>
            <div className="profile-text">
              <b>{staff.name || user?.displayName}</b>
              <small>{staff.role || "Staff"}</small>
            </div>
            <button
              className="icon-button"
              title="Exit Portal / Logout"
              onClick={logout}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">INTERNAL WORKSPACE</span>
            <h1>Student & Placement Management</h1>
          </div>
          <div className="top-right">
            <span className="live-dot" /> Live workspace
          </div>
        </header>
        <div className="page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
