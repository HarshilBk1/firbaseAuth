import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { FaLock, FaCheckCircle, FaExclamationTriangle, FaArrowLeft } from 'react-icons/fa';

export default function ChangePassword() {
  const { updatePassword, isDemo } = useAuth();
  const navigate = useNavigate();
  
  const [passwords, setPasswords] = useState({
    currentPassword: '', // useful for mock checks or manual auth
    newPassword: '',
    confirmNewPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [newPasswordStrength, setNewPasswordStrength] = useState({ score: 0, text: 'Very Weak', color: 'danger' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPasswords(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'newPassword') {
      evaluatePasswordStrength(value);
    }
  };

  const evaluatePasswordStrength = (pass) => {
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    let text = 'Very Weak';
    let color = 'danger';

    if (score === 2) {
      text = 'Weak';
      color = 'warning';
    } else if (score === 3) {
      text = 'Fair';
      color = 'info';
    } else if (score === 4) {
      text = 'Good';
      color = 'primary';
    } else if (score === 5) {
      text = 'Strong';
      color = 'success';
    }

    setNewPasswordStrength({ score, text, color });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!passwords.newPassword || !passwords.confirmNewPassword) {
      return setError('Please fill in all fields.');
    }

    if (passwords.newPassword !== passwords.confirmNewPassword) {
      return setError('New passwords do not match.');
    }

    if (passwords.newPassword.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    try {
      setLoading(true);
      await updatePassword(passwords.newPassword);
      setSuccess('Password updated successfully!');
      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
      });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/requires-recent-login' || err.message?.includes('recent-login')) {
        setError('Sensitive operations require recent sign-in credentials. Please logout, sign in again, and retry updating.');
      } else {
        setError(err.message || 'Failed to update password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container d-flex justify-content-center align-items-center flex-grow-1 py-5">
      <div className="auth-card p-4 p-md-5">
        <div className="text-center mb-4">
          <h2 className="auth-title m-0">Change Password</h2>
          <p className="text-muted mt-2">Update your secure gateway password</p>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 alert-dismissible fade show" role="alert">
            <FaExclamationTriangle className="flex-shrink-0" />
            <div className="small">{error}</div>
          </div>
        )}

        {success && (
          <div className="alert alert-success d-flex align-items-center gap-2 alert-dismissible fade show" role="alert">
            <FaCheckCircle className="flex-shrink-0" />
            <div>{success}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Current Password - Optional check reference */}
          <div className="form-group mb-3">
            <label htmlFor="currentPassword">Current Password</label>
            <div className="input-group-custom">
              <span className="input-icon"><FaLock /></span>
              <input
                id="currentPassword"
                type="password"
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="form-control-custom"
                disabled={loading}
              />
            </div>
            <span className="text-secondary small-note">Required for security confirmation.</span>
          </div>

          {/* New Password */}
          <div className="form-group mb-3">
            <label htmlFor="newPassword">New Password</label>
            <div className="input-group-custom">
              <span className="input-icon"><FaLock /></span>
              <input
                id="newPassword"
                type="password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className="form-control-custom"
                disabled={loading}
                required
              />
            </div>

            {/* New Password Strength indicator */}
            {passwords.newPassword && (
              <div className="password-strength-container mt-2">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-secondary small">Password Strength:</span>
                  <span className={`badge bg-${newPasswordStrength.color} text-uppercase small`}>
                    {newPasswordStrength.text}
                  </span>
                </div>
                <div className="progress progress-custom" style={{ height: '6px' }}>
                  <div 
                    className={`progress-bar bg-${newPasswordStrength.color}`}
                    role="progressbar" 
                    style={{ width: `${(newPasswordStrength.score / 5) * 100}%` }}
                    aria-valuenow={newPasswordStrength.score} 
                    aria-valuemin="0" 
                    aria-valuemax="5"
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Confirm New Password */}
          <div className="form-group mb-4">
            <label htmlFor="confirmNewPassword">Confirm New Password</label>
            <div className="input-group-custom">
              <span className="input-icon"><FaLock /></span>
              <input
                id="confirmNewPassword"
                type="password"
                name="confirmNewPassword"
                value={passwords.confirmNewPassword}
                onChange={handleChange}
                placeholder="Repeat new password"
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
                <span>Updating Password...</span>
              </>
            ) : (
              <span>Update Password</span>
            )}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link to="/dashboard" className="auth-link d-inline-flex align-items-center gap-2 small">
            <FaArrowLeft /> Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
