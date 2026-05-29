import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { 
  FaUser, 
  FaEnvelope, 
  FaDatabase, 
  FaClock, 
  FaEdit, 
  FaKey, 
  FaSignOutAlt, 
  FaCheckCircle, 
  FaExclamationTriangle,
  FaShieldAlt
} from 'react-icons/fa';

export default function Dashboard() {
  const { user, updateProfile, isDemo, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.photoURL || 'avatar1');
  const [activities, setActivities] = useState([]);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const avatarsList = [
    { id: 'avatar1', emoji: '🛡️', label: 'Shield' },
    { id: 'avatar2', emoji: '🚀', label: 'Rocket' },
    { id: 'avatar3', emoji: '🛸', label: 'UFO' },
    { id: 'avatar4', emoji: '⚡', label: 'Lightning' },
    { id: 'avatar5', emoji: '👾', label: 'Invader' }
  ];

  // Fetch security activities
  const loadActivities = () => {
    const allActivities = JSON.parse(localStorage.getItem('firebase_auth_activities') || '[]');
    // Filter to current user
    const filtered = allActivities.filter(act => act.userEmail.toLowerCase() === user?.email.toLowerCase());
    setActivities(filtered);
  };

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
      setSelectedAvatar(user.photoURL || 'avatar1');
      loadActivities();
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await updateProfile(displayName, selectedAvatar);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      loadActivities(); // Refresh logs to reflect profile update
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const getAvatarEmoji = (avatarName) => {
    const found = avatarsList.find(a => a.id === avatarName);
    return found ? found.emoji : '👤';
  };

  const formatTimestamp = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' ' + date.toLocaleDateString();
  };

  return (
    <div className="container py-5 dashboard-wrapper">
      <div className="row g-4">
        
        {/* Left Column: Profile Card */}
        <div className="col-lg-4">
          <div className="dashboard-card text-center p-4">
            <div className="avatar-display-large mb-3 mx-auto">
              {getAvatarEmoji(user?.photoURL)}
            </div>
            
            {!isEditing ? (
              <div className="profile-details-view">
                <h3 className="user-name-title mb-1">{user?.displayName}</h3>
                <p className="text-secondary small mb-3">{user?.email}</p>
                <div className="badge-wrapper mb-4">
                  <span className={`badge ${isDemo ? 'bg-warning text-dark' : 'bg-success'}`}>
                    {isDemo ? 'Demo Mode Session' : 'Firebase Verified Session'}
                  </span>
                </div>
                <div className="d-grid gap-2">
                  <button 
                    onClick={() => setIsEditing(true)} 
                    className="btn btn-outline-custom d-flex align-items-center justify-content-center gap-2"
                  >
                    <FaEdit /> Edit Profile
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateProfile} className="profile-edit-form text-start">
                <h5 className="mb-3 text-center">Edit Profile Info</h5>
                
                {error && (
                  <div className="alert alert-danger p-2 small mb-3">{error}</div>
                )}
                
                {/* Display Name Input */}
                <div className="mb-3">
                  <label className="form-label small">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="form-control form-control-custom py-2"
                    required
                  />
                </div>

                {/* Avatar Grid Selection */}
                <div className="mb-4">
                  <label className="form-label small d-block">Choose Badge Avatar</label>
                  <div className="avatar-grid-selectors d-flex gap-2 justify-content-center">
                    {avatarsList.map((avatar) => (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => setSelectedAvatar(avatar.id)}
                        className={`avatar-selector-btn ${selectedAvatar === avatar.id ? 'selected' : ''}`}
                        title={avatar.label}
                      >
                        {avatar.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Edit Form CTA Buttons */}
                <div className="d-flex gap-2">
                  <button 
                    type="submit" 
                    className="btn btn-primary-custom flex-grow-1"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsEditing(false);
                      setDisplayName(user?.displayName || '');
                      setSelectedAvatar(user?.photoURL || 'avatar1');
                    }}
                    className="btn btn-secondary-custom"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <hr className="my-4 card-divider" />

            {/* Quick Navigation Links */}
            <div className="quick-links text-start">
              <span className="text-secondary small d-block mb-2">Account Control</span>
              <div className="d-grid gap-2">
                <Link to="/change-password" className="btn btn-side-action text-start d-flex align-items-center gap-2">
                  <FaKey className="text-primary" /> Change Password
                </Link>
                <button 
                  onClick={logout} 
                  className="btn btn-side-action text-start text-danger d-flex align-items-center gap-2 border-0 bg-transparent"
                >
                  <FaSignOutAlt className="text-danger" /> Log Out
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Platform Stats & Live Security Log */}
        <div className="col-lg-8">
          <div className="row g-4 mb-4">
            {/* Stat Box 1 */}
            <div className="col-md-6">
              <div className="dashboard-card p-4 d-flex align-items-center gap-3">
                <div className="stat-icon-box bg-purple-glow">
                  <FaShieldAlt />
                </div>
                <div>
                  <span className="text-secondary small d-block">Session Provider</span>
                  <h4 className="fw-bold m-0">{isDemo ? 'Local Storage' : 'Firebase Auth'}</h4>
                </div>
              </div>
            </div>
            
            {/* Stat Box 2 */}
            <div className="col-md-6">
              <div className="dashboard-card p-4 d-flex align-items-center gap-3">
                <div className="stat-icon-box bg-blue-glow">
                  <FaDatabase />
                </div>
                <div>
                  <span className="text-secondary small d-block">Database Status</span>
                  <h4 className="fw-bold m-0">{isDemo ? 'Sandbox Demo' : 'Cloud Database'}</h4>
                </div>
              </div>
            </div>
          </div>

          {/* Success toast inside content */}
          {success && (
            <div className="alert alert-success d-flex align-items-center gap-2 mb-4" role="alert">
              <FaCheckCircle />
              <div>{success}</div>
            </div>
          )}

          {/* Security Log Feed */}
          <div className="dashboard-card p-4">
            <h5 className="mb-3 d-flex align-items-center gap-2">
              <FaClock className="text-primary" /> Security & Activity Log
            </h5>
            <p className="text-muted small mb-4">
              Real-time audit records of events registered on your account credentials.
            </p>

            <div className="activity-feed-list">
              {activities.length === 0 ? (
                <div className="text-center py-5 text-secondary text-muted">
                  <p className="mb-0">No activities logged yet.</p>
                  <span className="small">Perform operations like changing display names or passwords to see logs update.</span>
                </div>
              ) : (
                activities.map((activity) => (
                  <div key={activity.id} className="activity-item p-3 mb-2 rounded d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-3">
                      <span className={`activity-badge-indicator badge-type-${activity.type.toLowerCase()}`}></span>
                      <div>
                        <span className="d-block fw-bold small text-body-emphasis">{activity.type}</span>
                        <span className="text-muted small">{activity.description}</span>
                      </div>
                    </div>
                    <span className="text-secondary small-timestamp">
                      {formatTimestamp(activity.timestamp)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
