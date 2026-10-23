import axiosClient from './axiosClient';

export const userApi = {
  /**
   * Get user by ID
   * @param {number|string} id
   */
  getUserById: async (id) => {
    const response = await axiosClient.get(`/api/v1/users/${id}`);
    return response.data;
  },

  /**
   * Get user by username
   * @param {string} username
   */
  getUserByUsername: async (username) => {
    const response = await axiosClient.get(`/api/v1/users/username/${username}`);
    return response.data;
  },

  /**
   * Update profile details (firstName, lastName, phoneNumber)
   * @param {number|string} id
   * @param {Object} data - { firstName, lastName, phoneNumber }
   */
  updateProfile: async (id, data) => {
    const response = await axiosClient.put(`/api/v1/users/${id}`, data);
    return response.data;
  },

  /**
   * Change user password
   * @param {number|string} id
   * @param {Object} data - { currentPassword, newPassword, confirmPassword }
   */
  changePassword: async (id, data) => {
    const response = await axiosClient.put(`/api/v1/users/${id}/change-password`, data);
    return response.data;
  },
};

export default userApi;
