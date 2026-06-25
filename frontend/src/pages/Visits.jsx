import { useEffect, useState } from "react";
import {
  getVisits,
  createVisit,
  updateVisit,
  getPatients,
  getDoctors,
} from "../api/endpoints";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

const emptyForm = { patientId: "", doctorId: "", symptoms: "" };

export default function Visits() {
  const [visits, setVisits] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [diagModal, setDiagModal] = useState(null);
  const [diagText, setDiagText] = useState("");

  useEffect(() => {
    fetchVisits();
    getPatients().then((res) => setPatients(res.data));
    getDoctors().then((res) => setDoctors(res.data));
  }, []);

  const fetchVisits = async (status = "") => {
    try {
      setLoading(true);
      const params = status ? `?status=${status}` : "";
      const res = await getVisits(params);
      setVisits(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load visits");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (s) => {
    setStatusFilter(s);
    fetchVisits(s);
  };

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await createVisit(form);
      setShowForm(false);
      setForm(emptyForm);
      fetchVisits(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create visit");
    } finally {
      setSaving(false);
    }
  };

  const markCompleted = async (visit) => {
    setDiagModal(visit);
    setDiagText(visit.diagnosis || "");
  };

  const saveDiagnosis = async (e) => {
    e.preventDefault();
    try {
      await updateVisit(diagModal.visit_id, {
        diagnosis: diagText,
        status: "completed",
      });
      setDiagModal(null);
      fetchVisits(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update visit");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Outpatient Department</span>
          <h1 className="page-title">OPD Visits</h1>
          <p className="page-sub">{visits.length} visits in current view</p>
        </div>
        <button className="btn btn-clay" onClick={() => setShowForm(true)}>
          + New Visit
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
            className={"chip" + (statusFilter === "pending" ? " active" : "")}
            onClick={() => handleFilter("pending")}
          >
            Pending
          </button>
          <button
            className={"chip" + (statusFilter === "completed" ? " active" : "")}
            onClick={() => handleFilter("completed")}
          >
            Completed
          </button>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p className="loading-line">loading visits...</p>
        ) : visits.length === 0 ? (
          <div className="empty-state">
            <div className="empty-glyph">—</div>
            <p>No OPD visits found. Create one to begin.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Symptoms</th>
                  <th>Diagnosis</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visits.map((v) => (
                  <tr key={v.visit_id}>
                    <td className="text-soft">
                      {new Date(v.visit_date).toLocaleDateString("en-GB")}
                    </td>
                    <td>
                      <strong>{v.patient_name}</strong>
                      <div className="text-mono">{v.patient_phone}</div>
                    </td>
                    <td>Dr. {v.doctor_name}</td>
                    <td>{v.symptoms}</td>
                    <td>{v.diagnosis || <span className="text-soft">—</span>}</td>
                    <td>
                      <StatusBadge status={v.status} />
                    </td>
                    <td>
                      {v.status === "pending" && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => markCompleted(v)}
                        >
                          Complete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <Modal title="Create OPD Visit" onClose={() => setShowForm(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field field-full">
                <label>Patient</label>
                <select
                  name="patientId"
                  value={form.patientId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.patient_id} value={p.patient_id}>
                      {p.name} — {p.phone}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field field-full">
                <label>Doctor</label>
                <select
                  name="doctorId"
                  value={form.doctorId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select doctor</option>
                  {doctors.map((d) => (
                    <option key={d.doctor_id} value={d.doctor_id}>
                      Dr. {d.name} — {d.specialization}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field field-full">
                <label>Symptoms</label>
                <textarea
                  name="symptoms"
                  value={form.symptoms}
                  onChange={handleChange}
                  placeholder="Describe the patient's symptoms..."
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
                {saving ? "Creating..." : "Create Visit"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {diagModal && (
        <Modal title="Complete Visit" onClose={() => setDiagModal(null)}>
          <p className="text-soft" style={{ marginBottom: 14 }}>
            {diagModal.patient_name} — seen by Dr. {diagModal.doctor_name}
          </p>
          <form onSubmit={saveDiagnosis}>
            <div className="field field-full">
              <label>Diagnosis</label>
              <textarea
                value={diagText}
                onChange={(e) => setDiagText(e.target.value)}
                placeholder="Enter diagnosis notes..."
                required
              />
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDiagModal(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Mark Completed
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
