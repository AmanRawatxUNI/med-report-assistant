import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import PatientCard from '../components/PatientCard';
import { getPatients, createPatient, updatePatient, deletePatient } from '../services/api';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    contact: '',
    medical_history: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await getPatients();
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPatient) {
        await updatePatient(editingPatient.id, formData);
      } else {
        await createPatient(formData);
      }
      fetchPatients();
      resetForm();
    } catch (error) {
      console.error('Error saving patient:', error);
      alert('Error saving patient. Please try again.');
    }
  };

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setFormData({
      name: patient.name || '',
      age: patient.age || '',
      gender: patient.gender || '',
      contact: patient.contact || '',
      medical_history: patient.medical_history || ''
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await deletePatient(id);
        fetchPatients();
      } catch (error) {
        console.error('Error deleting patient:', error);
        alert('Error deleting patient. Please try again.');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      age: '',
      gender: '',
      contact: '',
      medical_history: ''
    });
    setEditingPatient(null);
    setShowForm(false);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="container">
            <div className="loading">Loading patients...</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="container">
          <div className="page-header">
            <h1>Patient Records</h1>
            <button onClick={() => setShowForm(!showForm)} className="btn-add">
              {showForm ? '✕ Cancel' : '➕ Add Patient'}
            </button>
          </div>

          {showForm && (
            <div className="form-card">
              <h2>{editingPatient ? '✏️ Edit Patient' : '➕ Add New Patient'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Age</label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder="45"
                      min="0"
                      max="150"
                    />
                  </div>

                  <div className="form-group">
                    <label>Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Contact Number</label>
                    <input
                      type="text"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      placeholder="9876543210"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Medical History</label>
                  <textarea
                    value={formData.medical_history}
                    onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                    placeholder="Enter patient's medical history, allergies, chronic conditions, etc."
                    rows="5"
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn-submit">
                    {editingPatient ? '💾 Update Patient' : '➕ Create Patient'}
                  </button>
                  <button type="button" onClick={resetForm} className="btn-cancel">
                    ✕ Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {patients.length === 0 ? (
            <div className="empty-state">
              <p>📋 No patients found. Click "Add Patient" to create your first patient record!</p>
            </div>
          ) : (
            <div className="patients-grid">
              {patients.map((patient) => (
                <PatientCard
                  key={patient.id}
                  patient={patient}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Patients;
