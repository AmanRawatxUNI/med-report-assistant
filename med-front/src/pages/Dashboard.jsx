import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="container">
          <h1>Welcome, {user?.email?.split('@')[0]}!</h1>
          
          <div className="dashboard-grid">
            <Link to="/patients" className="dashboard-card active">
              <h2>👥 Manage Patients</h2>
              <p>View, add, edit, and delete patient records. Full CRUD functionality.</p>
            </Link>

            <div className="dashboard-card disabled">
              <h2>🏥 Medical Images</h2>
              <p>Upload and manage X-rays, CT scans, and MRI images.</p>
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', fontStyle: 'italic' }}>Coming soon...</p>
            </div>

            <div className="dashboard-card disabled">
              <h2>📋 Reports</h2>
              <p>Generate and export detailed medical reports for patients.</p>
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', fontStyle: 'italic' }}>Coming soon...</p>
            </div>

            <div className="dashboard-card disabled">
              <h2>🤖 AI Analysis</h2>
              <p>AI-powered medical image analysis and disease detection.</p>
              <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', fontStyle: 'italic' }}>Coming soon...</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
