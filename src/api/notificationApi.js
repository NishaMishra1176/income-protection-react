import axiosClient from './axiosClient';
import { MOCK_NOTIFICATIONS } from '../data/mockData';

export const notificationApi = {
  /**
   * Get notifications for the current user
   */
  getNotifications: async () => {
    try {
      const response = await axiosClient.get('/api/v1/notifications');
      return { data: response.data, isMock: false };
    } catch {
      return { data: MOCK_NOTIFICATIONS, isMock: true };
    }
  },

  /**
   * Mark single notification as read
   */
  markAsRead: async (id) => {
    try {
      const response = await axiosClient.patch(`/api/v1/notifications/${id}/read`);
      return { data: response.data, isMock: false };
    } catch {
      return { data: { id, read: true }, isMock: true };
    }
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async () => {
    try {
      const response = await axiosClient.post('/api/v1/notifications/mark-all-read');
      return { data: response.data, isMock: false };
    } catch {
      return { data: { success: true }, isMock: true };
    }
  },
};

export default notificationApi;
