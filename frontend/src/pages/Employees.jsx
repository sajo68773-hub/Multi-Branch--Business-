import React, { useEffect, useState } from "react";
import PageHeader from "../components/UI/PageHeader";
import Modal from "../components/UI/Modal";
import Alert from "../components/UI/Alert";
import Badge from "../components/UI/Badge";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Employees() {
  const { user, hasRole } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ branchId: user?.branchId || "", fullName: "", department: "", designation: "" });

  async function load() {
    setLoading(true);
    try {
      const branchId = hasRole("HQ_ADMIN") ? undefined : user.branchId;
      const { data } = await api.get("/employees", { params: { branchId } });
      setEmployees(data.data);
    } catch {
      setError("Could not load employees.");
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
      await api.post("/employees", form);
      setModalOpen(false);
      setForm({ branchId: user?.branchId || "", fullName: "", department: "", designation: "" });
      load();
    } catch (err) {
      setError(err.response?.data?.error?.message || "Could not create employee.");
    } finally {
      setSaving(false);
    }
  }

  async function checkIn(id) {
    try {
      await api.post(`/employees/${id}/check-in`);
      alert("Checked in.");
    } catch (err) {
      alert(err.response?.data?.error?.message || "Check-in failed.");
    }
  }

  async function checkOut(id) {
    try {
      await api.post(`/employees/${id}/check-out`);
      alert("Checked out.");
    } catch (err) {
      alert(err.response?.data?.error?.message || "Check-out failed.");
    }
  }

  return (
    <div>
      <PageHeader
        title="Employees"
        subtitle="HR records and daily attendance"
        action={
          hasRole("HQ_ADMIN", "HR_OFFICER") && (
            <button className="btn-primary" onClick={() => setModalOpen(true)}>+ New Employee</button>
          )
        }
      />

      {error && !modalOpen && <div className="mb-4"><Alert message={error} /></div>}

      <div className="card overflow-hidden">
        <table className="table-shell">
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Status</th>
              <th>Attendance</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={5} className="py-6 text-center text-slate-400">Loading…</td></tr>}
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td className="font-medium text-ink">{emp.fullName}</td>
                <td className="text-slate-500">{emp.department || "—"}</td>
                <td className="text-slate-500">{emp.designation || "—"}</td>
                <td><Badge tone={emp.status === "active" ? "green" : "slate"}>{emp.status}</Badge></td>
                <td>
                  <div className="flex gap-2">
                    <button className="text-xs font-semibold text-navy-700 hover:underline" onClick={() => checkIn(emp.id)}>Check in</button>
                    <button className="text-xs font-semibold text-slate-500 hover:underline" onClick={() => checkOut(emp.id)}>Check out</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Employee">
        <form onSubmit={handleCreate} className="space-y-3">
          <Alert message={error} />
          <div>
            <label className="label">Branch ID</label>
            <input required className="input" value={form.branchId} onChange={(e) => setForm({ ...form, branchId: e.target.value })} />
          </div>
          <div>
            <label className="label">Full Name</label>
            <input required className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="label">Department</label>
            <input className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
          </div>
          <div>
            <label className="label">Designation</label>
            <input className="input" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? "Saving…" : "Add Employee"}</button>
        </form>
      </Modal>
    </div>
  );
}
