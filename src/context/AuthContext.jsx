import React, { createContext, useContext, useState, useEffect } from 'react';
import authApi from '../api/authApi';
import { MOCK_USER } from '../data/mockData';
import { getStoredApiBaseUrl, setStoredApiBaseUrl } from '../api/axiosClient';

const AuthContext = createContext(null);

const DEMO_ADMIN_USER = {
  id: 27,
  username: 'admin',
  email: 'admin@incomeprotection.com',
  firstName: 'System',
  lastName: 'Administrator',
  phoneNumber: '+91 98765 11111',
  roles: ['ROLE_USER', 'ROLE_ADMIN'],
  employment: {
    company: 'Income Protection Platform Admin Ops',
    designation: 'Principal Underwriting Lead',
    monthlySalary: 120000,
    experienceYears: 8,
    sector: 'Finance / Banking',
    employmentType: 'Permanent Staff',
    panNumber: 'ADMIN9999Z',
    uanNumber: '100111222333',
  },
  eligibility: {
    status: 'Eligible',
    score: 95,
    maxEligibleBenefit: 80000,
    waitingPeriodDays: 30,
    verificationStatus: 'Administrator Verified',
  },
};

// Retrieve local custom registered demo users from localStorage
const getLocalUsers = () => {
  try {
    const raw = localStorage.getItem('coverly_local_registered_users');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveLocalUser = (newUser) => {
  try {
    const users = getLocalUsers();
    const existingIdx = users.findIndex((u) => u.username === newUser.username || u.email === newUser.email);
    if (existingIdx >= 0) {
      users[existingIdx] = { ...users[existingIdx], ...newUser };
    } else {
      users.push(newUser);
    }
    localStorage.setItem('coverly_local_registered_users', JSON.stringify(users));
  } catch (e) {
    console.error('Failed to save local user to localStorage', e);
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isDemoUser, setIsDemoUser] = useState(localStorage.getItem('isDemoUser') === 'true');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [apiTarget, setApiTargetState] = useState(getStoredApiBaseUrl());

  const switchApiTarget = (url) => {
    setStoredApiBaseUrl(url);
    setApiTargetState(url);
  };

  // Helper to determine dashboard redirect path based on user roles
  // Prioritizes ROLE_ADMIN if user possesses both ROLE_USER and ROLE_ADMIN
  const getRedirectPathForRoles = (roles = []) => {
    const roleList = Array.isArray(roles) ? roles : Array.from(roles || []);
    if (roleList.includes('ROLE_ADMIN')) {
      return '/admin/dashboard';
    }
    return '/user/dashboard';
  };

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const isDemo = localStorage.getItem('isDemoUser') === 'true';

      if (!storedToken) {
        setLoading(false);
        return;
      }

      if (isDemo || storedToken.startsWith('DEMO_JWT_')) {
        const storedUserData = localStorage.getItem('userData');
        setUser(storedUserData ? JSON.parse(storedUserData) : MOCK_USER);
        setIsDemoUser(true);
        setLoading(false);
        return;
      }

      try {
        // Attempt to validate backend token via GET /api/v1/auth/me
        const response = await authApi.getCurrentUser();
        const userData = response?.data || response;
        if (userData && (userData.username || userData.userId || userData.id)) {
          const formattedUser = {
            id: userData.id || userData.userId,
            username: userData.username,
            email: userData.email,
            roles: userData.roles || ['ROLE_USER'],
            firstName: userData.firstName || userData.username,
            lastName: userData.lastName || '',
            phoneNumber: userData.phoneNumber || '',
          };
          setUser(formattedUser);
          localStorage.setItem('userData', JSON.stringify(formattedUser));
        } else {
          const storedUserData = localStorage.getItem('userData');
          if (storedUserData) {
            setUser(JSON.parse(storedUserData));
          }
        }
      } catch (err) {
        console.warn('Backend token verification error:', err.message);
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
          setUser(JSON.parse(storedUserData));
        } else {
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  /**
   * Smart login:
   * 1. Calls backend /api/v1/auth/login.
   * 2. Inspects roles (ROLE_ADMIN takes precedence over ROLE_USER).
   * 3. Fallback to offline store if backend is unreachable.
   */
  const login = async (usernameOrEmail, password) => {
    setAuthError(null);

    // 1. Try real backend
    try {
      const res = await authApi.login({ usernameOrEmail, password });
      // Backend returns ApiResponse: { success: true, message: "...", data: { accessToken, tokenType, userId, username, email, roles } }
      const authData = res.data || res;
      const accessToken = authData.accessToken || authData.token;

      if (accessToken) {
        const roles = Array.isArray(authData.roles)
          ? authData.roles
          : Array.from(authData.roles || ['ROLE_USER']);

        const redirectPath = getRedirectPathForRoles(roles);

        localStorage.setItem('token', accessToken);
        localStorage.setItem('isDemoUser', 'false');
        localStorage.setItem('username', authData.username || usernameOrEmail);

        const userInfo = {
          id: authData.userId || 27,
          username: authData.username || usernameOrEmail,
          email: authData.email || '',
          roles: roles,
          firstName: authData.firstName || authData.username || usernameOrEmail,
          lastName: authData.lastName || '',
        };

        localStorage.setItem('userData', JSON.stringify(userInfo));
        setToken(accessToken);
        setUser(userInfo);
        setIsDemoUser(false);

        return {
          success: true,
          isDemo: false,
          data: authData,
          user: userInfo,
          redirectPath: redirectPath,
          message: res.message || 'Authentication successful.',
        };
      }
    } catch (err) {
      const isConnectionRefused =
        err.code === 'ECONNABORTED' ||
        err.message?.includes('Network Error') ||
        err.message?.includes('ERR_CONNECTION_REFUSED') ||
        !err.response;

      const backendMessage = err.response?.data?.message || err.message;

      // 2. Fallback to Local Demo Store check if offline
      const localUsers = getLocalUsers();
      const matchedLocal = localUsers.find(
        (u) =>
          (u.username === usernameOrEmail || u.email === usernameOrEmail) &&
          (u.password === password || isConnectionRefused)
      );

      if (matchedLocal) {
        const demoToken = 'DEMO_JWT_' + Date.now();
        const redirectPath = getRedirectPathForRoles(matchedLocal.roles);
        localStorage.setItem('token', demoToken);
        localStorage.setItem('isDemoUser', 'true');
        localStorage.setItem('userData', JSON.stringify(matchedLocal));
        setToken(demoToken);
        setUser(matchedLocal);
        setIsDemoUser(true);
        return {
          success: true,
          isDemo: true,
          user: matchedLocal,
          redirectPath: redirectPath,
          message: 'Signed in via Offline Demo Account (Backend was unreachable).',
        };
      }

      // Predefined Admin fallback
      if (usernameOrEmail === 'admin' && (password === 'admin123' || isConnectionRefused)) {
        const demoToken = 'DEMO_JWT_ADMIN_' + Date.now();
        localStorage.setItem('token', demoToken);
        localStorage.setItem('isDemoUser', 'true');
        localStorage.setItem('userData', JSON.stringify(DEMO_ADMIN_USER));
        setToken(demoToken);
        setUser(DEMO_ADMIN_USER);
        setIsDemoUser(true);
        return {
          success: true,
          isDemo: true,
          user: DEMO_ADMIN_USER,
          redirectPath: '/admin/dashboard',
          message: 'Signed in as Administrator (Offline Demo Mode).',
        };
      }

      // Predefined Member fallback
      if (usernameOrEmail === 'nisha_mishra' || usernameOrEmail === 'nisha.mishra@example.com') {
        const demoToken = 'DEMO_JWT_MEMBER_' + Date.now();
        localStorage.setItem('token', demoToken);
        localStorage.setItem('isDemoUser', 'true');
        localStorage.setItem('userData', JSON.stringify(MOCK_USER));
        setToken(demoToken);
        setUser(MOCK_USER);
        setIsDemoUser(true);
        return {
          success: true,
          isDemo: true,
          user: MOCK_USER,
          redirectPath: '/user/dashboard',
          message: 'Signed in as Demo Salaried Member (Nisha Mishra).',
        };
      }

      const displayError = isConnectionRefused
        ? 'Could not connect to backend API (Port 8080/8081). Please ensure microservices are running.'
        : backendMessage || 'Authentication failed. Please verify credentials.';

      setAuthError(displayError);
      return { success: false, error: displayError, isNetworkError: isConnectionRefused };
    }
  };

  /**
   * Smart registration:
   * 1. Attempts backend register API.
   * 2. If backend succeeds, logs user in and redirects to user dashboard.
   */
  const register = async (formData) => {
    setAuthError(null);

    try {
      const res = await authApi.register(formData);
      const authData = res.data || res;
      const accessToken = authData.accessToken || authData.token;

      const roles = Array.isArray(authData.roles)
        ? authData.roles
        : ['ROLE_USER'];

      const redirectPath = getRedirectPathForRoles(roles);

      const userInfo = {
        id: authData.userId || Date.now(),
        username: authData.username || formData.username,
        email: authData.email || formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNumber: formData.phoneNumber,
        roles: roles,
      };

      saveLocalUser({ ...userInfo, password: formData.password });

      if (accessToken) {
        localStorage.setItem('token', accessToken);
        localStorage.setItem('isDemoUser', 'false');
        setToken(accessToken);
        localStorage.setItem('userData', JSON.stringify(userInfo));
        setUser(userInfo);
        setIsDemoUser(false);
      }

      return {
        success: true,
        isDemo: false,
        user: userInfo,
        redirectPath: redirectPath,
        message: res.message || 'User registered successfully in backend!',
      };
    } catch (err) {
      const isConnectionRefused =
        err.code === 'ECONNABORTED' ||
        err.message?.includes('Network Error') ||
        err.message?.includes('ERR_CONNECTION_REFUSED') ||
        !err.response;

      if (isConnectionRefused) {
        const localUser = {
          id: Math.floor(1000 + Math.random() * 9000),
          username: formData.username,
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phoneNumber: formData.phoneNumber || '+91 98765 00000',
          roles: ['ROLE_USER'],
          employment: {
            company: 'Tech Solutions India Pvt Ltd',
            designation: 'Software Professional',
            monthlySalary: 65000,
            experienceYears: 3,
            sector: 'IT / Software',
            employmentType: 'Full-time Permanent',
            panNumber: 'DEMOP1234K',
            uanNumber: '100888999000',
          },
          eligibility: {
            status: 'Eligible',
            score: 85,
            maxEligibleBenefit: 42000,
            waitingPeriodDays: 30,
            verificationStatus: 'Verified (Demo Mode)',
          },
        };

        saveLocalUser(localUser);

        const demoToken = 'DEMO_JWT_' + Date.now();
        localStorage.setItem('token', demoToken);
        localStorage.setItem('isDemoUser', 'true');
        localStorage.setItem('userData', JSON.stringify(localUser));
        setToken(demoToken);
        setUser(localUser);
        setIsDemoUser(true);

        return {
          success: true,
          isDemo: true,
          user: localUser,
          redirectPath: '/user/dashboard',
          message: 'Registered successfully in Offline Demo Mode (Backend service is offline).',
        };
      }

      const message =
        err.response?.data?.message || err.message || 'Registration failed. Please check inputs.';
      setAuthError(message);
      return { success: false, error: message };
    }
  };

  /**
   * One-click demo login (member or admin)
   */
  const demoLogin = (role = 'member') => {
    const selectedUser = role === 'admin' ? DEMO_ADMIN_USER : MOCK_USER;
    const demoToken = 'DEMO_JWT_' + role.toUpperCase() + '_' + Date.now();
    const redirectPath = role === 'admin' ? '/admin/dashboard' : '/user/dashboard';

    localStorage.setItem('token', demoToken);
    localStorage.setItem('isDemoUser', 'true');
    localStorage.setItem('userData', JSON.stringify(selectedUser));
    setToken(demoToken);
    setUser(selectedUser);
    setIsDemoUser(true);
    setAuthError(null);
    return { success: true, user: selectedUser, redirectPath };
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isDemoUser');
    localStorage.removeItem('userData');
    localStorage.removeItem('username');
    localStorage.removeItem('coverly_user_subscriptions');
    localStorage.removeItem('coverly_dynamic_policies');
    setToken(null);
    setUser(null);
    setIsDemoUser(false);
    setAuthError(null);
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('coverly_subscriptions_updated'));
  };

  const updateUserProfile = (updatedFields) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedFields };
      localStorage.setItem('userData', JSON.stringify(updated));
      return updated;
    });
  };

  const userRoles = user?.roles || [];
  const isAdmin = Array.isArray(userRoles) && userRoles.includes('ROLE_ADMIN');
  const isUser = Array.isArray(userRoles) && userRoles.includes('ROLE_USER');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isAdmin,
        isUser,
        roles: userRoles,
        isDemoUser,
        loading,
        authError,
        apiTarget,
        switchApiTarget,
        login,
        register,
        demoLogin,
        logout,
        updateUserProfile,
        getRedirectPathForRoles,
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
