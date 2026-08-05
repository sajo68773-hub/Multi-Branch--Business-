import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  { to: "/dashboard", label: "Dashboard", roles: null },
  { to: "/branches", label: "Branches", roles: ["HQ_ADMIN"] },
  { to: "/users", label: "Users & Roles", roles: ["HQ_ADMIN", "BRANCH_MANAGER"] },
  { to: "/employees", label: "Employees", roles: ["HQ_ADMIN", "BRANCH_MANAGER", "HR_OFFICER"] },
  { to: "/inventory", label: "Inventory", roles: ["HQ_ADMIN", "BRANCH_MANAGER", "CASHIER"] },
  { to: "/orders", label: "Sales & Orders", roles: ["HQ_ADMIN", "BRANCH_MANAGER", "CASHIER"] },
  { to: "/reports", label: "Reports", roles: ["HQ_ADMIN", "BRANCH_MANAGER"] },
  { to: "/audit-logs", label: "Audit Logs", roles: ["HQ_ADMIN"] },
];

export default function Sidebar() {
  const { hasRole } = useAuth();
  const items = NAV.filter((item) => !item.roles || hasRole(...item.roles));

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col bg-navy-950 text-slate-200">
      <div className="px-5 py-6 border-b border-white/10">
        <p className="text-sm font-semibold text-white leading-tight">Corporate Portal</p>
        <p className="text-xs text-slate-400 mt-0.5">Multi-Branch Business</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive ? "bg-navy-700 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-5 py-4 text-xs text-slate-500 border-t border-white/10">v1.0 · Enterprise Capstone</div>
    </aside>
  );
}
