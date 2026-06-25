import { useEffect, useState } from "react";
import {
  getPrescriptions,
  createPrescription,
  getVisits,
} from "../api/endpoints";
import Modal from "../components/Modal";

const emptyMed = { name: "", dosage: "", duration: "" };

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [visitId, setVisitId] = useState("");
  const [medicines, setMedicines] = useState([{ ...emptyMed }]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
    getVisits().then((res) => setVisits(res.data));
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await getPrescriptions();
      setPrescriptions(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load prescriptions");
    } finally {
      setLoading(false);
    }
  };

  const handleMedChange = (idx, field, value) => {
    const updated = [...medicines];
    updated[idx][field] = value;
    setMedicines(updated);
  };

  const addMedRow = () => setMedicines([...medicines, { ...emptyMed }]);
  const removeMedRow = (idx) =>
    setMedicines(medicines.filter((_, i) => i !== idx));

  const resetForm = () => {
    setVisitId("");
    setMedicines([{ ...emptyMed }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await createPrescription({ visitId, medicines });
      setShowForm(false);
      resetForm();
      fetchPrescriptions();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save prescription");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Pharmacy</span>
          <h1 className="page-title">Prescriptions</h1>
          <p className="page-sub">
            {prescriptions.length} prescriptions issued
          </p>
        </div>
        <button className="btn btn-clay" onClick={() => setShowForm(true)}>
          + Add Prescription
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="loading-line">loading prescriptions...</p>
      ) : prescriptions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-glyph">—</div>
            <p>No prescriptions recorded yet.</p>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {prescriptions.map((p) => (
            <div className="card" key={p.prescription_id}>
              <div className="flex-between">
                <div>
                  <strong>{p.patient_name || "Unknown patient"}</strong>
                  <span className="text-soft" style={{ marginLeft: 8 }}>
                    seen by Dr. {p.doctor_name}
                  </span>
                </div>
                <span className="text-soft text-mono">
                  {new Date(p.created_at).toLocaleDateString("en-GB")}
                </span>
              </div>
              <div className="table-wrap mt-16">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Medicine</th>
                      <th>Dosage</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {p.medicines.map((m, i) => (
                      <tr key={i}>
                        <td>{m.name}</td>
                        <td>{m.dosage}</td>
                        <td>{m.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <Modal
          title="Add Prescription"
          onClose={() => {
            setShowForm(false);
            resetForm();
          }}
        >
          <form onSubmit={handleSubmit}>
            <div className="field field-full">
              <label>OPD Visit</label>
              <select
                value={visitId}
                onChange={(e) => setVisitId(e.target.value)}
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

            <div className="mt-16">
              <label
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "var(--color-ink-soft)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                Medicines
              </label>
              <div className="mt-16">
                {medicines.map((m, idx) => (
                  <div className="medicine-row" key={idx}>
                    <div className="field">
                      <input
                        placeholder="Medicine name"
                        value={m.name}
                        onChange={(e) =>
                          handleMedChange(idx, "name", e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="field">
                      <input
                        placeholder="Dosage (e.g. 1-0-1)"
                        value={m.dosage}
                        onChange={(e) =>
                          handleMedChange(idx, "dosage", e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="field">
                      <input
                        placeholder="Duration (e.g. 5 days)"
                        value={m.duration}
                        onChange={(e) =>
                          handleMedChange(idx, "duration", e.target.value)
                        }
                        required
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeMedRow(idx)}
                      disabled={medicines.length === 1}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={addMedRow}
                >
                  + Add another medicine
                </button>
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Prescription"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
