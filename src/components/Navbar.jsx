import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import {
  FaShieldAlt,
  FaSun,
  FaMoon,
  FaCog,
  FaSignOutAlt,
  FaChevronDown,
  FaDatabase
} from 'react-icons/fa';

export default function Navbar() {
  const { user, logout, isDemo, firebaseConfigured, toggleAuthMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState(() => localStorage.getItem('app-theme') || 'light');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('app-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active-nav-link' : '';
  };

  // Avatar lookup
  const getAvatarEmoji = (avatarName) => {
    const avatars = {
      avatar1: '🛡️',
      avatar2: '🚀',
      avatar3: '🛸',
      avatar4: '⚡',
      avatar5: '👾'
    };
    return avatars[avatarName] || '👤';
  };

  return (
    <>
      {/* Main Navbar */}
      <nav className="navbar navbar-expand-lg premium-navbar sticky-top">
        <div className="container px-4">
          <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
            <FaShieldAlt className="brand-logo" />
            <span className="brand-text">AuthShield</span>
          </Link>

          <button
            className="navbar-toggler custom-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 nav-links-group">
              {user && (
                <>
                  <li className="nav-item">
                    <Link className={`nav-link ${isActive('/dashboard')}`} to="/dashboard">Dashboard</Link>
                  </li>
                  <li className="nav-item">
                    <Link className={`nav-link ${isActive('/change-password')}`} to="/change-password">Change Password</Link>
                  </li>
                </>
              )}
            </ul>

            <div className="d-flex align-items-center gap-3 navbar-actions">
              {/* User Session Info / CTA */}
              {user ? (
                <div className="user-profile-badge d-flex align-items-center gap-2">
                  <span className="user-avatar" title={`Avatar: ${user.photoURL}`}>
                    {getAvatarEmoji(user.photoURL)}
                  </span>
                  <div className="user-info-text d-none d-md-flex flex-column align-items-start">
                    <span className="user-name-label">{user.displayName}</span>
                    <span className="user-email-label">{user.email}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="btn btn-logout ms-2"
                    title="Sign Out"
                  >
                    <FaSignOutAlt /> <span className="d-none d-lg-inline ms-1">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="auth-buttons d-flex gap-2">
                  <Link to="/login" className="btn btn-nav-login">Sign In</Link>
                  <Link to="/signup" className="btn btn-nav-signup">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Connection / Firebase Configuration Modal */}
      {showConfigModal && (
        <div className="modal-backdrop-custom d-flex align-items-center justify-content-center" onClick={() => setShowConfigModal(false)}>
          <div className="modal-card-custom" onClick={e => e.stopPropagation()}>
            <div className="modal-header-custom d-flex justify-content-between align-items-center mb-3">
              <h5 className="modal-title m-0">Firebase Configuration</h5>
              <button className="btn-close btn-close-white" onClick={() => setShowConfigModal(false)}></button>
            </div>
            <div className="modal-body-custom">
              <p className="text-muted small">
                This project is configured to read from your local environment settings. If keys are missing, the system acts as a fully featured sandbox.
              </p>

              <div className="connection-status-box mb-4 p-3 rounded">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-secondary small">Status:</span>
                  <span className={`badge ${firebaseConfigured ? 'bg-success' : 'bg-warning text-dark'}`}>
                    {firebaseConfigured ? 'Firebase Configured' : 'Running Demo Sandbox'}
                  </span>
                </div>
                <div className="d-flex align-items-center justify-content-between">
                  <span className="text-secondary small">Active Mode:</span>
                  <span className="fw-bold">{isDemo ? 'Demo Mode (LocalStorage)' : 'Real Firebase Auth'}</span>
                </div>
              </div>

              <h6>How to switch to Real Firebase Auth:</h6>
              <ol className="instructions-list text-muted ps-3 mb-4">
                <li>Create a file named <code>.env.local</code> in your project root directory.</li>
                <li>Add your credentials using the following Vite naming conventions:</li>
              </ol>

              <pre className="code-snippet-box p-3 rounded text-start">
                {`VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id`}
              </pre>

              <p className="small text-warning mt-2 mb-0">
                💡 Tip: After writing the variables to <code>.env.local</code>, restart the Vite development server to load them!
              </p>
            </div>
            <div className="modal-footer-custom text-end mt-4">
              <button className="btn btn-secondary-custom px-4 py-2" onClick={() => setShowConfigModal(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
