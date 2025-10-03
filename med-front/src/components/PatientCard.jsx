const PatientCard = ({ patient, onEdit, onDelete }) => {
  return (
    <div className="patient-card">
      <h3>{patient.name}</h3>
      
      <div className="patient-info">
        <p><strong>Age:</strong> {patient.age || 'N/A'}</p>
        <p><strong>Gender:</strong> {patient.gender || 'N/A'}</p>
        <p><strong>Contact:</strong> {patient.contact || 'N/A'}</p>
        
        <div>
          <strong>Medical History:</strong>
          <div className="medical-history">
            {patient.medical_history || 'No medical history available'}
          </div>
        </div>
      </div>

      <div className="patient-actions">
        <button onClick={() => onEdit(patient)} className="btn-edit">
          Edit
        </button>
        <button onClick={() => onDelete(patient.id)} className="btn-delete">
          Delete
        </button>
      </div>
    </div>
  );
};

export default PatientCard;
