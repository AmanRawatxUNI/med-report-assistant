import axios from 'axios';

const API_BASE = "http://localhost:5000/api"; // adjust to your backend port/prefix

export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,    // for cookies/auth if needed
});

// Example API functions
export const loginUser = (data) => api.post('/auth/login', data);
export const registerUser = (data) => api.post('/auth/register', data);
export const fetchPatients = () => api.get('/patients');
export const fetchPatient = (id) => api.get(`/patients/${id}`);
export const createPatient = (patient) => api.post('/patients', patient);
