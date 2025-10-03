import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav>
      <div className="container">
        <Link to="/">Medical Imaging Assistant</Link>
        
        {user && (
          <div className="nav-links">
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/patients">Patients</Link>
            <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>{user.email}</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
