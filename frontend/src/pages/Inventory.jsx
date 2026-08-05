import React, { useEffect, useState } from "react";
import PageHeader from "../components/UI/PageHeader";
import Badge from "../components/UI/Badge";
import Modal from "../components/UI/Modal";
import Alert from "../components/UI/Alert";
import * as inventoryApi from "../api/inventory.api";
import { useAuth } from "../context/AuthContext";

export default function Inventory() {
  const { user, hasRole } = useAuth();
  const [tab, setTab] = useState("stock");
  const [inventory, setInventory] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fromBranchId: user?.branchId || "", toBranchId: "", productId: "", quantity: 1 });

  async function load() {
    setLoading(true);
    try {
      const branchId = hasRole("HQ_ADMIN") ? undefined : user.branchId;
      const [inv, trf] = await Promise.all([inventoryApi.listInventory(branchId), inventoryApi.listTransfers(branchId)]);
      setInventory(inv.data.data);
      setTransfers(trf.data.data);
    } catch {
      setError("Could not load inventory.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleRequestTransfer(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await inventoryApi.requestTransfer({ ...form, quantity: Number(form.quantity) });
      setTransferModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || "Could not create transfer request.");
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove(id) {
    try {
      await inventoryApi.approveTransfer(id);
      load();
    } catch (err) {
      alert(err.response?.data?.error?.message || "Could not approve transfer.");
    }
  }

  async function handleReject(id) {
    await inventoryApi.rejectTransfer(id);
    load();
  }

  const statusTone = { pending: "amber", approved: "blue", completed: "green", rejected: "red" };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Stock levels and inter-branch transfers"
        action={
          hasRole("HQ_ADMIN", "BRANCH_MANAGER") && (
            <button className="btn-primary" onClick={() => setTransferModalOpen(true)}>+ Request Transfer</button>
          )
        }
      />

      {error && <div className="mb-4"><Alert message={error} /></div>}

      <div className="mb-4 flex gap-2">
        <button onClick={() => setTab("stock")} className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === "stock" ? "bg-navy-900 text-white" : "text-slate-600"}`}>Stock Levels</button>
        <button onClick={() => setTab("transfers")} className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === "transfers" ? "bg-navy-900 text-white" : "text-slate-600"}`}>Transfer Requests</button>
      </div>

      {tab === "stock" && (
        <div className="card overflow-hidden">
          <table className="table-shell">
            <thead>
              <tr><th>Product</th><th>Branch</th><th>Quantity</th><th>Status</th></tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={4} className="py-6 text-center text-slate-400">Loading…</td></tr>}
              {inventory.map((i) => (
                <tr key={i.id}>
                  <td className="font-medium text-ink">{i.product.name}</td>
                  <td className="text-slate-500">{i.branch.name}</td>
                  <td>{i.quantity}</td>
                  <td>{i.lowStock ? <Badge tone="amber">Low stock</Badge> : <Badge tone="green">Healthy</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "transfers" && (
        <div className="card overflow-hidden">
          <table className="table-shell">
            <thead>
              <tr><th>Product</th><th>From → To</th><th>Qty</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {transfers.map((t) => (
                <tr key={t.id}>
                  <td className="font-mono text-xs">{t.productId.slice(0, 8)}…</td>
                  <td className="text-slate-500 text-xs">{t.fromBranchId.slice(0, 6)} → {t.toBranchId.slice(0, 6)}</td>
                  <td>{t.quantity}</td>
                  <td><Badge tone={statusTone[t.status]}>{t.status}</Badge></td>
                  <td>
                    {t.status === "pending" && hasRole("HQ_ADMIN", "BRANCH_MANAGER") && (
                      <div className="flex gap-2">
                        <button className="text-xs font-semibold text-emerald-700 hover:underline" onClick={() => handleApprove(t.id)}>Approve</button>
                        <button className="text-xs font-semibold text-rose-600 hover:underline" onClick={() => handleReject(t.id)}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={transferModalOpen} onClose={() => setTransferModalOpen(false)} title="Request Stock Transfer">
        <form onSubmit={handleRequestTransfer} className="space-y-3">
          <Alert message={error} />
          <div>
            <label className="label">From Branch ID</label>
            <input required className="input" value={form.fromBranchId} onChange={(e) => setForm({ ...form, fromBranchId: e.target.value })} />
          </div>
          <div>
            <label className="label">To Branch ID</label>
            <input required className="input" value={form.toBranchId} onChange={(e) => setForm({ ...form, toBranchId: e.target.value })} />
          </div>
          <div>
            <label className="label">Product ID</label>
            <input required className="input" value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} />
          </div>
          <div>
            <label className="label">Quantity</label>
            <input required type="number" min={1} className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? "Submitting…" : "Submit Request"}</button>
        </form>
      </Modal>
    </div>
  );
}
