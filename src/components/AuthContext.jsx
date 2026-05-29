import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  auth,
  isFirebaseConfigured
} from '../firebase/firebaseConfig';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  updateProfile as firebaseUpdateProfile,
  onAuthStateChanged
} from 'firebase/auth';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(!isFirebaseConfigured);

  // Helper for mock activities
  const logActivity = (userEmail, type, description) => {
    const activities = JSON.parse(localStorage.getItem('firebase_auth_activities') || '[]');
    const newActivity = {
      id: Date.now() + Math.random().toString(36).substr(2, 5),
      userEmail,
      type,
      description,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('firebase_auth_activities', JSON.stringify([newActivity, ...activities].slice(0, 50)));
  };

  
  useEffect(() => {
    if (!isDemo && isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
            photoURL: firebaseUser.photoURL || 'avatar1',
            metadata: firebaseUser.metadata,
            providerId: firebaseUser.providerId || 'firebase'
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Demo Mode Initial State Sync
      const mockUser = localStorage.getItem('firebase_auth_current_user');
      if (mockUser) {
        setUser(JSON.parse(mockUser));
      } else {
        setUser(null);
      }
      setLoading(false);
    }
  }, [isDemo]);


  const demoSignup = async (email, password, displayName) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('firebase_auth_mock_users') || '[]');
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
          return reject(new Error('Email already in use.'));
        }

        const newUser = {
          uid: 'demo-' + Date.now(),
          email: email.toLowerCase(),
          password, // Stored as plain text for demo mock purposes
          displayName: displayName || email.split('@')[0],
          photoURL: 'avatar1',
          createdAt: new Date().toISOString(),
          providerId: 'demo-local'
        };

        users.push(newUser);
        localStorage.setItem('firebase_auth_mock_users', JSON.stringify(users));

       
        const { password: _, ...userSession } = newUser;
        localStorage.setItem('firebase_auth_current_user', JSON.stringify(userSession));
        setUser(userSession);
        
        logActivity(email, 'SIGNUP', 'Account created and user logged in (Demo Mode).');
        resolve(userSession);
      }, 800);
    });
  };


  const demoLogin = async (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('firebase_auth_mock_users') || '[]');
        const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!foundUser || foundUser.password !== password) {
          return reject(new Error('Invalid email or password.'));
        }

        const { password: _, ...userSession } = foundUser;
        localStorage.setItem('firebase_auth_current_user', JSON.stringify(userSession));
        setUser(userSession);

        logActivity(email, 'LOGIN', 'Successful login (Demo Mode).');
        resolve(userSession);
      }, 800);
    });
  };


  const demoLogout = async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (user) {
          logActivity(user.email, 'LOGOUT', 'Logged out (Demo Mode).');
        }
        localStorage.removeItem('firebase_auth_current_user');
        setUser(null);
        resolve();
      }, 500);
    });
  };


  const demoResetPassword = async (email) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('firebase_auth_mock_users') || '[]');
        const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!foundUser) {
          return reject(new Error('No user found with this email address.'));
        }

        logActivity(email, 'PASSWORD_RESET_REQ', 'Password reset email simulated (Demo Mode).');
        resolve();
      }, 800);
    });
  };

  const demoUpdatePassword = async (newPassword) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!user) return reject(new Error('No user is currently logged in.'));

        const users = JSON.parse(localStorage.getItem('firebase_auth_mock_users') || '[]');
        const userIndex = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());

        if (userIndex === -1) {
          return reject(new Error('User account not found.'));
        }

        users[userIndex].password = newPassword;
        localStorage.setItem('firebase_auth_mock_users', JSON.stringify(users));
        logActivity(user.email, 'PASSWORD_CHANGE', 'Password changed successfully (Demo Mode).');
        resolve();
      }, 800);
    });
  };


  const demoUpdateProfile = async (displayName, photoURL) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!user) return reject(new Error('No user is currently logged in.'));

        const users = JSON.parse(localStorage.getItem('firebase_auth_mock_users') || '[]');
        const userIndex = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());

        const updatedUser = {
          ...user,
          displayName: displayName || user.displayName,
          photoURL: photoURL || user.photoURL
        };

        if (userIndex !== -1) {
          users[userIndex].displayName = displayName || users[userIndex].displayName;
          users[userIndex].photoURL = photoURL || users[userIndex].photoURL;
          localStorage.setItem('firebase_auth_mock_users', JSON.stringify(users));
        }

        localStorage.setItem('firebase_auth_current_user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        logActivity(user.email, 'PROFILE_UPDATE', `Updated display name to "${displayName}" and avatar.`);
        resolve(updatedUser);
      }, 800);
    });
  };

  // Firebase integration wrappers
  const signup = async (email, password, displayName) => {
    if (isDemo) {
      return demoSignup(email, password, displayName);
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await firebaseUpdateProfile(userCredential.user, {
      displayName: displayName || email.split('@')[0],
      photoURL: 'avatar1'
    });
    setUser({
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: displayName || userCredential.user.email.split('@')[0],
      photoURL: 'avatar1'
    });
    return userCredential.user;
  };

  const login = async (email, password) => {
    if (isDemo) {
      return demoLogin(email, password);
    }
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    setUser({
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: userCredential.user.displayName || userCredential.user.email.split('@')[0],
      photoURL: userCredential.user.photoURL || 'avatar1'
    });
    return userCredential.user;
  };

  const logout = async () => {
    if (isDemo) {
      return demoLogout();
    }
    await signOut(auth);
    setUser(null);
  };

  const resetPassword = async (email) => {
    if (isDemo) {
      return demoResetPassword(email);
    }
    await sendPasswordResetEmail(auth, email);
  };

  const updatePassword = async (newPassword) => {
    if (isDemo) {
      return demoUpdatePassword(newPassword);
    }
    if (auth.currentUser) {
      await firebaseUpdatePassword(auth.currentUser, newPassword);
    } else {
      throw new Error('No firebase user signed in.');
    }
  };

  const updateProfile = async (displayName, photoURL) => {
    if (isDemo) {
      return demoUpdateProfile(displayName, photoURL);
    }
    if (auth.currentUser) {
      await firebaseUpdateProfile(auth.currentUser, { displayName, photoURL });
      setUser(prev => ({
        ...prev,
        displayName,
        photoURL
      }));
    } else {
      throw new Error('No firebase user signed in.');
    }
  };

  const toggleAuthMode = (useFirebase) => {
    if (useFirebase && !isFirebaseConfigured) {
      throw new Error('Firebase credentials are not configured in local environment variables.');
    }
    setIsDemo(!useFirebase);
  };

  const value = {
    user,
    loading,
    isDemo,
    firebaseConfigured: isFirebaseConfigured,
    signup,
    login,
    logout,
    resetPassword,
    updatePassword,
    updateProfile,
    toggleAuthMode
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
