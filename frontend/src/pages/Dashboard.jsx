import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/UI/PageHeader";
import * as reportApi from "../api/report.api";

function StatCard({ label, value, hint }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const [summary, setSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hasRole("HQ_ADMIN", "BRANCH_MANAGER")) return;
    const branchId = hasRole("HQ_ADMIN") ? undefined : user.branchId;

    Promise.all([reportApi.salesSummary({ branchId }), reportApi.lowStockReport(branchId)])
      .then(([s, l]) => {
        setSummary(s.data.data);
        setLowStock(l.data.data);
      })
      .catch(() => setError("Could not load dashboard metrics."));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.fullName?.split(" ")[0]}`}
        subtitle={hasRole("HQ_ADMIN") ? "Company-wide overview" : "Your branch overview"}
      />

      {error && <p className="mb-4 text-sm text-rose-600">{error}</p>}

      {summary && (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Total Revenue" value={`Rs ${Number(summary.totalRevenue).toLocaleString()}`} />
          <StatCard label="Confirmed Orders" value={summary.totalOrders} />
          <StatCard label="Branches Reporting" value={summary.byBranch.length} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {summary && (
          <div className="card p-5">
            <h2 className="mb-3 text-sm font-semibold text-ink">Revenue by Branch</h2>
            <div className="space-y-2">
              {summary.byBranch.length === 0 && <p className="text-sm text-slate-400">No sales recorded yet.</p>}
              {summary.byBranch.map((b) => (
                <div key={b.branch} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{b.branch}</span>
                  <span className="font-medium text-ink">Rs {Number(b.revenue).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink">Low Stock Alerts</h2>
          {lowStock.length === 0 ? (
            <p className="text-sm text-slate-400">All stock levels are healthy.</p>
          ) : (
            <ul className="space-y-2">
              {lowStock.map((i) => (
                <li key={i.id} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{i.product.name} — {i.branch.name}</span>
                  <span className="font-medium text-amber-600">{i.quantity} left</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {!hasRole("HQ_ADMIN", "BRANCH_MANAGER") && (
        <div className="card p-5 text-sm text-slate-500">
          Use the sidebar to record attendance, create sales orders, or check inventory for your branch.
        </div>
      )}
    </div>
  );
}
