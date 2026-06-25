import api from "./axios";

// patients
export const getPatients = (search = "") =>
  api.get(`/patients${search ? `?search=${search}` : ""}`);
export const getPatientHistory = (id) => api.get(`/patients/${id}/history`);
export const createPatient = (data) => api.post("/patients", data);
export const deletePatient = (id) => api.delete(`/patients/${id}`);

// doctors
export const getDoctors = (specialization = "") =>
  api.get(`/doctors${specialization ? `?specialization=${specialization}` : ""}`);
export const createDoctor = (data) => api.post("/doctors", data);
export const deleteDoctor = (id) => api.delete(`/doctors/${id}`);

// visits
export const getVisits = (params = "") => api.get(`/visits${params}`);
export const createVisit = (data) => api.post("/visits", data);
export const updateVisit = (id, data) => api.put(`/visits/${id}`, data);

// prescriptions
export const getPrescriptions = () => api.get("/prescriptions");
export const createPrescription = (data) => api.post("/prescriptions", data);

// billing
export const getBills = (paymentStatus = "") =>
  api.get(`/bills${paymentStatus ? `?paymentStatus=${paymentStatus}` : ""}`);
export const createBill = (data) => api.post("/bills", data);
export const updateBill = (id, data) => api.put(`/bills/${id}`, data);

// dashboard
export const getDashboardSummary = () => api.get("/dashboard/summary");
