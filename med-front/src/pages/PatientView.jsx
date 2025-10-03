import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchPatient } from "../services/api";

export default function PatientView() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);

  useEffect(() => {
    fetchPatient(id).then(res=>setPatient(res.data));
  }, [id]);

  if(!patient) return <p>Loading...</p>;

  return (
    <div>
      <h2>{patient.name}</h2>
      <p>Age: {patient.age}</p>
      <p>Email: {patient.email}</p>
      <p>Condition: {patient.condition}</p>
    </div>
  );
}
