import React, { useEffect, useState } from "react";
import PageHeader from "../components/UI/PageHeader";
import Badge from "../components/UI/Badge";
import * as auditApi from "../api/audit.api";

const ACTION_TONE = { CREATE: "green", UPDATE: "blue", DELETE: "red", LOGIN: "slate", LOGIN_FAILED: "amber", APPROVE: "green", REJECT: "red" };

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auditApi.listAuditLogs({ page: 1, pageSize: 50 }).then(({ data }) => {
      setLogs(data.data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Immutable trail of sensitive actions across the system" />

      <div className="card overflow-hidden">
        <table className="table-shell">
          <thead>
            <tr><th>When</th><th>User</th><th>Entity</th><th>Action</th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={4} className="py-6 text-center text-slate-400">Loading…</td></tr>}
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="text-slate-500 text-xs">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="text-ink">{log.user?.fullName || "System"}</td>
                <td className="text-slate-500">{log.entity}</td>
                <td><Badge tone={ACTION_TONE[log.action] || "slate"}>{log.action}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
