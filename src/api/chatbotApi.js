import axios from 'axios';

const GATEWAY_CHATBOT_URL =
  localStorage.getItem('chatbot_api_url') ||
  import.meta.env.VITE_CHATBOT_API_URL ||
  'http://localhost:8080';
const DIRECT_FASTAPI_URL =
  import.meta.env.VITE_CHATBOT_DIRECT_URL || 'http://127.0.0.1:8000';

// Remember if Gateway failed CORS/network in this session to avoid repeated console errors
let preferDirectFastApi = false;

const gatewayClient = axios.create({
  baseURL: GATEWAY_CHATBOT_URL,
  timeout: 25000,
  headers: {
    Accept: 'application/json',
  },
});

const directClient = axios.create({
  baseURL: DIRECT_FASTAPI_URL,
  timeout: 25000,
  headers: {
    Accept: 'application/json',
  },
});

export const getActiveSupportToken = () => {
  const supportToken = localStorage.getItem('support_token');
  const mainToken = localStorage.getItem('token');
  if (mainToken && !mainToken.startsWith('DEMO_JWT_')) {
    return mainToken;
  }
  if (supportToken && !supportToken.startsWith('DEMO_JWT_')) {
    return supportToken;
  }
  return null;
};

const attachJwtAndContentType = (config) => {
  const token = getActiveSupportToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else if (!config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
};

gatewayClient.interceptors.request.use(attachJwtAndContentType);
directClient.interceptors.request.use(attachJwtAndContentType);

async function requestWithFallback(fn) {
  if (preferDirectFastApi) {
    return fn(directClient);
  }
  try {
    return await fn(gatewayClient);
  } catch (err) {
    const status = err?.response?.status;
    if (!status || status === 404 || status === 502 || status === 503) {
      preferDirectFastApi = true;
      return fn(directClient);
    }
    throw err;
  }
}

/**
 * Localized fallback knowledge engine when the FastAPI server is offline
 * or user is browsing unauthenticated without a FastAPI session.
 */
export function generateFallbackResponse(userPrompt) {
  const q = (userPrompt || '').toLowerCase();

  if (
    q.includes('what is income protection') ||
    q.includes('income protection kya hai') ||
    (q.includes('what is') && q.includes('insurance'))
  ) {
    return (
      '**Income Protection Insurance (Micro-Income Shield)** provides a financial safety net designed to protect salaried and gig professionals against involuntary job loss.\n\n' +
      '### Key Highlights:\n' +
      '- **Monthly Cash Replacement**: Replaces 50% to 75% of your registered monthly income during involuntary layoffs or restructuring.\n' +
      '- **Tenure Coverage**: Payouts continue for 3 to 6 months while you transition to your next role.\n' +
      '- **Micro-Insurance Model**: Accessible monthly plans starting from ₹299/month with zero medical exams.'
    );
  }

  if (
    q.includes('how does my insurance policy work') ||
    q.includes('how does my policy work') ||
    q.includes('policy work')
  ) {
    return (
      '### How Your Income Protection Policy Works:\n\n' +
      '1. **Enrollment & KYC**: Choose a plan matching your salary and designate a nominee.\n' +
      '2. **Monthly Premium**: Maintain coverage via UPI, Card, Netbanking, or AutoPay.\n' +
      '3. **Waiting Period**: A standard 30-day waiting window applies before filing a claim.\n' +
      '4. **Claim Event**: Upload your relieving letter and payslips in **My Claims**.\n' +
      '5. **AI Adjudication & Payout**: Claims AI verifies documents and disburses monthly income directly to your bank.'
    );
  }

  if (q.includes('waiting period') || q.includes('bronze') || q.includes('starter')) {
    return (
      '### Waiting Period & Tier Guidelines:\n\n' +
      '- **Standard Waiting Period**: All Coverly protection tiers (including Starter / Bronze, Plus Guard, and Executive) carry a **30-day initial waiting period** from enrollment.\n' +
      '- **Coverage Activation**: Involuntary job loss occurring after day 30 is eligible for full monthly benefit payouts.'
    );
  }

  if (q.includes('premium') || q.includes('calculate') || q.includes('cost')) {
    return (
      '### Monthly Premium Guidelines:\n\n' +
      'Your monthly premium typically ranges between **1.2% and 2.8%** of your insured monthly payout.\n\n' +
      '| Insured Monthly Payout | Typical Premium / Month | Segment |\n' +
      '| :--- | :--- | :--- |\n' +
      '| **₹15,000 / month** | ₹299 | Starter / Gig Shield |\n' +
      '| **₹30,000 / month** | ₹599 | Comprehensive Family |\n' +
      '| **₹50,000+ / month** | ₹899 – ₹1,199 | Executive Safety |\n\n' +
      '💡 *Tip: Open the **Premium Calculator** to get an actuarial quote for your salary and sector.*'
    );
  }

  if (q.includes('apply') || q.includes('file claim') || q.includes('how to claim')) {
    return (
      '### Steps to File an Unemployment Claim:\n\n' +
      '1. Go to **My Claims** > **File a New Claim**.\n' +
      '2. Select your active subscribed policy and enter the incident date.\n' +
      '3. Upload your **Termination / Relieving Letter**, **Salary Slips**, and **Identity Proof**.\n' +
      '4. Submit to trigger automatic **Claims AI OCR Verification** and risk scoring.'
    );
  }

  if (q.includes('document') || q.includes('kya document')) {
    return (
      '### Required Documents for Claim Adjudication:\n\n' +
      '- **Termination / Relieving Letter**: Official notice citing downsizing, restructuring, or redundancy.\n' +
      '- **Recent Salary Slips**: Last 3 months’ payslips.\n' +
      '- **Identity Proof**: Aadhaar, PAN, or Passport.\n' +
      '- **Bank Statement**: Showing salary credit history.\n\n' +
      '⚠️ *Voluntary resignation or misconduct termination is excluded from coverage.*'
    );
  }

  if (q.includes('claim status') || q.includes('ai_assessed') || q.includes('track')) {
    return (
      '### Claim Lifecycle Statuses:\n\n' +
      '1. **SUBMITTED** → Initial intake recorded.\n' +
      '2. **AI_ASSESSED** → OCR & fraud-risk checks completed.\n' +
      '3. **DOCUMENTS_REQUIRED** → Additional evidence requested.\n' +
      '4. **APPROVED** → Cleared for disbursement.\n' +
      '5. **PAYMENT_PENDING / PAID** → Benefit transferred via UTR reference.'
    );
  }

  if (q.includes('fail') || q.includes('grace period') || q.includes('billing') || q.includes('payment')) {
    return (
      '### Billing & Failed Payment Grace Period:\n\n' +
      '- **7-Day Grace Period**: Coverage stays active for 7 days after a missed debit.\n' +
      '- **Manual Payment**: Click **Pay Premium** on your policy card or visit **Billing & Ledger** anytime to pay via Razorpay UPI/Card.'
    );
  }

  if (
    q.includes('namaste') ||
    q.includes('kaise ho') ||
    q.includes('hindi') ||
    q.includes('hinglish')
  ) {
    return (
      'नमस्ते! Ji bilkul, aap Hindi ya Hinglish me bhi sawaal pooch sakte hain.\n\n' +
      'Main aapki Coverly policy, monthly premium, claim filing, documents, aur payment status me madad kar sakta hoon. Batayein main kya help karoon?'
    );
  }

  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return 'Hello! I am Coverly’s Customer Support AI Assistant. Ask me anything about income protection plans, waiting periods, claim filing, documents, or billing.';
  }

  return (
    `I received your query: "${userPrompt}".\n\n` +
    'I can assist with:\n' +
    '- **Policies & Tiers**: Coverage limits, waiting periods, and eligibility.\n' +
    '- **Claims & OCR**: Filing steps, required documents, and status tracking.\n' +
    '- **Billing**: Monthly premiums, grace periods, and payment receipts.\n\n' +
    'Sign in to connect directly with the live **Gemini RAG Knowledge Base** (:8000) for personalized document-backed answers!'
  );
}

export const chatbotApi = {
  // ==========================================
  // CHAT APIs (app/routers/chat.py)
  // ==========================================

  /**
   * POST /api/v1/chat
   * Payload: { message, use_rag }
   * Response: { response, model, timestamp, rag_used, sources }
   */
  async sendMessage(message, { useRag = true, userName = '' } = {}) {
    const token = getActiveSupportToken();
    const cleanName = (userName || '').trim();
    if (token) {
      try {
        const payload = {
          message,
          use_rag: useRag,
        };
        if (cleanName) {
          payload.user_name = cleanName;
        }
        const response = await requestWithFallback((c) =>
          c.post('/api/v1/chat', payload)
        );
        if (response.data && response.data.response) {
          return {
            response: response.data.response,
            model: response.data.model || 'gemini-3.5-flash-lite',
            timestamp: response.data.timestamp || new Date().toISOString(),
            rag_used: Boolean(response.data.rag_used),
            sources: Array.isArray(response.data.sources) ? response.data.sources : [],
            source: 'fastapi_gemini',
          };
        }
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          return {
            response: generateFallbackResponse(message),
            model: 'Coverly Local Assistant (Sign in for live Gemini RAG)',
            timestamp: new Date().toISOString(),
            rag_used: false,
            sources: [],
            source: 'embedded_ai',
            authRequired: true,
          };
        }
        console.info('Chatbot backend fallback triggered:', err?.message);
      }
    }

    return {
      response: generateFallbackResponse(message),
      model: token
        ? 'Coverly Local Assistant (Backend Offline)'
        : 'Coverly Local Assistant (Guest Preview)',
      timestamp: new Date().toISOString(),
      rag_used: false,
      sources: [],
      source: 'embedded_ai',
      authRequired: !token,
    };
  },

  /**
   * GET /api/v1/chat/history?limit=50
   */
  async getChatHistory(limit = 50) {
    if (!getActiveSupportToken()) return [];
    try {
      const response = await requestWithFallback((c) =>
        c.get('/api/v1/chat/history', { params: { limit } })
      );
      return Array.isArray(response.data) ? response.data : [];
    } catch {
      return [];
    }
  },

  /**
   * DELETE /api/v1/chat/history
   */
  async clearChatHistory() {
    if (!getActiveSupportToken()) return true;
    try {
      const res = await requestWithFallback((c) => c.delete('/api/v1/chat/history'));
      return res.data || { status: 'success' };
    } catch {
      return true;
    }
  },

  // ==========================================
  // DOCUMENT & RAG APIs (app/routers/documents.py)
  // ==========================================

  /**
   * POST /api/v1/documents/upload (multipart/form-data)
   */
  async uploadDocument(file, { title = '', category = 'policy', replaceExisting = false } = {}) {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    if (category) formData.append('category', category);
    formData.append('replace_existing', String(Boolean(replaceExisting)));

    const res = await requestWithFallback((c) =>
      c.post('/api/v1/documents/upload', formData)
    );
    return res.data;
  },

  /**
   * GET /api/v1/documents
   */
  async listDocuments() {
    const res = await requestWithFallback((c) => c.get('/api/v1/documents'));
    return res.data;
  },

  /**
   * POST /api/v1/documents/search
   */
  async searchDocuments(query, { topK = 4, scoreThreshold = 0.5 } = {}) {
    const res = await requestWithFallback((c) =>
      c.post('/api/v1/documents/search', {
        query,
        top_k: topK,
        score_threshold: scoreThreshold,
      })
    );
    return res.data;
  },

  /**
   * DELETE /api/v1/documents/{document_id}
   */
  async deleteDocument(documentId) {
    const res = await requestWithFallback((c) =>
      c.delete(`/api/v1/documents/${documentId}`)
    );
    return res.data;
  },

  // ==========================================
  // HEALTH & GENERAL APIs (app/main.py)
  // ==========================================

  async checkHealth() {
    try {
      const res = await requestWithFallback((c) =>
        c.get('/api/v1/chat/health', { timeout: 3000 })
      );
      return res.status === 200;
    } catch {
      try {
        const rootRes = await directClient.get('/health', { timeout: 2500 });
        return rootRes.status === 200;
      } catch {
        return false;
      }
    }
  },

  async getDetailedHealth() {
    try {
      const res = await directClient.get('/health', { timeout: 3000 });
      return res.data;
    } catch {
      try {
        const chatHealth = await requestWithFallback((c) =>
          c.get('/api/v1/chat/health', { timeout: 3000 })
        );
        return chatHealth.data;
      } catch {
        return null;
      }
    }
  },

  // ==========================================
  // STANDALONE FASTAPI AUTH (:8000 direct)
  // ==========================================

  async registerSupportUser({ name, email, password }) {
    const res = await directClient.post('/api/v1/users/register', {
      name,
      email,
      password,
    });
    return res.data;
  },

  async loginSupportUser({ email, password }) {
    const res = await directClient.post('/api/v1/auth/login', {
      email,
      password,
    });
    const jwt = res.data?.access_token || res.data?.token || res.data?.data?.token;
    if (jwt) {
      localStorage.setItem('support_token', jwt);
    }
    return res.data;
  },

  async getSupportMe() {
    const res = await directClient.get('/api/v1/auth/me');
    return res.data;
  },

  logoutSupportUser() {
    localStorage.removeItem('support_token');
  },
};

export default chatbotApi;
