import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import ChangePassword from './pages/ChangePassword';
import { FaShieldAlt, FaArrowRight, FaGithub, FaExternalLinkAlt } from 'react-icons/fa';
import './App.css';

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 flex-column">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // If user is already logged in, redirect straight to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Otherwise, show a premium landing page explaining the gateway project
  return (
    <div className="landing-container d-flex flex-column align-items-center justify-content-center flex-grow-1 text-center py-5 px-3">
      <div className="landing-glow-sphere"></div>
      
      <div className="landing-card p-4 p-md-5 mb-5 max-w-lg">
        <div className="landing-badge mx-auto mb-4">
          <FaShieldAlt className="landing-icon animate-float" />
        </div>
        
        <h1 className="landing-main-title mb-3">
          Secure Identity Gateway
        </h1>
        <p className="landing-description text-secondary mb-4 mx-auto" style={{ maxWidth: '480px' }}>
          An advanced React authentication platform integrated with Google Firebase Auth. Complete with credentials encryption, password strength calculations, and automated security audit logs.
        </p>

        <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center mb-4">
          <Link to="/login" className="btn btn-primary-custom px-4 py-3 d-flex align-items-center gap-2">
            Go to Gateway <FaArrowRight />
          </Link>
          <Link to="/signup" className="btn btn-outline-custom px-4 py-3">
            Register Account
          </Link>
        </div>

        <div className="d-flex justify-content-center gap-3 text-muted small pt-3 border-top border-secondary border-opacity-10">
          <span className="d-flex align-items-center gap-1">
            ⚡ Powered by Vite + React
          </span>
          <span className="d-none d-sm-inline">•</span>
          <span className="d-flex align-items-center gap-1">
            🔒 Sandbox Local Demo Mode
          </span>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  return (
    <div className="app-viewport d-flex flex-column">
      <Navbar />
      <div className="content-container d-flex flex-column flex-grow-1">
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          {/* Private Routes */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/change-password" 
            element={
              <PrivateRoute>
                <ChangePassword />
              </PrivateRoute>
            } 
          />

          {/* Catch-all fallback redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
