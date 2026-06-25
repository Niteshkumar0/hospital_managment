const express = require("express");
const router = express.Router();
const db = require("../config/db");

// get all patients (or search by name/phone)
router.get("/", async (req, res) => {
  try {
    const search = req.query.search;
    let rows;

    if (search) {
      [rows] = await db.query(
        "SELECT * FROM patients WHERE name LIKE ? OR phone LIKE ? ORDER BY created_at DESC",
        [`%${search}%`, `%${search}%`]
      );
    } else {
      [rows] = await db.query("SELECT * FROM patients ORDER BY created_at DESC");
    }

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// get single patient
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM patients WHERE patient_id = ?", [
      req.params.id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// get patient's full visit history
router.get("/:id/history", async (req, res) => {
  try {
    const [patientRows] = await db.query(
      "SELECT * FROM patients WHERE patient_id = ?",
      [req.params.id]
    );

    if (patientRows.length === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const [visits] = await db.query(
      `SELECT v.*, d.name AS doctor_name, d.specialization
       FROM opd_visits v
       JOIN doctors d ON v.doctor_id = d.doctor_id
       WHERE v.patient_id = ?
       ORDER BY v.visit_date DESC`,
      [req.params.id]
    );

    res.json({ patient: patientRows[0], visits });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// add new patient
router.post("/", async (req, res) => {
  try {
    const { name, age, gender, phone, address } = req.body;

    if (!name || !age || !gender || !phone || !address) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // check phone already exists
    const [existing] = await db.query("SELECT * FROM patients WHERE phone = ?", [
      phone,
    ]);
    if (existing.length > 0) {
      return res
        .status(400)
        .json({ message: "Patient with this phone number already exists" });
    }

    const [result] = await db.query(
      "INSERT INTO patients (name, age, gender, phone, address) VALUES (?, ?, ?, ?, ?)",
      [name, age, gender, phone, address]
    );

    const [newPatient] = await db.query(
      "SELECT * FROM patients WHERE patient_id = ?",
      [result.insertId]
    );

    res.status(201).json(newPatient[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update patient
router.put("/:id", async (req, res) => {
  try {
    const { name, age, gender, phone, address } = req.body;

    const [result] = await db.query(
      "UPDATE patients SET name = ?, age = ?, gender = ?, phone = ?, address = ? WHERE patient_id = ?",
      [name, age, gender, phone, address, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const [updated] = await db.query(
      "SELECT * FROM patients WHERE patient_id = ?",
      [req.params.id]
    );

    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// delete patient
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM patients WHERE patient_id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Patient not found" });
    }

    res.json({ message: "Patient deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
