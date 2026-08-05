import React from "react";
import { useAuth } from "../../context/AuthContext";

export default function Topbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3">
      <div>
        <p className="text-sm font-semibold text-ink">{user?.fullName}</p>
        <p className="text-xs text-slate-500">{user?.roles?.join(", ")}</p>
      </div>
      <button onClick={logout} className="btn-secondary text-xs">
        Sign out
      </button>
    </header>
  );
}
