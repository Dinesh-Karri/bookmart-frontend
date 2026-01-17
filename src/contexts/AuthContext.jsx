import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const savedUser = localStorage.getItem('bookmart_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      console.log('Using API_BASE for login:', API_BASE); // Debug log
      const response = await fetch(`${API_BASE}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Server error occurred' }));
        return { success: false, error: errorData.error || 'Login failed' };
      }
      
      const data = await response.json();
      if (data.success) {
        setUser(data.user);
        localStorage.setItem('bookmart_user', JSON.stringify(data.user));
        // Optionally store the token: localStorage.setItem('bookmart_token', data.token);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message || 'Cannot connect to server. Please check if the backend is running.' };
    }
  };

  const register = async (userData) => {
    try {
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      // Remove confirmPassword before sending to backend
      const { confirmPassword, ...registrationData } = userData;
      const response = await fetch(`${API_BASE}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registrationData)
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Server error occurred' }));
        return { success: false, error: errorData.error || 'Registration failed' };
      }
      
      const data = await response.json();
      if (data.success) {
        // Optionally: setUser(data.user);
        // localStorage.setItem('bookmart_user', JSON.stringify(data.user));
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Registration failed' };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: error.message || 'Cannot connect to server. Please check if the backend is running.' };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('bookmart_user');
    // Optionally: localStorage.removeItem('bookmart_token');
  };

  const updateProfile = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem('bookmart_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateProfile,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};