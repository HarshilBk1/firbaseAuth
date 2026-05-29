import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { FaEnvelope, FaLock, FaCheckCircle, FaExclamationTriangle, FaSignInAlt } from 'react-icons/fa';

export default function Login() {
  const { login, signup, isDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Where to redirect after login (checks state history)
  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.email || !formData.password) {
      return setError('Please enter both email and password.');
    }

    try {
      setLoading(true);
      await login(formData.email, formData.password);
      setSuccess('Logged in successfully! Redirecting...');
      setTimeout(() => {
        navigate(from, { replace: true });
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container d-flex justify-content-center align-items-center flex-grow-1 py-5">
      <div className="auth-card p-4 p-md-5">
        <div className="text-center mb-4">
          <h2 className="auth-title m-0">Sign In</h2>
          <p className="text-muted mt-2">Access your secure user dashboard</p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 alert-dismissible fade show" role="alert">
            <FaExclamationTriangle className="flex-shrink-0" />
            <div>{error}</div>
          </div>
        )}

        {success && (
          <div className="alert alert-success d-flex align-items-center gap-2 alert-dismissible fade show" role="alert">
            <FaCheckCircle className="flex-shrink-0" />
            <div>{success}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Email Address */}
          <div className="form-group mb-3">
            <label htmlFor="email">Email Address</label>
            <div className="input-group-custom">
              <span className="input-icon"><FaEnvelope /></span>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="form-control-custom"
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group mb-3">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label htmlFor="password" className="mb-0">Password</label>

            </div>
            <div className="input-group-custom">
              <span className="input-icon"><FaLock /></span>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="form-control-custom"
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-auth-submit w-100 py-3 d-flex justify-content-center align-items-center gap-2 mb-3"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <FaSignInAlt />
                <span>Sign In</span>

              </>
            )}
          </button>


        </form>

        <div className="text-center mt-4">
          <Link to="/reset-password" className="auth-link small text-decoration-none">Forgot Password?</Link>
          <p className="auth-footer-text mb-0">
            Don't have an account? <Link to="/signup" className="auth-link">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
