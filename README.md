# 🏥 OPD Management System (React + Express + MySQL)

A Hospital Outpatient Department (OPD) Management System. Manages patient registration, doctor records, OPD visits, prescriptions, and billing.

**Stack:** React (frontend) + Express.js (backend) + MySQL (database)

---

## 📁 Project Structure

```
opd-management-mysql/
├── backend/
│   ├── config/
│   │   └── db.js                  # MySQL connection pool
│   ├── routes/                    # All API routes (queries written directly here)
│   │   ├── patientRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── visitRoutes.js
│   │   ├── prescriptionRoutes.js
│   │   ├── billingRoutes.js
│   │   └── dashboardRoutes.js
│   ├── sql/
│   │   ├── schema.sql             # Run this first - creates database + tables
│   │   └── seed.sql               # Optional - sample data for testing
│   ├── .env
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/                   # Axios instance + API calls
    │   ├── components/            # Sidebar, Modal, StatusBadge
    │   ├── pages/                 # Dashboard, Patients, Doctors, Visits, Prescriptions, Billing
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    └── package.json
```

---

## 🗄️ Database Design

### ER Diagram (relationships)

```
patients (1) ──────< opd_visits >────── (1) doctors
                          │
                          ├──── (1:1) ──── prescriptions ──── (1:many) ──── medicines
                          │
                          └──── (1:1) ──── billing
```

- One **patient** → many **opd_visits**
- One **doctor** → many **opd_visits**
- One **opd_visit** → one **prescription**
- One **prescription** → many **medicines** (separate table, since SQL can't store arrays in a column)
- One **opd_visit** → one **billing** record

### Tables

| Table | Key Columns |
|---|---|
| `patients` | patient_id (PK), name, age, gender, phone (unique), address, created_at |
| `doctors` | doctor_id (PK), name, specialization, phone, opd_timing |
| `opd_visits` | visit_id (PK), patient_id (FK), doctor_id (FK), visit_date, symptoms, diagnosis, status |
| `prescriptions` | prescription_id (PK), visit_id (FK, unique) |
| `medicines` | medicine_id (PK), prescription_id (FK), name, dosage, duration |
| `billing` | bill_id (PK), visit_id (FK, unique), consultation_fee, medicine_charges, total_amount, payment_status |

All foreign keys use `ON DELETE CASCADE` — so deleting a patient also removes their visits, prescriptions, and bills automatically.

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- MySQL Server installed and running (MySQL Workbench or XAMPP also fine)

### 1. Create the database

Open MySQL command line (or Workbench) and run:

```bash
mysql -u root -p < backend/sql/schema.sql
```

This creates the `opd_management` database and all 6 tables.

Optionally load sample data to test with:

```bash
mysql -u root -p < backend/sql/seed.sql
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Edit `.env` with your MySQL credentials:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=opd_management
PORT=5000
```

Start the backend:

```bash
npm run dev      # with nodemon
# or
npm start
```

Backend runs at **http://localhost:5000**

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## 🌐 API Endpoints

### Patients
- `POST /api/patients` — register patient
- `GET /api/patients?search=` — list / search patients
- `GET /api/patients/:id/history` — patient's full visit history
- `PUT /api/patients/:id` — update
- `DELETE /api/patients/:id` — delete

### Doctors
- `POST /api/doctors` — add doctor
- `GET /api/doctors?specialization=` — list / filter doctors
- `PUT /api/doctors/:id` — update
- `DELETE /api/doctors/:id` — delete

### OPD Visits
- `POST /api/visits` — create visit
- `GET /api/visits?status=&date=` — list / filter visits
- `PUT /api/visits/:id` — update (diagnosis, status)
- `DELETE /api/visits/:id` — delete

### Prescriptions
- `POST /api/prescriptions` — add prescription with medicines
- `GET /api/prescriptions` — list all
- `GET /api/prescriptions/visit/:visitId` — get by visit
- `PUT /api/prescriptions/:id` — update medicines
- `DELETE /api/prescriptions/:id` — delete

### Billing
- `POST /api/bills` — generate bill
- `GET /api/bills?paymentStatus=` — list / filter bills
- `PUT /api/bills/:id` — update (mark paid/unpaid)
- `DELETE /api/bills/:id` — delete

### Dashboard
- `GET /api/dashboard/summary` — totals + today's visits

---

## 🎓 Notes for Your Project Report

- **Normalization**: `medicines` is kept in its own table (instead of being squeezed into the `prescriptions` row) because a prescription can have multiple medicines — storing them as a single column would break 1NF. This is one of the real differences from the MongoDB version, where medicines lived as an embedded array.
- **Referential integrity**: Every foreign key (`patient_id`, `doctor_id`, `visit_id`) is enforced at the database level using `FOREIGN KEY ... REFERENCES`, with `ON DELETE CASCADE` so related records clean up automatically.
- **No ORM used on purpose**: Queries are written directly with `mysql2`, using parameterized queries (`?` placeholders) to prevent SQL injection. This keeps the code simple and easy to explain in a viva — every query in the routes file is plain SQL you can point to.
- **Auto-calculated total**: `billing.total_amount` is calculated in the route handler (`consultation_fee + medicine_charges`) before insert, since MySQL doesn't have an easy equivalent of Mongoose's `pre('save')` hook without using triggers (which you could optionally add as an extra feature).

---

## 🛠️ Tech Stack

- **Frontend**: React 18, React Router, Axios, Vite
- **Backend**: Node.js, Express.js
- **Database**: MySQL, accessed via `mysql2/promise`
