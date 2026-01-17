import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ===============================
  // Load user from localStorage
  // ===============================
  useEffect(() => {
    const savedUser = localStorage.getItem("bookmart_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // ===============================
  // API BASE URL (IMPORTANT)
  // ===============================
  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  // ===============================
  // REGISTER
  // ===============================
  const register = async (userData) => {
    try {
      const { confirmPassword, ...registrationData } = userData;

      const response = await fetch(`${API_BASE}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(registrationData)
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || "Registration failed"
        };
      }

      return { success: true };

    } catch (error) {
      console.error("Register error:", error);
      return {
        success: false,
        error: "Failed to connect to server"
      };
    }
  };

  // ===============================
  // LOGIN
  // ===============================
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || "Login failed"
        };
      }

      if (data.success) {
        setUser(data.user);
        localStorage.setItem("bookmart_user", JSON.stringify(data.user));
        // optional:
        // localStorage.setItem("bookmart_token", data.token);

        return { success: true };
      }

      return {
        success: false,
        error: data.error || "Login failed"
      };

    } catch (error) {
      console.error("Login error:", error);
      return {
        success: false,
        error: "Failed to connect to server"
      };
    }
  };

  // ===============================
  // LOGOUT
  // ===============================
  const logout = () => {
    setUser(null);
    localStorage.removeItem("bookmart_user");
    // localStorage.removeItem("bookmart_token");
  };

  // ===============================
  // UPDATE PROFILE
  // ===============================
  const updateProfile = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem("bookmart_user", JSON.stringify(updatedUser));
  };

  // ===============================
  // CONTEXT VALUE
  // ===============================
  const value = {
    user,
    register,
    login,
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
