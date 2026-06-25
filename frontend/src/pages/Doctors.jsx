import { useEffect, useState } from "react";
import { getDoctors, createDoctor, deleteDoctor } from "../api/endpoints";
import Modal from "../components/Modal";

const emptyForm = { name: "", specialization: "", phone: "", opdTiming: "" };

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async (spec = "") => {
    try {
      setLoading(true);
      const res = await getDoctors(spec);
      setDoctors(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load doctors");
    } finally {
      setLoading(false);
    }
  };

  const specializations = [...new Set(doctors.map((d) => d.specialization))];

  const handleFilter = (spec) => {
    setFilter(spec);
    fetchDoctors(spec);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await createDoctor(form);
      setShowForm(false);
      setForm(emptyForm);
      fetchDoctors(filter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add doctor");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Remove this doctor record?")) return;
    try {
      await deleteDoctor(id);
      fetchDoctors(filter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete doctor");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Staff</span>
          <h1 className="page-title">Doctors</h1>
          <p className="page-sub">{doctors.length} doctors on the OPD roster</p>
        </div>
        <button className="btn btn-clay" onClick={() => setShowForm(true)}>
          + Add Doctor
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {specializations.length > 0 && (
        <div className="toolbar">
          <div className="filter-chips">
            <button
              className={"chip" + (filter === "" ? " active" : "")}
              onClick={() => handleFilter("")}
            >
              All
            </button>
            {specializations.map((s) => (
              <button
                key={s}
                className={"chip" + (filter === s ? " active" : "")}
                onClick={() => handleFilter(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        {loading ? (
          <p className="loading-line">loading doctors...</p>
        ) : doctors.length === 0 ? (
          <div className="empty-state">
            <div className="empty-glyph">—</div>
            <p>No doctors found. Add the first one to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Specialization</th>
                  <th>Phone</th>
                  <th>OPD Timing</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d.doctor_id}>
                    <td>
                      <strong>Dr. {d.name}</strong>
                    </td>
                    <td>{d.specialization}</td>
                    <td className="text-mono">{d.phone}</td>
                    <td>{d.opd_timing}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(d.doctor_id)}
                      >
                        Delete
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
        <Modal title="Add New Doctor" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label>Full Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field">
                <label>Specialization</label>
                <input
                  name="specialization"
                  placeholder="e.g. Cardiology"
                  value={form.specialization}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field">
                <label>Phone</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field">
                <label>OPD Timing</label>
                <input
                  name="opdTiming"
                  placeholder="e.g. 9am - 1pm"
                  value={form.opdTiming}
                  onChange={handleChange}
                  required
                />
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
                {saving ? "Saving..." : "Add Doctor"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
