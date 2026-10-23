import axiosClient from './axiosClient';

export const gatewayApi = {
  /**
   * Check API Gateway status
   */
  getStatus: async () => {
    try {
      const response = await axiosClient.get('/gateway/status');
      return { connected: true, data: response.data };
    } catch (error) {
      return { connected: false, error: error.message };
    }
  },

  /**
   * Check health of gateway and downstream microservices
   */
  getHealth: async () => {
    try {
      const response = await axiosClient.get('/gateway/health');
      return { connected: true, data: response.data };
    } catch (error) {
      return { connected: false, error: error.message };
    }
  },

  /**
   * Get configured gateway routes
   */
  getRoutes: async () => {
    try {
      const response = await axiosClient.get('/gateway/routes');
      return { connected: true, data: response.data };
    } catch (error) {
      return { connected: false, error: error.message };
    }
  },
};

export default gatewayApi;
