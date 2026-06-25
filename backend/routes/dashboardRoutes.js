const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/summary", async (req, res) => {
  try {
    const [[{ totalPatients }]] = await db.query(
      "SELECT COUNT(*) AS totalPatients FROM patients"
    );
    const [[{ totalDoctors }]] = await db.query(
      "SELECT COUNT(*) AS totalDoctors FROM doctors"
    );

    const [todaysVisits] = await db.query(`
      SELECT v.*, p.name AS patient_name, p.phone AS patient_phone,
             d.name AS doctor_name, d.specialization AS doctor_specialization
      FROM opd_visits v
      JOIN patients p ON v.patient_id = p.patient_id
      JOIN doctors d ON v.doctor_id = d.doctor_id
      WHERE DATE(v.visit_date) = CURDATE()
    `);

    const pendingToday = todaysVisits.filter((v) => v.status === "pending").length;
    const completedToday = todaysVisits.filter(
      (v) => v.status === "completed"
    ).length;

    res.json({
      totalPatients,
      totalDoctors,
      todaysVisitsCount: todaysVisits.length,
      pendingToday,
      completedToday,
      todaysVisits,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
