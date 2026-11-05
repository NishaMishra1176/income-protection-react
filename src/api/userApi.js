import axiosClient from './axiosClient';

export const userApi = {
  /**
   * List all registered users (Admin-only)
   * GET /api/v1/users
   */
  getAllUsers: async () => {
    const response = await axiosClient.get('/api/v1/users');
    const payload = response.data?.data || response.data;
    return Array.isArray(payload) ? payload : [];
  },

  /**
   * Get user details by primary database ID
   * GET /api/v1/users/{id}
   */
  getUserById: async (id) => {
    const response = await axiosClient.get(`/api/v1/users/${id}`);
    return response.data?.data || response.data;
  },

  /**
   * Get user by username
   * GET /api/v1/users/username/{username}
   */
  getUserByUsername: async (username) => {
    const response = await axiosClient.get(`/api/v1/users/username/${username}`);
    return response.data?.data || response.data;
  },

  /**
   * Update profile details (firstName, lastName, phoneNumber)
   * PUT /api/v1/users/{id}
   */
  updateProfile: async (id, data) => {
    const response = await axiosClient.put(`/api/v1/users/${id}`, data);
    return response.data?.data || response.data;
  },

  /**
   * Change user password
   * PUT /api/v1/users/{id}/change-password
   */
  changePassword: async (id, data) => {
    const response = await axiosClient.put(`/api/v1/users/${id}/change-password`, data);
    return response.data?.data || response.data;
  },

  /**
   * Delete user permanently (Admin-only)
   * DELETE /api/v1/users/{id}
   */
  deleteUser: async (id) => {
    const response = await axiosClient.delete(`/api/v1/users/${id}`);
    return response.data?.data || response.data;
  },
};

export default userApi;
