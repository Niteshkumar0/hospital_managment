const express = require("express");
const router = express.Router();
const db = require("../config/db");

// get all prescriptions with their medicines + visit/patient/doctor info
router.get("/", async (req, res) => {
  try {
    const [prescriptions] = await db.query(`
      SELECT pr.prescription_id, pr.visit_id, pr.created_at,
             p.name AS patient_name, d.name AS doctor_name
      FROM prescriptions pr
      JOIN opd_visits v ON pr.visit_id = v.visit_id
      JOIN patients p ON v.patient_id = p.patient_id
      JOIN doctors d ON v.doctor_id = d.doctor_id
      ORDER BY pr.created_at DESC
    `);

    // for each prescription, fetch its medicines
    for (const pres of prescriptions) {
      const [meds] = await db.query(
        "SELECT name, dosage, duration FROM medicines WHERE prescription_id = ?",
        [pres.prescription_id]
      );
      pres.medicines = meds;
    }

    res.json(prescriptions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// get prescription for a specific visit
router.get("/visit/:visitId", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT pr.prescription_id, pr.visit_id, pr.created_at,
              p.name AS patient_name, d.name AS doctor_name
       FROM prescriptions pr
       JOIN opd_visits v ON pr.visit_id = v.visit_id
       JOIN patients p ON v.patient_id = p.patient_id
       JOIN doctors d ON v.doctor_id = d.doctor_id
       WHERE pr.visit_id = ?`,
      [req.params.visitId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "No prescription found for this visit" });
    }

    const prescription = rows[0];
    const [meds] = await db.query(
      "SELECT name, dosage, duration FROM medicines WHERE prescription_id = ?",
      [prescription.prescription_id]
    );
    prescription.medicines = meds;

    res.json(prescription);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// create prescription with medicines
router.post("/", async (req, res) => {
  try {
    const { visitId, medicines } = req.body;

    if (!visitId || !medicines || medicines.length === 0) {
      return res
        .status(400)
        .json({ message: "visitId and at least one medicine are required" });
    }

    const [visit] = await db.query("SELECT * FROM opd_visits WHERE visit_id = ?", [
      visitId,
    ]);
    if (visit.length === 0) {
      return res.status(404).json({ message: "Visit not found" });
    }

    const [existing] = await db.query(
      "SELECT * FROM prescriptions WHERE visit_id = ?",
      [visitId]
    );
    if (existing.length > 0) {
      return res.status(400).json({
        message: "Prescription already exists for this visit. Use update instead.",
      });
    }

    const [result] = await db.query(
      "INSERT INTO prescriptions (visit_id) VALUES (?)",
      [visitId]
    );
    const prescriptionId = result.insertId;

    // insert each medicine row
    for (const med of medicines) {
      await db.query(
        "INSERT INTO medicines (prescription_id, name, dosage, duration) VALUES (?, ?, ?, ?)",
        [prescriptionId, med.name, med.dosage, med.duration]
      );
    }

    const [savedMeds] = await db.query(
      "SELECT name, dosage, duration FROM medicines WHERE prescription_id = ?",
      [prescriptionId]
    );

    res.status(201).json({
      prescription_id: prescriptionId,
      visit_id: visitId,
      medicines: savedMeds,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// update prescription medicines (replace all medicines for simplicity)
router.put("/:id", async (req, res) => {
  try {
    const { medicines } = req.body;

    const [existing] = await db.query(
      "SELECT * FROM prescriptions WHERE prescription_id = ?",
      [req.params.id]
    );
    if (existing.length === 0) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (medicines && medicines.length > 0) {
      // delete old medicines and add the new list
      await db.query("DELETE FROM medicines WHERE prescription_id = ?", [
        req.params.id,
      ]);

      for (const med of medicines) {
        await db.query(
          "INSERT INTO medicines (prescription_id, name, dosage, duration) VALUES (?, ?, ?, ?)",
          [req.params.id, med.name, med.dosage, med.duration]
        );
      }
    }

    const [updatedMeds] = await db.query(
      "SELECT name, dosage, duration FROM medicines WHERE prescription_id = ?",
      [req.params.id]
    );

    res.json({ prescription_id: req.params.id, medicines: updatedMeds });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// delete prescription (medicines auto-delete via ON DELETE CASCADE)
router.delete("/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM prescriptions WHERE prescription_id = ?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    res.json({ message: "Prescription deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
