import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { FaUser, FaEnvelope, FaLock, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

export default function Signup() {
    const { signup, isDemo } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        displayName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState({ score: 0, text: 'Very Weak', color: 'danger' });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'password') {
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

        setPasswordStrength({ score, text, color });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validations
        if (!formData.email || !formData.password || !formData.displayName) {
            return setError('Please fill in all fields.');
        }

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match.');
        }

        if (formData.password.length < 6) {
            return setError('Password must be at least 6 characters.');
        }

        try {
            setLoading(true);
            await signup(formData.email, formData.password, formData.displayName);
            setSuccess('Account created successfully! Redirecting to dashboard...');
            setTimeout(() => {
                navigate('/dashboard');
            }, 1500);
        } catch (err) {
            setError(err.message || 'Failed to create an account.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container d-flex justify-content-center align-items-center flex-grow-1 py-5">
            <div className="auth-card p-4 p-md-5">
                <div className="text-center mb-4">
                    <h2 className="auth-title m-0">Create Account</h2>
                    <p className="text-muted mt-2">Get started with your secure auth gateway</p>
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
                    {/* Full Name */}
                    <div className="form-group mb-3">
                        <label htmlFor="displayName">Display Name</label>
                        <div className="input-group-custom">
                            <span className="input-icon"><FaUser /></span>
                            <input
                                id="displayName"
                                type="text"
                                name="displayName"
                                value={formData.displayName}
                                onChange={handleChange}
                                placeholder="John Doe"
                                className="form-control-custom"
                                disabled={loading}
                                required
                            />
                        </div>
                    </div>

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
                        <label htmlFor="password">Password</label>
                        <div className="input-group-custom">
                            <span className="input-icon"><FaLock /></span>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Minimum 6 characters"
                                className="form-control-custom"
                                disabled={loading}
                                required
                            />
                        </div>

                        {/* Password Strength Indicator */}
                        {formData.password && (
                            <div className="password-strength-container mt-2">
                                <div className="d-flex justify-content-between align-items-center mb-1">
                                    <span className="text-secondary small">Password Strength:</span>
                                    <span className={`badge bg-${passwordStrength.color} text-uppercase small`}>
                                        {passwordStrength.text}
                                    </span>
                                </div>
                                <div className="progress progress-custom" style={{ height: '6px' }}>
                                    <div
                                        className={`progress-bar bg-${passwordStrength.color}`}
                                        role="progressbar"
                                        style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                                        aria-valuenow={passwordStrength.score}
                                        aria-valuemin="0"
                                        aria-valuemax="5"
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Confirm Password */}
                    <div className="form-group mb-4">
                        <label htmlFor="confirmPassword">Confirm Password</label>
                        <div className="input-group-custom">
                            <span className="input-icon"><FaLock /></span>
                            <input
                                id="confirmPassword"
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Repeat password"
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
                                <span>Creating Account...</span>
                            </>
                        ) : (
                            <span>Sign Up</span>
                        )}
                    </button>
                </form>

                <div className="text-center mt-4">
                    <p className="auth-footer-text">
                        Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
