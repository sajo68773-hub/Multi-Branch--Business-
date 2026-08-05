import React, { useEffect, useState } from "react";
import PageHeader from "../components/UI/PageHeader";
import * as reportApi from "../api/report.api";
import { useAuth } from "../context/AuthContext";

export default function Reports() {
  const { user, hasRole } = useAuth();
  const [summary, setSummary] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const branchId = hasRole("HQ_ADMIN") ? undefined : user.branchId;
    const [s, t] = await Promise.all([
      reportApi.salesSummary({ branchId, from: from || undefined, to: to || undefined }),
      reportApi.topProducts(branchId),
    ]);
    setSummary(s.data.data);
    setTopProducts(t.data.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const maxRevenue = summary ? Math.max(...summary.byBranch.map((b) => b.revenue), 1) : 1;

  return (
    <div>
      <PageHeader title="Reports" subtitle="Consolidated and branch-wise performance" />

      <div className="card mb-6 flex flex-wrap items-end gap-3 p-4">
        <div>
          <label className="label">From</label>
          <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="label">To</label>
          <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <button className="btn-secondary" onClick={load}>Apply Filter</button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading report…</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card p-5">
            <h2 className="mb-4 text-sm font-semibold text-ink">Revenue by Branch</h2>
            <div className="space-y-3">
              {summary.byBranch.length === 0 && <p className="text-sm text-slate-400">No sales in this range.</p>}
              {summary.byBranch.map((b) => (
                <div key={b.branch}>
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>{b.branch}</span>
                    <span>Rs {Number(b.revenue).toLocaleString()}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-navy-700" style={{ width: `${(b.revenue / maxRevenue) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="mb-4 text-sm font-semibold text-ink">Top Products by Units Sold</h2>
            {topProducts.length === 0 ? (
              <p className="text-sm text-slate-400">No sales data yet.</p>
            ) : (
              <table className="table-shell">
                <thead><tr><th>Product</th><th>Units Sold</th></tr></thead>
                <tbody>
                  {topProducts.map((p) => (
                    <tr key={p.product}><td className="font-medium text-ink">{p.product}</td><td>{p.unitsSold}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
