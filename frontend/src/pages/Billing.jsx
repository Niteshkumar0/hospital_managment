import { useEffect, useState } from "react";
import { getBills, createBill, updateBill, getVisits } from "../api/endpoints";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const emptyForm = { visitId: "", consultationFee: "", medicineCharges: "" };

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [visits, setVisits] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchBills();
    getVisits().then((res) => setVisits(res.data));
  }, []);

  const fetchBills = async (status = "") => {
    try {
      setLoading(true);
      const res = await getBills(status);
      setBills(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bills");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (s) => {
    setStatusFilter(s);
    fetchBills(s);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const total =
    (Number(form.consultationFee) || 0) + (Number(form.medicineCharges) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await createBill({
        visitId: form.visitId,
        consultationFee: Number(form.consultationFee),
        medicineCharges: Number(form.medicineCharges) || 0,
      });
      setShowForm(false);
      setForm(emptyForm);
      fetchBills(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to generate bill");
    } finally {
      setSaving(false);
    }
  };

  const togglePayment = async (bill) => {
    try {
      await updateBill(bill.bill_id, {
        paymentStatus: bill.payment_status === "paid" ? "unpaid" : "paid",
      });
      fetchBills(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update bill");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Front Desk</span>
          <h1 className="page-title">Billing</h1>
          <p className="page-sub">{bills.length} bills in current view</p>
        </div>
        <button className="btn btn-clay" onClick={() => setShowForm(true)}>
          + Generate Bill
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <div className="filter-chips">
          <button
            className={"chip" + (statusFilter === "" ? " active" : "")}
            onClick={() => handleFilter("")}
          >
            All
          </button>
          <button
            className={"chip" + (statusFilter === "unpaid" ? " active" : "")}
            onClick={() => handleFilter("unpaid")}
          >
            Unpaid
          </button>
          <button
            className={"chip" + (statusFilter === "paid" ? " active" : "")}
            onClick={() => handleFilter("paid")}
          >
            Paid
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p className="loading-line">loading bills...</p>
        ) : bills.length === 0 ? (
          <div className="empty-state">
            <div className="empty-glyph">—</div>
            <p>No bills found.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Consultation</th>
                  <th>Medicines</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => (
                  <tr key={b.bill_id}>
                    <td>
                      <strong>{b.patient_name}</strong>
                      <div className="text-soft">Dr. {b.doctor_name}</div>
                    </td>
                    <td>Rs. {b.consultation_fee}</td>
                    <td>Rs. {b.medicine_charges}</td>
                    <td>
                      <strong>Rs. {b.total_amount}</strong>
                    </td>
                    <td>
                      <StatusBadge status={b.payment_status} />
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => togglePayment(b)}
                      >
                        Mark {b.payment_status === "paid" ? "Unpaid" : "Paid"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <Modal title="Generate Bill" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field field-full">
                <label>OPD Visit</label>
                <select
                  name="visitId"
                  value={form.visitId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select visit</option>
                  {visits.map((v) => (
                    <option key={v.visit_id} value={v.visit_id}>
                      {v.patient_name} — {new Date(v.visit_date).toLocaleDateString("en-GB")} (Dr. {v.doctor_name})
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Consultation Fee (Rs.)</label>
                <input
                  type="number"
                  name="consultationFee"
                  min="0"
                  value={form.consultationFee}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field">
                <label>Medicine Charges (Rs.)</label>
                <input
                  type="number"
                  name="medicineCharges"
                  min="0"
                  value={form.medicineCharges}
                  onChange={handleChange}
                />
              </div>
              <div className="field field-full">
                <label>Total Amount</label>
                <input value={`Rs. ${total}`} disabled />
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Generating..." : "Generate Bill"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
