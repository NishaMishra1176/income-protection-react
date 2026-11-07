import axiosClient from './axiosClient';
import { MOCK_CLAIMS } from '../data/mockData';

export const claimsApi = {
  // ==========================================
  // USER CLAIM ENDPOINTS
  // ==========================================

  /**
   * Submit a new income protection claim
   * POST /api/v1/claims (via API Gateway :8080 -> Claims AI Service :8083)
   * @param {Object} claimData - { userId, userName, userEmail, userPolicyId, policyName, claimAmount, reason, incidentDate }
   */
  submitClaim: async (claimData) => {
    try {
      const response = await axiosClient.post('/api/v1/claims', {
        userId: claimData.userId ? Number(claimData.userId) : null,
        userName: claimData.userName,
        userEmail: claimData.userEmail,
        userPolicyId: claimData.userPolicyId ? Number(claimData.userPolicyId) : null,
        policyName: claimData.policyName || 'Income Protection Policy',
        claimAmount: Number(claimData.claimAmount),
        reason: claimData.reason || 'Involuntary employment termination',
        incidentDate: claimData.incidentDate,
      });
      const data = response.data?.data || response.data;
      return { data, isMock: false };
    } catch (err) {
      console.warn('submitClaim gateway notice:', err.message);
      throw err;
    }
  },

  /**
   * Retrieve all claims submitted by the currently logged-in user
   * GET /api/v1/claims/my-claims (with automatic fallback to /api/v1/claims/user/{userId})
   * @param {string} [status] - Optional filter (SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, etc.)
   * @param {number} [userId] - Optional fallback user ID
   */
  getMyClaims: async (status = null, userId = null) => {
    try {
      const params = status && status !== 'ALL' ? { status } : {};
      const response = await axiosClient.get('/api/v1/claims/my-claims', { params });
      let list = response.data?.data || response.data;
      if (Array.isArray(list) && list.length > 0) {
        return { data: list, isMock: false };
      }
      if (userId) {
        try {
          const userRes = await axiosClient.get(`/api/v1/claims/user/${userId}`);
          const uList = userRes.data?.data || userRes.data;
          if (Array.isArray(uList) && uList.length > 0) {
            return { data: uList, isMock: false };
          }
        } catch (e) {}
      }
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      console.warn('getMyClaims notice:', err.message);
      if (userId) {
        try {
          const userRes = await axiosClient.get(`/api/v1/claims/user/${userId}`);
          const uList = userRes.data?.data || userRes.data;
          if (Array.isArray(uList)) {
            return { data: uList, isMock: false };
          }
        } catch (e) {}
      }
      return { data: [], isMock: false, error: err.message };
    }
  },

  /**
   * Retrieve claims filed under a specific user ID
   * GET /api/v1/claims/user/{userId}
   */
  getClaimsByUserId: async (userId) => {
    try {
      const response = await axiosClient.get(`/api/v1/claims/user/${userId}`);
      const list = response.data?.data || response.data;
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      console.warn('getClaimsByUserId fallback notice:', err.message);
      return { data: MOCK_CLAIMS, isMock: true };
    }
  },

  /**
   * Retrieve complete claim details by ID (includes documents, assessment, and status history)
   * GET /api/v1/claims/{id}
   */
  getClaimById: async (id) => {
    try {
      const response = await axiosClient.get(`/api/v1/claims/${id}`);
      const data = response.data?.data || response.data;
      return { data, isMock: false };
    } catch (err) {
      console.warn('getClaimById fallback notice:', err.message);
      const found = MOCK_CLAIMS.find((c) => String(c.id) === String(id)) || MOCK_CLAIMS[0];
      return { data: found, isMock: true };
    }
  },

  /**
   * Retrieve claim by claim number (e.g. CLM-2026-001001)
   * GET /api/v1/claims/number/{claimNumber}
   */
  getClaimByNumber: async (claimNumber) => {
    const response = await axiosClient.get(`/api/v1/claims/number/${claimNumber}`);
    return response.data?.data || response.data;
  },

  /**
   * Upload supporting evidence file for a claim (TERMINATION_LETTER, SALARY_SLIP, IDENTITY_PROOF, etc.)
   * POST /api/v1/claims/{id}/documents (multipart/form-data)
   */
  uploadDocument: async (claimId, documentType, file) => {
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('file', file);

    const response = await axiosClient.post(`/api/v1/claims/${claimId}/documents`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data?.data || response.data;
  },

  /**
   * Retrieve document metadata attached to a specific claim
   * GET /api/v1/claims/{id}/documents
   */
  getClaimDocuments: async (claimId) => {
    const response = await axiosClient.get(`/api/v1/claims/${claimId}/documents`);
    return response.data?.data || response.data || [];
  },

  /**
   * Download a supporting document file
   * GET /api/v1/claims/{id}/documents/{documentId}/download
   */
  downloadDocument: async (claimId, documentId, fileName = 'document.pdf') => {
    const response = await axiosClient.get(
      `/api/v1/claims/${claimId}/documents/${documentId}/download`,
      { responseType: 'blob' }
    );
    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    return true;
  },

  /**
   * Track claim status lifecycle timeline
   * GET /api/v1/claims/{id}/tracking
   */
  getClaimTimeline: async (claimId) => {
    const response = await axiosClient.get(`/api/v1/claims/${claimId}/tracking`);
    return response.data?.data || response.data || [];
  },

  // ==========================================
  // ADMIN ADJUDICATION ENDPOINTS
  // ==========================================

  /**
   * Retrieve all claims across the platform with optional status filter & search keyword (Admin)
   * GET /api/v1/claims
   */
  getAllClaims: async (status = null, keyword = null) => {
    try {
      const params = {};
      if (status && status !== 'ALL') params.status = status;
      if (keyword && keyword.trim()) params.keyword = keyword.trim();

      const response = await axiosClient.get('/api/v1/claims', { params });
      const list = response.data?.data || response.data;
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      console.warn('getAllClaims fallback notice:', err.message);
      return { data: MOCK_CLAIMS, isMock: true };
    }
  },

  /**
   * Approve an insurance claim (Admin)
   * PUT /api/v1/claims/{id}/approve
   */
  approveClaim: async (claimId, remarks = 'Claim verified and approved for benefit disbursement.', approvedAmount = null) => {
    const payload = {
      remarks,
      adminRemarks: remarks,
      approvedAmount,
    };
    const response = await axiosClient.put(`/api/v1/claims/${claimId}/approve`, payload);
    return response.data?.data || response.data;
  },

  /**
   * Reject an insurance claim (Admin)
   * PUT /api/v1/claims/{id}/reject
   */
  rejectClaim: async (claimId, remarks = 'Claim does not satisfy policy criteria.') => {
    const payload = {
      remarks,
      adminRemarks: remarks,
      rejectionReason: remarks,
    };
    const response = await axiosClient.put(`/api/v1/claims/${claimId}/reject`, payload);
    return response.data?.data || response.data;
  },

  /**
   * Request additional supporting documentation from claimant (Admin)
   * PUT /api/v1/claims/{id}/request-documents
   */
  requestAdditionalDocuments: async (claimId, remarks) => {
    const payload = {
      remarks,
      adminRemarks: remarks,
      requestedDocuments: remarks,
    };
    const response = await axiosClient.put(`/api/v1/claims/${claimId}/request-documents`, payload);
    return response.data?.data || response.data;
  },

  /**
   * Update claim status across lifecycle stages (Admin)
   * PUT /api/v1/claims/{id}/status
   */
  updateClaimStatus: async (claimId, status, remarks = '') => {
    const payload = {
      status,
      remarks,
      adminRemarks: remarks,
    };
    const response = await axiosClient.put(`/api/v1/claims/${claimId}/status`, payload);
    return response.data?.data || response.data;
  },

  // ==========================================
  // AI VERIFICATION & RISK ASSESSMENT ENDPOINTS
  // ==========================================

  /**
   * Execute AI Document Verification on a Claim
   * POST /api/v1/ai/verify-documents/{claimId}
   */
  runAiVerification: async (claimId) => {
    const response = await axiosClient.post(`/api/v1/ai/verify-documents/${claimId}`);
    return response.data?.data || response.data;
  },

  /**
   * Execute AI Claim Risk Assessment
   * POST /api/v1/ai/assess-claim/{claimId}
   */
  runAiAssessment: async (claimId) => {
    const response = await axiosClient.post(`/api/v1/ai/assess-claim/${claimId}`);
    return response.data?.data || response.data;
  },

  /**
   * Get existing AI Assessment for a Claim
   * GET /api/v1/ai/assessment/{claimId}
   */
  getAiAssessment: async (claimId) => {
    const response = await axiosClient.get(`/api/v1/ai/assessment/${claimId}`);
    return response.data?.data || response.data;
  },

  /**
   * Get Document Verification Report for a Claim
   * GET /api/v1/ai/verification-report/{claimId}
   */
  getAiVerificationReport: async (claimId) => {
    const response = await axiosClient.get(`/api/v1/ai/verification-report/${claimId}`);
    return response.data?.data || response.data;
  },
};

export default claimsApi;
