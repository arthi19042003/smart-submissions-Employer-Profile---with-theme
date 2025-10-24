import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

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
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        console.log("AuthContext: Initial load - User state initialized from localStorage.");
      } catch (error) {
        console.error("AuthContext: Error parsing user data from localStorage", error);
        // Clear potentially corrupted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete axios.defaults.headers.common['Authorization'];
      }
    } else {
       console.log("AuthContext: Initial load - No token or user data found in localStorage.");
    }
    setLoading(false);
  }, []);

  const register = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/register', { email, password });
      const { token, user: registeredUser } = response.data; // Renamed to avoid confusion

      if (!registeredUser || !registeredUser._id || !registeredUser.email) {
          console.error("AuthContext (Register): Invalid user data received from server.", registeredUser);
          return { success: false, error: 'Received invalid user data after registration.' };
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(registeredUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(registeredUser);
      console.log("AuthContext (Register): Registration successful, user state updated.");
      return { success: true };
    } catch (error) {
      console.error("AuthContext (Register): Registration failed.", error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      const { token, user: loggedInUser } = response.data; // Renamed to avoid confusion

      if (!loggedInUser || !loggedInUser._id || !loggedInUser.email) {
          console.error("AuthContext (Login): Invalid user data received from server.", loggedInUser);
          return { success: false, error: 'Received invalid user data after login.' };
      }

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(loggedInUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(loggedInUser);
      console.log("AuthContext (Login): Login successful, user state updated.");
      return { success: true };
    } catch (error) {
       console.error("AuthContext (Login): Login failed.", error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    console.log("AuthContext (Logout): User logged out, state cleared.");
  };

  const updateUser = (userData) => {
    // --- Debugging additions ---
    console.log("AuthContext (updateUser): Received data:", userData);
    // Basic validation to ensure we have a valid user object
    if (!userData || typeof userData !== 'object' || !userData._id || !userData.email) {
      console.error("AuthContext (updateUser): Invalid or incomplete user data received. Aborting state update.", userData);
      // Optional: Force logout if data is critically wrong, which might cause the redirect.
      // Consider if this is desired behavior or if just preventing the update is better.
      // logout();
      return; // Stop the update if data is invalid
    }
    // --- End debugging additions ---

    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    console.log("AuthContext (updateUser): User state and localStorage successfully updated.");
  };

  const value = {
    user,
    loading,
    register,
    login,
    logout,
    updateUser
  };

  // Added console log to see when provider renders and its state
  console.log("AuthContext Provider rendering:", { loading, user: !!user });

  return <AuthContext.Provider value={value}>{!loading ? children : <div className="loading">Initializing...</div>}</AuthContext.Provider>;
};