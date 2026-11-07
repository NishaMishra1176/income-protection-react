import axiosClient from './axiosClient';

export const authApi = {
  /**
   * Register a new user in Spring Boot User & Policy Service
   * @param {Object} data - { username, email, password, firstName, lastName, phoneNumber }
   */
  register: async (data) => {
    const response = await axiosClient.post('/api/v1/auth/register', data);
    return response.data;
  },

  /**
   * Authenticate user with username/email and password
   * @param {Object} credentials - { usernameOrEmail, password }
   */
  login: async (credentials) => {
    const response = await axiosClient.post('/api/v1/auth/login', credentials);
    return response.data;
  },

  /**
   * Validate token against gateway/auth service
   */
  validateToken: async () => {
    const response = await axiosClient.get('/api/v1/auth/validate');
    return response.data;
  },

  /**
   * Get current authenticated user profile
   */
  getCurrentUser: async () => {
    const response = await axiosClient.get('/api/v1/auth/me');
    return response.data;
  },

  /**
   * Request a password reset link
   * @param {string} emailOrUsername
   */
  forgotPassword: async (emailOrUsername) => {
    const response = await axiosClient.post('/api/v1/auth/forgot-password', { emailOrUsername });
    return response.data;
  },

  /**
   * Reset password with verified token
   * @param {Object} data - { token, newPassword, confirmPassword }
   */
  resetPassword: async (data) => {
    const response = await axiosClient.post('/api/v1/auth/reset-password', data);
    return response.data;
  },

  /**
   * Verify if a reset token is valid and not expired
   * @param {string} token
   */
  verifyResetToken: async (token) => {
    const response = await axiosClient.get(`/api/v1/auth/verify-reset-token?token=${encodeURIComponent(token)}`);
    return response.data;
  },
};

export default authApi;
