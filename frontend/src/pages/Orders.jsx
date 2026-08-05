import React, { useEffect, useState } from "react";
import PageHeader from "../components/UI/PageHeader";
import Badge from "../components/UI/Badge";
import Modal from "../components/UI/Modal";
import Alert from "../components/UI/Alert";
import * as orderApi from "../api/order.api";
import * as inventoryApi from "../api/inventory.api";
import { useAuth } from "../context/AuthContext";

export default function Orders() {
  const { user, hasRole } = useAuth();
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [form, setForm] = useState({ branchId: user?.branchId || "", items: [{ productId: "", quantity: 1 }], taxRate: 0.05 });

  async function load() {
    setLoading(true);
    try {
      const branchId = hasRole("HQ_ADMIN") ? undefined : user.branchId;
      const [ord, prod] = await Promise.all([orderApi.listOrders(branchId), inventoryApi.listProducts()]);
      setOrders(ord.data.data);
      setProducts(prod.data.data);
    } catch {
      setError("Could not load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function updateItem(index, field, value) {
    setForm((f) => {
      const items = [...f.items];
      items[index] = { ...items[index], [field]: value };
      return { ...f, items };
    });
  }

  function addItemRow() {
    setForm((f) => ({ ...f, items: [...f.items, { productId: "", quantity: 1 }] }));
  }

  function removeItemRow(index) {
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== index) }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await orderApi.createOrder({
        ...form,
        taxRate: Number(form.taxRate),
        items: form.items.map((i) => ({ productId: i.productId, quantity: Number(i.quantity) })),
      });
      setModalOpen(false);
      setForm({ branchId: user?.branchId || "", items: [{ productId: "", quantity: 1 }], taxRate: 0.05 });
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || "Could not create order.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel(id) {
    if (!window.confirm("Cancel this order and restock its items?")) return;
    await orderApi.cancelOrder(id);
    load();
  }

  async function viewInvoice(id) {
    const { data } = await orderApi.getInvoice(id);
    setInvoice(data.data);
  }

  const statusTone = { draft: "slate", confirmed: "blue", completed: "green", cancelled: "red" };

  return (
    <div>
      <PageHeader
        title="Sales & Orders"
        subtitle="Point-of-sale order creation and invoicing"
        action={<button className="btn-primary" onClick={() => setModalOpen(true)}>+ New Order</button>}
      />

      {error && !modalOpen && <div className="mb-4"><Alert message={error} /></div>}

      <div className="card overflow-hidden">
        <table className="table-shell">
          <thead>
            <tr><th>Order</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="py-6 text-center text-slate-400">Loading…</td></tr>}
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="font-mono text-xs">{o.id.slice(0, 8)}…</td>
                <td className="text-slate-500">{o.items.length} item(s)</td>
                <td className="font-medium text-ink">Rs {Number(o.invoice?.totalAmount || 0).toLocaleString()}</td>
                <td><Badge tone={statusTone[o.status]}>{o.status}</Badge></td>
                <td>
                  <div className="flex gap-2">
                    <button className="text-xs font-semibold text-navy-700 hover:underline" onClick={() => viewInvoice(o.id)}>Invoice</button>
                    {o.status !== "cancelled" && hasRole("HQ_ADMIN", "BRANCH_MANAGER") && (
                      <button className="text-xs font-semibold text-rose-600 hover:underline" onClick={() => handleCancel(o.id)}>Cancel</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Sales Order">
        <form onSubmit={handleCreate} className="space-y-3">
          <Alert message={error} />
          <div>
            <label className="label">Branch ID</label>
            <input required className="input" value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} />
          </div>

          <div>
            <label className="label">Items</label>
            <div className="space-y-2">
              {form.items.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <select className="input" value={item.productId} onChange={(e) => updateItem(idx, "productId", e.target.value)} required>
                    <option value="">Select product…</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name} (Rs {Number(p.price).toLocaleString()})</option>)}
                  </select>
                  <input type="number" min={1} className="input w-24" value={item.quantity} onChange={(e) => updateItem(idx, "quantity", e.target.value)} />
                  {form.items.length > 1 && (
                    <button type="button" onClick={() => removeItemRow(idx)} className="text-rose-500 px-2">✕</button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={addItemRow} className="mt-2 text-xs font-semibold text-navy-700 hover:underline">+ Add another item</button>
          </div>

          <div>
            <label className="label">Tax Rate (e.g. 0.05 = 5%)</label>
            <input type="number" step="0.01" min={0} max={1} className="input" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: e.target.value })} />
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? "Placing order…" : "Create Order"}</button>
        </form>
      </Modal>

      <Modal open={!!invoice} onClose={() => setInvoice(null)} title="Invoice">
        {invoice && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-500">Branch: <span className="text-ink font-medium">{invoice.branch}</span></p>
            <table className="w-full text-left">
              <thead>
                <tr className="text-xs uppercase text-slate-400"><th className="py-1">Item</th><th>Qty</th><th>Unit</th><th>Total</th></tr>
              </thead>
              <tbody>
                {invoice.items.map((it, idx) => (
                  <tr key={idx} className="border-t border-slate-100">
                    <td className="py-1.5">{it.product}</td>
                    <td>{it.quantity}</td>
                    <td>Rs {Number(it.unitPrice).toLocaleString()}</td>
                    <td>Rs {Number(it.lineTotal).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="text-slate-500">Tax</span>
              <span>Rs {Number(invoice.taxAmount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between font-semibold text-ink">
              <span>Total</span>
              <span>Rs {Number(invoice.totalAmount).toLocaleString()}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
