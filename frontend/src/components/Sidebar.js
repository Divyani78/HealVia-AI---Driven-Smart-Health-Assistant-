import { NavLink, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import '../components/Sidebar.css';

const Sidebar = () => {
  const [showAccount, setShowAccount] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <h2 className="sidebar-title">Healvia</h2>

      <NavLink
        to="medicine"
        className={({ isActive }) =>
          isActive ? 'sidebar-link active' : 'sidebar-link'
        }
      >
        Medicine
      </NavLink>
      <NavLink
        to="home"
        className={({ isActive }) =>
          isActive ? 'sidebar-link active' : 'sidebar-link'
        }
      >
        Home Remedies
      </NavLink>
      <NavLink
        to="doctor"
        className={({ isActive }) =>
          isActive ? 'sidebar-link active' : 'sidebar-link'
        }
      >
        Find Doctor
      </NavLink>

      <div className="sidebar-account">
        <button
          className="account-toggle"
          onClick={() => setShowAccount(!showAccount)}
        >
          <FaUserCircle className="account-icon" />
          <span>Account</span>
        </button>

        {showAccount && (
          <div className="account-dropdown">
            <p className="account-name">{user?.name || 'Guest'}</p>
            <p className="account-email">{user?.email || 'No email found'}</p>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
