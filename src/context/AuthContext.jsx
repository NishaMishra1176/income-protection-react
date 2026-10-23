import React, { createContext, useContext, useState, useEffect } from 'react';
import authApi from '../api/authApi';
import { MOCK_USER } from '../data/mockData';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isDemoUser, setIsDemoUser] = useState(localStorage.getItem('isDemoUser') === 'true');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const isDemo = localStorage.getItem('isDemoUser') === 'true';

      if (!storedToken) {
        setLoading(false);
        return;
      }

      if (isDemo) {
        const storedUserData = localStorage.getItem('userData');
        setUser(storedUserData ? JSON.parse(storedUserData) : MOCK_USER);
        setIsDemoUser(true);
        setLoading(false);
        return;
      }

      try {
        // Attempt to validate real backend token
        const response = await authApi.getCurrentUser();
        if (response?.data) {
          setUser(response.data);
        } else {
          // If structure is different or token invalid
          setUser({ username: localStorage.getItem('username') || 'User' });
        }
      } catch (err) {
        console.warn('Backend token verification failed or gateway offline:', err.message);
        // Do not silently substitute data if token expired, ask user to re-login
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  /**
   * Real backend login via API Gateway
   */
  const login = async (usernameOrEmail, password) => {
    setAuthError(null);
    try {
      const res = await authApi.login({ usernameOrEmail, password });
      // The backend returns ApiResponse<AuthResponse>
      // res.data contains { accessToken, tokenType, expiresIn, userId, username, email, roles }
      const authData = res.data || res;
      const accessToken = authData.accessToken || authData.token;

      if (!accessToken) {
        throw new Error('Authentication response did not contain an access token.');
      }

      localStorage.setItem('token', accessToken);
      localStorage.setItem('isDemoUser', 'false');
      localStorage.setItem('username', authData.username || usernameOrEmail);

      const userInfo = {
        id: authData.userId,
        username: authData.username || usernameOrEmail,
        email: authData.email || '',
        roles: authData.roles || ['ROLE_USER'],
      };

      localStorage.setItem('userData', JSON.stringify(userInfo));
      setToken(accessToken);
      setUser(userInfo);
      setIsDemoUser(false);
      return { success: true, data: authData };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Authentication failed. Please verify credentials or ensure API Gateway (port 8080) is running.';
      setAuthError(message);
      return { success: false, error: message };
    }
  };

  /**
   * Real backend register via API Gateway
   */
  const register = async (formData) => {
    setAuthError(null);
    try {
      const res = await authApi.register(formData);
      const authData = res.data || res;
      const accessToken = authData.accessToken || authData.token;

      if (accessToken) {
        localStorage.setItem('token', accessToken);
        localStorage.setItem('isDemoUser', 'false');
        setToken(accessToken);
        const userInfo = {
          id: authData.userId,
          username: authData.username || formData.username,
          email: authData.email || formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          roles: authData.roles || ['ROLE_USER'],
        };
        localStorage.setItem('userData', JSON.stringify(userInfo));
        setUser(userInfo);
        setIsDemoUser(false);
      }
      return { success: true, message: res.message || 'User registered successfully!' };
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please check your details or check if API Gateway is running.';
      setAuthError(message);
      return { success: false, error: message };
    }
  };

  /**
   * One-click demo login for academic presentations and evaluation
   */
  const demoLogin = () => {
    const demoToken = 'DEMO_JWT_SIMULATION_TOKEN_' + Date.now();
    localStorage.setItem('token', demoToken);
    localStorage.setItem('isDemoUser', 'true');
    localStorage.setItem('userData', JSON.stringify(MOCK_USER));
    setToken(demoToken);
    setUser(MOCK_USER);
    setIsDemoUser(true);
    setAuthError(null);
    return { success: true };
  };

  /**
   * Logout user
   */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isDemoUser');
    localStorage.removeItem('userData');
    localStorage.removeItem('username');
    setToken(null);
    setUser(null);
    setIsDemoUser(false);
    setAuthError(null);
  };

  const updateUserProfile = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      localStorage.setItem('userData', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isDemoUser,
        loading,
        authError,
        login,
        register,
        demoLogin,
        logout,
        updateUserProfile,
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

export default AuthContext;
