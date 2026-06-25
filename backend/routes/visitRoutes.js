const express = require("express");
const router = express.Router();
const db = require("../config/db");

// this query is reused a lot so just keeping it here
const visitSelectQuery = `
  SELECT v.*, 
         p.name AS patient_name, p.phone AS patient_phone,
         d.name AS doctor_name, d.specialization AS doctor_specialization
  FROM opd_visits v
  JOIN patients p ON v.patient_id = p.patient_id
  JOIN doctors d ON v.doctor_id = d.doctor_id
`;

// get all visits (filter by status or date)
router.get("/", async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = visitSelectQuery;
    let conditions = [];
    let params = [];

    if (status) {
      conditions.push("v.status = ?");
      params.push(status);
    }

    if (date) {
      conditions.push("DATE(v.visit_date) = ?");
      params.push(date);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    query += " ORDER BY v.visit_date DESC";

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// get single visit
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query(visitSelectQuery + " WHERE v.visit_id = ?", [
      req.params.id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Visit not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// create new visit
router.post("/", async (req, res) => {
  try {
    const { patientId, doctorId, symptoms } = req.body;

    if (!patientId || !doctorId || !symptoms) {
      return res
        .status(400)
        .json({ message: "patientId, doctorId and symptoms are required" });
    }

    // make sure patient and doctor actually exist
    const [patient] = await db.query("SELECT * FROM patients WHERE patient_id = ?", [
      patientId,
    ]);
    if (patient.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const [doctor] = await db.query("SELECT * FROM doctors WHERE doctor_id = ?", [
      doctorId,
    ]);
    if (doctor.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const [result] = await db.query(
      "INSERT INTO opd_visits (patient_id, doctor_id, symptoms) VALUES (?, ?, ?)",
      [patientId, doctorId, symptoms]
    );

    const [newVisit] = await db.query(visitSelectQuery + " WHERE v.visit_id = ?", [
      result.insertId,
    ]);

    res.status(201).json(newVisit[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update visit (mainly used to set diagnosis + mark completed)
router.put("/:id", async (req, res) => {
  try {
    const { diagnosis, status, symptoms } = req.body;

    const [result] = await db.query(
      "UPDATE opd_visits SET diagnosis = COALESCE(?, diagnosis), status = COALESCE(?, status), symptoms = COALESCE(?, symptoms) WHERE visit_id = ?",
      [diagnosis, status, symptoms, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Visit not found" });
    }

    const [updated] = await db.query(visitSelectQuery + " WHERE v.visit_id = ?", [
      req.params.id,
    ]);

    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// delete visit
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM opd_visits WHERE visit_id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Visit not found" });
    }

    res.json({ message: "Visit deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
