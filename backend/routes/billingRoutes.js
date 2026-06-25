const express = require("express");
const router = express.Router();
const db = require("../config/db");

const billSelectQuery = `
  SELECT b.*, p.name AS patient_name, d.name AS doctor_name
  FROM billing b
  JOIN opd_visits v ON b.visit_id = v.visit_id
  JOIN patients p ON v.patient_id = p.patient_id
  JOIN doctors d ON v.doctor_id = d.doctor_id
`;

// get all bills (filter by payment status)
router.get("/", async (req, res) => {
  try {
    const paymentStatus = req.query.paymentStatus;
    let query = billSelectQuery;
    let params = [];

    if (paymentStatus) {
      query += " WHERE b.payment_status = ?";
      params.push(paymentStatus);
    }

    query += " ORDER BY b.created_at DESC";

    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// get bill for a specific visit
router.get("/visit/:visitId", async (req, res) => {
  try {
    const [rows] = await db.query(billSelectQuery + " WHERE b.visit_id = ?", [
      req.params.visitId,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "No bill found for this visit" });
    }

    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// generate bill for a visit
router.post("/", async (req, res) => {
  try {
    const { visitId, consultationFee, medicineCharges } = req.body;

    if (!visitId || consultationFee === undefined) {
      return res
        .status(400)
        .json({ message: "visitId and consultationFee are required" });
    }

    const [visit] = await db.query("SELECT * FROM opd_visits WHERE visit_id = ?", [
      visitId,
    ]);
    if (visit.length === 0) {
      return res.status(404).json({ message: "Visit not found" });
    }

    const [existing] = await db.query("SELECT * FROM billing WHERE visit_id = ?", [
      visitId,
    ]);
    if (existing.length > 0) {
      return res.status(400).json({
        message: "Bill already exists for this visit. Use update instead.",
      });
    }

    const medCharges = medicineCharges || 0;
    const total = Number(consultationFee) + Number(medCharges);

    const [result] = await db.query(
      "INSERT INTO billing (visit_id, consultation_fee, medicine_charges, total_amount) VALUES (?, ?, ?, ?)",
      [visitId, consultationFee, medCharges, total]
    );

    const [newBill] = await db.query(billSelectQuery + " WHERE b.bill_id = ?", [
      result.insertId,
    ]);

    res.status(201).json(newBill[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update bill (e.g. mark as paid, or change fees)
router.put("/:id", async (req, res) => {
  try {
    const [existingRows] = await db.query(
      "SELECT * FROM billing WHERE bill_id = ?",
      [req.params.id]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }

    const existing = existingRows[0];
    const consultationFee = req.body.consultationFee ?? existing.consultation_fee;
    const medicineCharges = req.body.medicineCharges ?? existing.medicine_charges;
    const paymentStatus = req.body.paymentStatus ?? existing.payment_status;
    const total = Number(consultationFee) + Number(medicineCharges);

    await db.query(
      "UPDATE billing SET consultation_fee = ?, medicine_charges = ?, total_amount = ?, payment_status = ? WHERE bill_id = ?",
      [consultationFee, medicineCharges, total, paymentStatus, req.params.id]
    );

    const [updated] = await db.query(billSelectQuery + " WHERE b.bill_id = ?", [
      req.params.id,
    ]);

    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// delete bill
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM billing WHERE bill_id = ?", [
      req.params.id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Bill not found" });
    }

    res.json({ message: "Bill deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
