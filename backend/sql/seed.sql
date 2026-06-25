-- Sample data to test the system
-- Run this AFTER schema.sql

USE opd_management;

INSERT INTO doctors (name, specialization, phone, opd_timing) VALUES
('Imran Shah', 'General Physician', '03001234567', '9am - 1pm'),
('Ayesha Khan', 'Cardiology', '03007654321', '2pm - 5pm'),
('Bilal Ahmed', 'Pediatrics', '03009998888', '10am - 2pm');

INSERT INTO patients (name, age, gender, phone, address) VALUES
('Hamza Tariq', 28, 'Male', '03111234567', 'Gulshan-e-Iqbal, Karachi'),
('Sana Malik', 34, 'Female', '03221234567', 'Model Town, Lahore'),
('Ali Raza', 5, 'Male', '03331234567', 'F-10, Islamabad');

INSERT INTO opd_visits (patient_id, doctor_id, symptoms, diagnosis, status) VALUES
(1, 1, 'Fever and headache', 'Viral infection', 'completed'),
(2, 2, 'Chest pain', NULL, 'pending'),
(3, 3, 'Cough and cold', 'Common cold', 'completed');

INSERT INTO prescriptions (visit_id) VALUES
(1),
(3);

INSERT INTO medicines (prescription_id, name, dosage, duration) VALUES
(1, 'Panadol', '1-0-1', '3 days'),
(1, 'Vitamin C', '1-0-0', '5 days'),
(2, 'Calpol Syrup', '5ml twice a day', '4 days');

INSERT INTO billing (visit_id, consultation_fee, medicine_charges, total_amount, payment_status) VALUES
(1, 500, 200, 700, 'paid'),
(3, 800, 350, 1150, 'unpaid');
