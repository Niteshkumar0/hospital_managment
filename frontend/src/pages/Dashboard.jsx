import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardSummary } from "../api/endpoints";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const res = await getDashboardSummary();
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="page-eyebrow">Front Desk</span>
          <h1 className="page-title">Today's Overview</h1>
          <p className="page-sub">{today}</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="loading-line">loading summary...</p>}

      {data && (
        <>
          <div className="stat-grid">
            <div className="stat-tile">
              <div className="stat-label">Total Patients</div>
              <div className="stat-value">{data.totalPatients}</div>
              <div className="stat-foot">registered in system</div>
            </div>
            <div className="stat-tile accent-clay">
              <div className="stat-label">Total Doctors</div>
              <div className="stat-value">{data.totalDoctors}</div>
              <div className="stat-foot">across all specializations</div>
            </div>
            <div className="stat-tile accent-gold">
              <div className="stat-label">Today's Visits</div>
              <div className="stat-value">{data.todaysVisitsCount}</div>
              <div className="stat-foot">
                {data.pendingToday} pending · {data.completedToday} completed
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex-between" style={{ marginBottom: 16 }}>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>
                Today's OPD Queue
              </h3>
              <Link to="/visits" className="btn btn-ghost btn-sm">
                View all visits
              </Link>
            </div>

            {data.todaysVisits.length === 0 ? (
              <div className="empty-state">
                <div className="empty-glyph">—</div>
                <p>No OPD visits recorded yet today.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Symptoms</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.todaysVisits.map((v) => (
                      <tr key={v.visit_id}>
                        <td>{v.patient_name}</td>
                        <td>{v.doctor_name}</td>
                        <td>{v.symptoms}</td>
                        <td>
                          <StatusBadge status={v.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
