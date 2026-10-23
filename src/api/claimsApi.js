import axiosClient from './axiosClient';
import { MOCK_CLAIMS } from '../data/mockData';

export const claimsApi = {
  /**
   * Submit a new income protection claim
   * @param {Object} claimData - { policyId, jobLossDate, reason, description, claimedAmount }
   */
  submitClaim: async (claimData) => {
    try {
      const response = await axiosClient.post('/api/v1/claims', claimData);
      return { data: response.data, isMock: false };
    } catch {
      const newClaim = {
        id: `CLM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        policyId: claimData.policyId || 'POL-2026-8812',
        planName: claimData.planName || 'Plus Professional Guard',
        claimType: claimData.reason || 'Corporate Restructuring / Layoff',
        jobLossDate: claimData.jobLossDate || new Date().toISOString().split('T')[0],
        submissionDate: new Date().toISOString().split('T')[0],
        claimedAmount: Number(claimData.claimedAmount) || 50000,
        approvedAmount: null,
        status: 'Submitted',
        reasonDescription: claimData.description || 'Involuntary job termination due to organizational changes.',
        documents: claimData.documents || [
          { name: 'Layoff_Notice_Letter.pdf', size: '1.4 MB', verified: false },
        ],
        timeline: [
          { step: 'Claim Submitted', date: 'Just now', status: 'completed', note: 'Claim received via portal' },
          { step: 'AI Document Parsing', date: 'Pending queue', status: 'in-progress', note: 'Awaiting OCR verification' },
          { step: 'Eligibility & Waiting Period Check', date: 'Upcoming', status: 'pending', note: 'System criteria verification' },
          { step: 'Underwriter Review', date: 'Upcoming', status: 'pending', note: 'Claims adjudicator sign-off' },
          { step: 'Final Disbursement', date: 'Pending', status: 'pending', note: 'Disbursement to registered account' },
        ],
      };
      return { data: newClaim, isMock: true };
    }
  },

  /**
   * Get all claims for the user
   */
  getClaimHistory: async (userId) => {
    try {
      const url = userId ? `/api/v1/claims/user/${userId}` : '/api/v1/claims';
      const response = await axiosClient.get(url);
      return { data: response.data, isMock: false };
    } catch {
      return { data: MOCK_CLAIMS, isMock: true };
    }
  },

  /**
   * Get single claim details
   */
  getClaimById: async (id) => {
    try {
      const response = await axiosClient.get(`/api/v1/claims/${id}`);
      return { data: response.data, isMock: false };
    } catch {
      const found = MOCK_CLAIMS.find((c) => c.id === id) || MOCK_CLAIMS[0];
      return { data: found, isMock: true };
    }
  },

  /**
   * Upload supporting document for claim
   */
  uploadDocument: async (claimId, formData) => {
    try {
      const response = await axiosClient.post(`/api/v1/claims/${claimId}/documents`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return { data: response.data, isMock: false };
    } catch {
      return {
        data: { message: 'Document upload simulated successfully in academic demo mode.' },
        isMock: true,
      };
    }
  },
};

export default claimsApi;
