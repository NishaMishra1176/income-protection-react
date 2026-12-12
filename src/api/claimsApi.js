import axios from 'axios';
import { MOCK_CLAIMS } from '../data/mockData';

const GATEWAY_URL =
  localStorage.getItem('api_target_url') ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8080';
const DIRECT_CLAIMS_URL =
  import.meta.env.VITE_CLAIMS_API_URL || 'http://localhost:8083';

// Remember if API Gateway failed network/CORS in this session so subsequent calls route directly to :8083
let preferDirectClaimsService = false;

const gatewayClaimsClient = axios.create({
  baseURL: GATEWAY_URL,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

const directClaimsClient = axios.create({
  baseURL: DIRECT_CLAIMS_URL,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

const prepareRequest = (config) => {
  const token = localStorage.getItem('token');
  if (token && !token.startsWith('DEMO_JWT_')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else if (!config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
};

gatewayClaimsClient.interceptors.request.use(prepareRequest);
directClaimsClient.interceptors.request.use(prepareRequest);

const isNetworkFailure = (err) =>
  !err?.response &&
  (err?.code === 'ECONNABORTED' ||
    err?.message?.includes('Network Error') ||
    err?.message?.includes('ERR_CONNECTION_REFUSED'));

async function callClaimsApi(fn) {
  if (preferDirectClaimsService) {
    return fn(directClaimsClient);
  }
  try {
    return await fn(gatewayClaimsClient);
  } catch (err) {
    const status = err?.response?.status;
    if (isNetworkFailure(err) || status === 404 || status === 502 || status === 503) {
      preferDirectClaimsService = true;
      return fn(directClaimsClient);
    }
    throw err;
  }
}

const unwrap = (response) => response?.data?.data ?? response?.data;

// ==========================================
// ENUMS FROM CLAIMS AI SWAGGER (:8083)
// ==========================================

export const CLAIM_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'DOCUMENTS_REQUIRED',
  'AI_ASSESSED',
  'APPROVED',
  'REJECTED',
  'PAYMENT_PENDING',
  'PAID',
];

export const MANDATORY_DOCUMENT_TYPES = [
  'TERMINATION_LETTER',
  'SALARY_SLIP',
  'IDENTITY_PROOF',
];

export const DOCUMENT_TYPES = [
  { value: 'TERMINATION_LETTER', label: 'Termination / Relieving Letter', mandatory: true },
  { value: 'SALARY_SLIP', label: 'Recent Salary Slip', mandatory: true },
  { value: 'IDENTITY_PROOF', label: 'Government Identity Proof', mandatory: true },
  { value: 'BANK_STATEMENT', label: 'Bank Statement', mandatory: false },
  { value: 'MEDICAL_CERTIFICATE', label: 'Medical Certificate', mandatory: false },
  { value: 'OTHER', label: 'Other Supporting Proof', mandatory: false },
];

export const DOCUMENT_VERIFICATION_STATUSES = [
  'PENDING',
  'VERIFIED',
  'REJECTED',
  'SUSPICIOUS',
  'UNREADABLE',
];

export const RISK_LEVELS = ['LOW', 'MEDIUM', 'HIGH'];
export const ELIGIBILITY_STATUSES = ['ELIGIBLE', 'INELIGIBLE', 'CONDITIONAL'];
export const ASSESSMENT_RECOMMENDATIONS = [
  'RECOMMEND_APPROVAL',
  'RECOMMEND_REJECTION',
  'REQUIRE_MORE_INFO',
  'MANUAL_INVESTIGATION',
];

export const getClaimStatusBadgeClass = (status) => {
  switch ((status || '').toUpperCase()) {
    case 'APPROVED':
    case 'PAID':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'REJECTED':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'AI_ASSESSED':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    case 'DOCUMENTS_REQUIRED':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'PAYMENT_PENDING':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'UNDER_REVIEW':
    case 'SUBMITTED':
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200';
  }
};

export const getDocVerificationBadgeClass = (status) => {
  switch ((status || '').toUpperCase()) {
    case 'VERIFIED':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'SUSPICIOUS':
    case 'REJECTED':
    case 'UNREADABLE':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'PENDING':
    default:
      return 'bg-amber-50 text-amber-700 border-amber-200';
  }
};

export const getRiskBadgeClass = (riskLevel, darkSurface = false) => {
  const r = (riskLevel || '').toUpperCase();
  if (darkSurface) {
    if (r === 'LOW') return 'text-emerald-400';
    if (r === 'MEDIUM') return 'text-amber-300';
    if (r === 'HIGH') return 'text-rose-400';
    return 'text-slate-300';
  }
  if (r === 'LOW') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
  if (r === 'MEDIUM') return 'bg-amber-100 text-amber-800 border-amber-300';
  if (r === 'HIGH') return 'bg-rose-100 text-rose-800 border-rose-300';
  return 'bg-slate-100 text-slate-600 border-slate-200';
};

export const getRecommendationBadgeClass = (rec, darkSurface = false) => {
  const r = (rec || '').toUpperCase();
  if (darkSurface) {
    if (r === 'RECOMMEND_APPROVAL') return 'text-emerald-400';
    if (r === 'RECOMMEND_REJECTION') return 'text-rose-400';
    if (r === 'REQUIRE_MORE_INFO') return 'text-amber-300';
    return 'text-orange-300';
  }
  if (r === 'RECOMMEND_APPROVAL') return 'bg-emerald-100/80 text-emerald-800 border-emerald-200';
  if (r === 'RECOMMEND_REJECTION') return 'bg-rose-100/80 text-rose-800 border-rose-200';
  if (r === 'REQUIRE_MORE_INFO') return 'bg-amber-100/80 text-amber-800 border-amber-200';
  return 'bg-orange-100/80 text-orange-800 border-orange-200';
};

export const getEligibilityColorClass = (eligibility, darkSurface = false) => {
  const e = (eligibility || '').toUpperCase();
  if (darkSurface) {
    if (e === 'ELIGIBLE') return 'text-teal-300';
    if (e === 'INELIGIBLE') return 'text-rose-400';
    return 'text-amber-300';
  }
  if (e === 'ELIGIBLE') return 'text-emerald-700';
  if (e === 'INELIGIBLE') return 'text-rose-700';
  return 'text-amber-700';
};

export const claimsApi = {
  // ==========================================
  // USER / CLAIMANT ENDPOINTS
  // ==========================================

  /**
   * POST /api/v1/claims
   */
  submitClaim: async (claimData) => {
    const response = await callClaimsApi((c) =>
      c.post('/api/v1/claims', {
        userId: claimData.userId ? Number(claimData.userId) : null,
        userName: claimData.userName,
        userEmail: claimData.userEmail,
        userPolicyId: claimData.userPolicyId ? Number(claimData.userPolicyId) : null,
        policyName: claimData.policyName || 'Income Protection Standard',
        claimAmount: Number(claimData.claimAmount),
        reason: claimData.reason || 'Involuntary contract termination',
        incidentDate: claimData.incidentDate || null,
      })
    );
    return {
      data: unwrap(response),
      message: response?.data?.message,
      isMock: false,
    };
  },

  /**
   * GET /api/v1/claims/my-claims?status=...
   */
  getMyClaims: async (status = null, userId = null) => {
    try {
      const params = status && status !== 'ALL' ? { status } : {};
      const response = await callClaimsApi((c) =>
        c.get('/api/v1/claims/my-claims', { params })
      );
      const list = unwrap(response);
      if (Array.isArray(list) && list.length > 0) {
        return { data: list, isMock: false };
      }
      if (userId && (!status || status === 'ALL')) {
        try {
          const userRes = await callClaimsApi((c) =>
            c.get(`/api/v1/claims/user/${userId}`)
          );
          const uList = unwrap(userRes);
          if (Array.isArray(uList) && uList.length > 0) {
            return { data: uList, isMock: false };
          }
        } catch {
          // ignore fallback miss
        }
      }
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      if (userId) {
        try {
          const userRes = await callClaimsApi((c) =>
            c.get(`/api/v1/claims/user/${userId}`)
          );
          const uList = unwrap(userRes);
          if (Array.isArray(uList)) {
            return { data: uList, isMock: false };
          }
        } catch {
          // continue
        }
      }
      if (isNetworkFailure(err)) {
        return { data: MOCK_CLAIMS, isMock: true, error: 'Claims AI Service offline' };
      }
      throw err;
    }
  },

  /**
   * GET /api/v1/claims/user/{userId}
   */
  getClaimsByUserId: async (userId) => {
    try {
      const response = await callClaimsApi((c) =>
        c.get(`/api/v1/claims/user/${userId}`)
      );
      const list = unwrap(response);
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      if (isNetworkFailure(err)) {
        return { data: MOCK_CLAIMS, isMock: true };
      }
      throw err;
    }
  },

  /**
   * GET /api/v1/claims/{id}
   */
  getClaimById: async (id) => {
    try {
      const response = await callClaimsApi((c) => c.get(`/api/v1/claims/${id}`));
      return { data: unwrap(response), isMock: false };
    } catch (err) {
      if (isNetworkFailure(err)) {
        const found = MOCK_CLAIMS.find((c) => String(c.id) === String(id)) || MOCK_CLAIMS[0];
        return { data: found, isMock: true };
      }
      throw err;
    }
  },

  /**
   * GET /api/v1/claims/number/{claimNumber}
   */
  getClaimByNumber: async (claimNumber) => {
    const response = await callClaimsApi((c) =>
      c.get(`/api/v1/claims/number/${encodeURIComponent(claimNumber.trim())}`)
    );
    return unwrap(response);
  },

  /**
   * POST /api/v1/claims/{id}/documents (multipart/form-data: documentType + file, max 20MB)
   */
  uploadDocument: async (claimId, documentType, file) => {
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('file', file);

    const response = await callClaimsApi((c) =>
      c.post(`/api/v1/claims/${claimId}/documents`, formData)
    );
    return unwrap(response);
  },

  /**
   * GET /api/v1/claims/{id}/documents
   */
  getClaimDocuments: async (claimId) => {
    const response = await callClaimsApi((c) =>
      c.get(`/api/v1/claims/${claimId}/documents`)
    );
    return unwrap(response) ?? [];
  },

  getDocuments: async (claimId) => claimsApi.getClaimDocuments(claimId),

  /**
   * GET /api/v1/claims/{id}/documents/{documentId}/download
   */
  downloadDocument: async (claimId, documentId, fileName = 'document.pdf') => {
    const response = await callClaimsApi((c) =>
      c.get(`/api/v1/claims/${claimId}/documents/${documentId}/download`, {
        responseType: 'blob',
      })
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
   * GET /api/v1/claims/{id}/tracking (and /history alias)
   */
  getClaimTimeline: async (claimId) => {
    const response = await callClaimsApi((c) =>
      c.get(`/api/v1/claims/${claimId}/tracking`)
    );
    return unwrap(response) ?? [];
  },

  getClaimHistory: async (claimId) => {
    const response = await callClaimsApi((c) =>
      c.get(`/api/v1/claims/${claimId}/history`)
    );
    return unwrap(response) ?? [];
  },

  // ==========================================
  // ADMIN ENDPOINTS (ROLE_ADMIN)
  // ==========================================

  /**
   * GET /api/v1/claims?status=&keyword=
   */
  getAllClaims: async (status = null, keyword = null) => {
    try {
      const params = {};
      if (status && status !== 'ALL') params.status = status;
      if (keyword && keyword.trim()) params.keyword = keyword.trim();

      const response = await callClaimsApi((c) => c.get('/api/v1/claims', { params }));
      const list = unwrap(response);
      return { data: Array.isArray(list) ? list : [], isMock: false };
    } catch (err) {
      if (isNetworkFailure(err)) {
        return { data: MOCK_CLAIMS, isMock: true };
      }
      throw err;
    }
  },

  /**
   * GET /api/v1/claims/admin/all?status=&keyword=
   */
  getAdminClaimsAll: async (status = null, keyword = null) => {
    const params = {};
    if (status && status !== 'ALL') params.status = status;
    if (keyword && keyword.trim()) params.keyword = keyword.trim();
    const response = await callClaimsApi((c) =>
      c.get('/api/v1/claims/admin/all', { params })
    );
    const list = unwrap(response);
    return { data: Array.isArray(list) ? list : [], isMock: false };
  },

  /**
   * PUT /api/v1/claims/{id}/approve
   */
  approveClaim: async (
    claimId,
    remarks = 'All documents verified.',
    approvedAmount = null
  ) => {
    const payload = {
      adminRemarks: remarks,
      approvedAmount:
        approvedAmount !== null && approvedAmount !== '' && Number(approvedAmount) > 0
          ? Number(approvedAmount)
          : null,
    };
    const response = await callClaimsApi((c) =>
      c.put(`/api/v1/claims/${claimId}/approve`, payload)
    );
    return unwrap(response);
  },

  /**
   * PUT /api/v1/claims/{id}/reject
   */
  rejectClaim: async (claimId, remarks = 'Claim does not satisfy policy criteria.') => {
    const payload = {
      adminRemarks: remarks,
      rejectionReason: remarks,
    };
    const response = await callClaimsApi((c) =>
      c.put(`/api/v1/claims/${claimId}/reject`, payload)
    );
    return unwrap(response);
  },

  /**
   * PUT /api/v1/claims/{id}/request-documents
   */
  requestAdditionalDocuments: async (claimId, remarks) => {
    const payload = {
      adminRemarks: remarks,
      requestedDocuments: remarks,
    };
    const response = await callClaimsApi((c) =>
      c.put(`/api/v1/claims/${claimId}/request-documents`, payload)
    );
    return unwrap(response);
  },

  /**
   * PUT /api/v1/claims/{id}/status
   */
  updateClaimStatus: async (claimId, status, adminRemarks = '') => {
    const payload = {
      status,
      adminRemarks: adminRemarks || undefined,
    };
    const response = await callClaimsApi((c) =>
      c.put(`/api/v1/claims/${claimId}/status`, payload)
    );
    return unwrap(response);
  },

  /**
   * PATCH /api/v1/claims/{id}/status
   */
  patchClaimStatus: async (claimId, status, adminRemarks = '') => {
    const payload = {
      status,
      adminRemarks: adminRemarks || undefined,
    };
    const response = await callClaimsApi((c) =>
      c.patch(`/api/v1/claims/${claimId}/status`, payload)
    );
    return unwrap(response);
  },

  /**
   * PUT /api/v1/claims/{id}/payout
   */
  initiatePayout: async (claimId, payoutData = {}) => {
    const payload = {
      payoutAmount:
        payoutData.payoutAmount !== undefined && payoutData.payoutAmount !== ''
          ? Number(payoutData.payoutAmount)
          : null,
      paymentMethod: payoutData.paymentMethod || 'BANK_TRANSFER',
      payoutReference: payoutData.payoutReference?.trim() || null,
      remarks: payoutData.remarks?.trim() || null,
    };
    const response = await callClaimsApi((c) =>
      c.put(`/api/v1/claims/${claimId}/payout`, payload)
    );
    return unwrap(response);
  },

  /**
   * PUT /api/v1/claims/{id}/mark-paid
   */
  completePayout: async (claimId, payoutData = {}) => {
    const payload = {
      payoutAmount:
        payoutData.payoutAmount !== undefined && payoutData.payoutAmount !== ''
          ? Number(payoutData.payoutAmount)
          : null,
      paymentMethod: payoutData.paymentMethod || 'BANK_TRANSFER',
      payoutReference: payoutData.payoutReference?.trim() || null,
      remarks: payoutData.remarks?.trim() || null,
    };
    const response = await callClaimsApi((c) =>
      c.put(`/api/v1/claims/${claimId}/mark-paid`, payload)
    );
    return unwrap(response);
  },

  /**
   * GET /api/v1/claims/admin/integrations
   */
  getAdminIntegrations: async () => {
    const response = await callClaimsApi((c) =>
      c.get('/api/v1/claims/admin/integrations')
    );
    return unwrap(response);
  },

  getHealth: async () => {
    try {
      const response = await directClaimsClient.get('/actuator/health', { timeout: 3000 });
      return response.data;
    } catch {
      const response = await gatewayClaimsClient.get('/actuator/health', { timeout: 3000 });
      return response.data;
    }
  },

  // ==========================================
  // AI VERIFICATION & RISK ASSESSMENT
  // ==========================================

  /**
   * POST /api/v1/ai/verify-documents/{claimId}
   */
  runAiVerification: async (claimId) => {
    const response = await callClaimsApi((c) =>
      c.post(`/api/v1/ai/verify-documents/${claimId}`)
    );
    return unwrap(response);
  },

  /**
   * POST /api/v1/ai/assess-claim/{claimId}
   */
  runAiAssessment: async (claimId) => {
    const response = await callClaimsApi((c) =>
      c.post(`/api/v1/ai/assess-claim/${claimId}`)
    );
    return unwrap(response);
  },

  /**
   * GET /api/v1/ai/assessment/{claimId}
   */
  getAiAssessment: async (claimId) => {
    const response = await callClaimsApi((c) =>
      c.get(`/api/v1/ai/assessment/${claimId}`)
    );
    return unwrap(response);
  },

  /**
   * GET /api/v1/ai/verification-report/{claimId}
   */
  getAiVerificationReport: async (claimId) => {
    const response = await callClaimsApi((c) =>
      c.get(`/api/v1/ai/verification-report/${claimId}`)
    );
    return unwrap(response);
  },
};

export default claimsApi;
