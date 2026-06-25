const express = require("express");
const router = express.Router();
const db = require("../config/db");

// get all doctors (or filter by specialization)
router.get("/", async (req, res) => {
  try {
    const specialization = req.query.specialization;
    let rows;

    if (specialization) {
      [rows] = await db.query(
        "SELECT * FROM doctors WHERE specialization LIKE ? ORDER BY created_at DESC",
        [`%${specialization}%`]
      );
    } else {
      [rows] = await db.query("SELECT * FROM doctors ORDER BY created_at DESC");
    }

    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// get single doctor
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM doctors WHERE doctor_id = ?", [
      req.params.id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// add new doctor
router.post("/", async (req, res) => {
  try {
    const { name, specialization, phone, opdTiming } = req.body;

    if (!name || !specialization || !phone || !opdTiming) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const [result] = await db.query(
      "INSERT INTO doctors (name, specialization, phone, opd_timing) VALUES (?, ?, ?, ?)",
      [name, specialization, phone, opdTiming]
    );

    const [newDoctor] = await db.query("SELECT * FROM doctors WHERE doctor_id = ?", [
      result.insertId,
    ]);

    res.status(201).json(newDoctor[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update doctor
router.put("/:id", async (req, res) => {
  try {
    const { name, specialization, phone, opdTiming } = req.body;

    const [result] = await db.query(
      "UPDATE doctors SET name = ?, specialization = ?, phone = ?, opd_timing = ? WHERE doctor_id = ?",
      [name, specialization, phone, opdTiming, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const [updated] = await db.query("SELECT * FROM doctors WHERE doctor_id = ?", [
      req.params.id,
    ]);

    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// delete doctor
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM doctors WHERE doctor_id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ message: "Doctor deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
