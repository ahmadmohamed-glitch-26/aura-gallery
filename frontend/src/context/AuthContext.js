'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 1. Fetch current logged-in user details on load
  const loadCurrentUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest('/auth/me');
      if (data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
      // Suppress error log if they are just unauthenticated on page load
      if (err.status !== 401) {
        console.error('Error fetching current user:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentUser();
  }, []);

  // 2. Login User
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (data.success && data.user) {
        setUser(data.user);
        // Load details (e.g., bio if artist) by running full profile fetch
        await loadCurrentUser();
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
      return { success: false, message: err.message || 'Login failed.' };
    } finally {
      setLoading(false);
    }
  };

  // 3. Register User
  const register = async (name, email, password, role) => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role }),
      });
      if (data.success && data.user) {
        setUser(data.user);
        await loadCurrentUser();
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      return { success: false, message: err.message || 'Registration failed.' };
    } finally {
      setLoading(false);
    }
  };

  // 4. Logout User
  const logout = async () => {
    setLoading(true);
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
      setUser(null);
      return { success: true };
    } catch (err) {
      console.error('Logout failed:', err);
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  // 5. Update Profile details (For artists)
  const updateProfile = async (profileData) => {
    setLoading(true);
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData),
      });
      if (data.success && data.user) {
        setUser(data.user);
        return { success: true };
      }
      return { success: false, message: data.message };
    } catch (err) {
      return { success: false, message: err.message || 'Update failed.' };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        refreshUser: loadCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
