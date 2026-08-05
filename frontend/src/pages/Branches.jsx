import React, { useEffect, useState } from "react";
import PageHeader from "../components/UI/PageHeader";
import Badge from "../components/UI/Badge";
import Modal from "../components/UI/Modal";
import Alert from "../components/UI/Alert";
import * as branchApi from "../api/branch.api";

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ companyId: "", name: "", code: "", address: "" });
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const { data } = await branchApi.listBranches();
      setBranches(data.data);
    } catch {
      setError("Could not load branches.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await branchApi.createBranch(form);
      setModalOpen(false);
      setForm({ companyId: "", name: "", code: "", address: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || "Could not create branch.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(branch) {
    await branchApi.setBranchStatus(branch.id, branch.status !== "active");
    load();
  }

  return (
    <div>
      <PageHeader
        title="Branches"
        subtitle="Manage all company branch locations"
        action={<button className="btn-primary" onClick={() => setModalOpen(true)}>+ New Branch</button>}
      />

      {error && !modalOpen && <div className="mb-4"><Alert message={error} /></div>}

      <div className="card overflow-hidden">
        <table className="table-shell">
          <thead>
            <tr>
              <th>Name</th>
              <th>Code</th>
              <th>Address</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="py-6 text-center text-slate-400">Loading…</td></tr>}
            {!loading && branches.length === 0 && (
              <tr><td colSpan={5} className="py-6 text-center text-slate-400">No branches yet. Create the first one.</td></tr>
            )}
            {branches.map((b) => (
              <tr key={b.id}>
                <td className="font-medium text-ink">{b.name}</td>
                <td className="font-mono text-xs">{b.code}</td>
                <td className="text-slate-500">{b.address || "—"}</td>
                <td><Badge tone={b.status === "active" ? "green" : "slate"}>{b.status}</Badge></td>
                <td>
                  <button className="text-xs font-semibold text-navy-700 hover:underline" onClick={() => toggleStatus(b)}>
                    {b.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Branch">
        <form onSubmit={handleCreate} className="space-y-3">
          <Alert message={error} />
          <div>
            <label className="label">Company ID</label>
            <input required className="input" value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value })} placeholder="UUID of parent company" />
          </div>
          <div>
            <label className="label">Branch Name</label>
            <input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Branch Code</label>
            <input required className="input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. BR-002" />
          </div>
          <div>
            <label className="label">Address</label>
            <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? "Saving…" : "Create Branch"}</button>
        </form>
      </Modal>
    </div>
  );
}
