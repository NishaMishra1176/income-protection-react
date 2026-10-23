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
};

export default authApi;
