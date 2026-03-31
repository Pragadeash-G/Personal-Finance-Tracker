import React from "react";
import { NavLink } from "react-router-dom";

const linkClass = ({ isActive }) =>
  `flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
    isActive
      ? "bg-white/20 text-white shadow-inner"
      : "text-indigo-100 hover:bg-white/10 hover:text-white"
  }`;

const NAV_LINKS = [
  { to: "/",        label: "Dashboard",       icon: "🏠" },
  { to: "/add",     label: "Add Transaction", icon: "➕" },
  { to: "/reports", label: "Reports",         icon: "📊" },
];

export default function Navbar({ dark, setDark }) {
  return (
    <nav className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-900 dark:to-violet-900 shadow-xl">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <span className="text-2xl">💰</span>
          <div>
            <span className="text-white text-lg font-extrabold tracking-tight leading-none">
              Finance Tracker
            </span>
            <p className="text-indigo-200 text-[10px] leading-none">Personal Budget Manager</p>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center gap-1">
          {NAV_LINKS.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <span>{icon}</span>
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}

          {/* Dark mode toggle */}
          <button
            onClick={() => setDark(!dark)}
            className="ml-2 w-9 h-9 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200"
            title="Toggle dark mode"
          >
            {dark ? "☀️" : "🌙"}
          </button>
        </div>
      </div>
    </nav>
  );
}
