import React, { useEffect, useState } from "react";
import PageHeader from "../components/UI/PageHeader";
import Badge from "../components/UI/Badge";
import Modal from "../components/UI/Modal";
import Alert from "../components/UI/Alert";
import * as userApi from "../api/user.api";
import { useAuth } from "../context/AuthContext";

const ROLE_OPTIONS = ["HQ_ADMIN", "BRANCH_MANAGER", "CASHIER", "HR_OFFICER"];

export default function Users() {
  const { hasRole, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", branchId: "", roleNames: [] });

  async function load() {
    setLoading(true);
    try {
      const branchId = hasRole("HQ_ADMIN") ? undefined : currentUser.branchId;
      const { data } = await userApi.listUsers(branchId);
      setUsers(data.data);
    } catch {
      setError("Could not load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function toggleRole(role) {
    setForm((f) => ({
      ...f,
      roleNames: f.roleNames.includes(role) ? f.roleNames.filter((r) => r !== role) : [...f.roleNames, role],
    }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await userApi.createUser({ ...form, branchId: form.branchId || null });
      setModalOpen(false);
      setForm({ fullName: "", email: "", password: "", branchId: "", roleNames: [] });
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || "Could not create user.");
    } finally {
      setSaving(false);
    }
  }

  async function handleResetPassword(id) {
    const newPassword = window.prompt("Enter a new temporary password (min 8 characters):");
    if (!newPassword) return;
    await userApi.resetUserPassword(id, newPassword);
    alert("Password reset.");
  }

  return (
    <div>
      <PageHeader
        title="Users & Roles"
        subtitle="Manage portal accounts and role-based access"
        action={hasRole("HQ_ADMIN") && <button className="btn-primary" onClick={() => setModalOpen(true)}>+ New User</button>}
      />

      {error && !modalOpen && <div className="mb-4"><Alert message={error} /></div>}

      <div className="card overflow-hidden">
        <table className="table-shell">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Roles</th>
              <th>Status</th>
              {hasRole("HQ_ADMIN") && <th></th>}
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="py-6 text-center text-slate-400">Loading…</td></tr>}
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-medium text-ink">{u.fullName}</td>
                <td className="text-slate-500">{u.email}</td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {u.roles.map((r) => <Badge key={r} tone="blue">{r}</Badge>)}
                  </div>
                </td>
                <td><Badge tone={u.status === "active" ? "green" : "red"}>{u.status}</Badge></td>
                {hasRole("HQ_ADMIN") && (
                  <td>
                    <button className="text-xs font-semibold text-navy-700 hover:underline" onClick={() => handleResetPassword(u.id)}>
                      Reset password
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create User">
        <form onSubmit={handleCreate} className="space-y-3">
          <Alert message={error} />
          <div>
            <label className="label">Full Name</label>
            <input required className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input required type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="label">Temporary Password</label>
            <input required type="password" minLength={8} className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div>
            <label className="label">Branch ID (leave blank for Head Office)</label>
            <input className="input" value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} />
          </div>
          <div>
            <label className="label">Roles</label>
            <div className="flex flex-wrap gap-2">
              {ROLE_OPTIONS.map((role) => (
                <button
                  type="button"
                  key={role}
                  onClick={() => toggleRole(role)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border ${
                    form.roleNames.includes(role) ? "bg-navy-900 text-white border-navy-900" : "border-slate-300 text-slate-600"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? "Saving…" : "Create User"}</button>
        </form>
      </Modal>
    </div>
  );
}
