import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { FaEnvelope, FaCheckCircle, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';

export default function ResetPassword() {
  const { resetPassword, isDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email) {
      return setError('Please enter your email address.');
    }

    try {
      setLoading(true);
      await resetPassword(email);
      if (isDemo) {
        setSuccess(`[Simulated] Password reset link sent to ${email}! Check the console or activity logs to view details.`);
      } else {
        setSuccess(`A password reset email has been sent to ${email}. Please check your inbox.`);
      }
      setEmail('');
    } catch (err) {
      setError(err.message || 'Failed to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container d-flex justify-content-center align-items-center flex-grow-1 py-5">
      <div className="auth-card p-4 p-md-5">
        <div className="text-center mb-4">
          <h2 className="auth-title m-0">Reset Password</h2>
          <p className="text-muted mt-2">Enter your email to receive a password reset link</p>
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
          {/* Email Input */}
          <div className="form-group mb-4">
            <label htmlFor="email">Email Address</label>
            <div className="input-group-custom">
              <span className="input-icon"><FaEnvelope /></span>
              <input
                id="email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="form-control-custom"
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            className="btn btn-auth-submit w-100 py-3 d-flex justify-content-center align-items-center gap-2"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Sending Reset Link...</span>
              </>
            ) : (
              <span>Send Reset Link</span>
            )}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link to="/login" className="auth-link d-inline-flex align-items-center gap-2 small">
            <FaArrowLeft /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
