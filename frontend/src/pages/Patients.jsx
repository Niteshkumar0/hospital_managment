import { useEffect, useState } from "react";
import {
  getPatients,
  createPatient,
  deletePatient,
  getPatientHistory,
} from "../api/endpoints";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const emptyForm = { name: "", age: "", gender: "Male", phone: "", address: "" };

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [historyPatient, setHistoryPatient] = useState(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => fetchPatients(search), 350);
    return () => clearTimeout(delay);
  }, [search]);

  const fetchPatients = async (q = "") => {
    try {
      setLoading(true);
      const res = await getPatients(q);
      setPatients(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load patients");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await createPatient({ ...form, age: Number(form.age) });
      setShowForm(false);
      setForm(emptyForm);
      fetchPatients(search);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add patient");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this patient record?")) return;
    try {
      await deletePatient(id);
      fetchPatients(search);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete patient");
    }
  };

  const openHistory = async (patient) => {
    try {
      const res = await getPatientHistory(patient.patient_id);
      setHistoryPatient(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load history");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Registry</span>
          <h1 className="page-title">Patients</h1>
          <p className="page-sub">{patients.length} patients on record</p>
        </div>
        <button className="btn btn-clay" onClick={() => setShowForm(true)}>
          + Add Patient
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <div className="search-input">
          <span className="text-mono">find</span>
          <input
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p className="loading-line">loading patients...</p>
        ) : patients.length === 0 ? (
          <div className="empty-state">
            <div className="empty-glyph">—</div>
            <p>No patients found. Add the first one to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Registered</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p.patient_id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{p.age}</td>
                    <td>{p.gender}</td>
                    <td className="text-mono">{p.phone}</td>
                    <td>{p.address}</td>
                    <td className="text-soft">
                      {new Date(p.created_at).toLocaleDateString("en-GB")}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => openHistory(p)}
                        >
                          History
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(p.patient_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <Modal title="Register New Patient" onClose={() => setShowForm(false)}>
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
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  min="0"
                  value={form.age}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field">
                <label>Gender</label>
                <select name="gender" value={form.gender} onChange={handleChange}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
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
              <div className="field field-full">
                <label>Address</label>
                <textarea
                  name="address"
                  value={form.address}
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
                {saving ? "Saving..." : "Register Patient"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {historyPatient && (
        <Modal
          title={`Visit History — ${historyPatient.patient.name}`}
          onClose={() => setHistoryPatient(null)}
        >
          {historyPatient.visits.length === 0 ? (
            <p className="text-soft">No OPD visits recorded for this patient yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {historyPatient.visits.map((v) => (
                <div
                  key={v.visit_id}
                  style={{
                    borderLeft: "3px solid var(--color-sage)",
                    paddingLeft: 14,
                  }}
                >
                  <div className="flex-between">
                    <strong>{new Date(v.visit_date).toLocaleDateString("en-GB")}</strong>
                    <StatusBadge status={v.status} />
                  </div>
                  <p className="text-soft" style={{ marginTop: 4 }}>
                    Dr. {v.doctor_name} ({v.specialization})
                  </p>
                  <p style={{ marginTop: 4 }}>Symptoms: {v.symptoms}</p>
                  {v.diagnosis && <p>Diagnosis: {v.diagnosis}</p>}
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
