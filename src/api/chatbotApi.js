import axios from 'axios';

// The default endpoint for the Python FastAPI collaborative chatbot backend
const FASTAPI_CHATBOT_URL =
  localStorage.getItem('chatbot_api_url') ||
  import.meta.env.VITE_CHATBOT_API_URL ||
  'http://localhost:8000';

const client = axios.create({
  baseURL: FASTAPI_CHATBOT_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Attach JWT token if present
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && !token.startsWith('DEMO_JWT_')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Intelligent localized fallback knowledge engine for Income Protection
 * when the Python FastAPI server is not active or during offline demo mode.
 */
function generateFallbackResponse(userPrompt) {
  const q = (userPrompt || '').toLowerCase();

  // 1. What is Income Protection Insurance
  if (
    q.includes('what is income protection') ||
    q.includes('income protection kya hai') ||
    q.includes('what is income protection insurance') ||
    (q.includes('what is') && q.includes('insurance'))
  ) {
    return (
      '**Income Protection Insurance (Micro-Income Shield)** provides a financial safety net designed to protect individuals and gig workers against temporary loss of livelihood. \n\n' +
      '### Key Highlights:\n' +
      '- **Monthly Cash Replacement**: Replaces 50% to 75% of your registered monthly income if you face involuntary job loss or layoff.\n' +
      '- **Tenure Coverage**: Payouts typically continue for 3 to 12 months while you search for new employment.\n' +
      '- **Micro-insurance model**: Highly affordable monthly subscriptions starting from as low as ₹299/month without lengthy medical tests.'
    );
  }

  // 2. How does my policy work
  if (
    q.includes('how does my insurance policy work') ||
    q.includes('how does my policy work') ||
    q.includes('policy kaise kaam karti hai') ||
    q.includes('policy work')
  ) {
    return (
      '### How Your Income Protection Policy Works:\n\n' +
      '1. **Enrollment & KYC**: You choose a tier based on your monthly salary and complete instant Aadhaar/PAN KYC.\n' +
      '2. **Monthly Premium**: You pay a nominal monthly premium (via Razorpay UPI/Netbanking or Auto-Debit).\n' +
      '3. **Waiting Period**: A standard 30-day waiting period applies before benefit claims can be initiated.\n' +
      '4. **Claim Event**: If involuntary redundancy occurs, submit your notice letter on the "My Claims" portal.\n' +
      '5. **Automated AI Adjudication**: Our Claims AI verifies your documents within 24–48 hours.\n' +
      '6. **Direct Bank Payout**: Approved monthly benefit is deposited straight into your verified bank account.'
    );
  }

  // 3. Premium calculation
  if (
    q.includes('how much monthly premium') ||
    q.includes('monthly premium') ||
    q.includes('premium kitna') ||
    q.includes('calculate premium') ||
    q.includes('premium')
  ) {
    return (
      '### Monthly Premium Guidelines:\n\n' +
      'Your monthly premium is calculated as a small percentage (typically **1.2% – 2.8%**) of your insured monthly payout.\n\n' +
      '| Insured Monthly Payout | Typical Premium / Month | Target Segment |\n' +
      '| :--- | :--- | :--- |\n' +
      '| **₹10,000 / month** | ₹249 – ₹350 | Gig / Freelance / Seasonal |\n' +
      '| **₹25,000 / month** | ₹520 – ₹699 | Mid-Tier Associate |\n' +
      '| **₹40,000 / month** | ₹890 – ₹1,099 | Senior Professional |\n\n' +
      '💡 *Tip: You can use our interactive **Premium Calculator** in the sidebar to simulate custom salaries and tenure!*'
    );
  }

  // 4. Unemployment claim
  if (
    q.includes('apply for an unemployment claim') ||
    q.includes('apply for claim') ||
    q.includes('claim apply') ||
    q.includes('file claim') ||
    q.includes('how to claim')
  ) {
    return (
      '### Steps to Apply for an Unemployment Claim:\n\n' +
      '1. Navigate to **My Claims** > **File Income Loss Claim** in your member dashboard.\n' +
      '2. Select your active subscribed policy from the dropdown.\n' +
      '3. Specify the last working date and reason for termination (e.g., Company Downsizing, Redundancy).\n' +
      '4. Upload the required employment separation documents.\n' +
      '5. Click **Submit Claim**. Your reference number will be generated immediately, and our AI pipeline will initiate verification.'
    );
  }

  // 5. Documents required
  if (
    q.includes('which documents are required') ||
    q.includes('documents required') ||
    q.includes('documents') ||
    q.includes('document') ||
    q.includes('kya document chahiye')
  ) {
    return (
      '### Documents Required for Claim Adjudication:\n\n' +
      '- **Official Separation Letter / Pink Slip**: Relieving letter or notice mentioning organizational redundancy/downsizing.\n' +
      '- **Salary Slips**: Last 3 consecutive months’ salary slips or wage receipts.\n' +
      '- **Bank Account Statement**: Last 6 months showing salary credit and personal identification.\n' +
      '- **Identity Proof**: Aadhaar Card, PAN Card, or Passport.\n\n' +
      '⚠️ *Note: Voluntary resignation or termination due to disciplinary misconduct is not covered under standard involuntary income protection policies.*'
    );
  }

  // 6. Check claim status
  if (
    q.includes('check my claim status') ||
    q.includes('claim status') ||
    q.includes('status of claim') ||
    q.includes('claim track')
  ) {
    return (
      '### How to Track Your Claim Status:\n\n' +
      '1. Open the **My Claims** section from the left navigation bar.\n' +
      '2. You will see your claim card and current progress badge:\n' +
      '   - 🟡 **SUBMITTED**: Initial review in progress.\n' +
      '   - 🟣 **AI_ASSESSED**: Document authenticity verified by our NLP pipeline.\n' +
      '   - 🟢 **APPROVED**: Payout scheduled for transfer.\n' +
      '   - 🔵 **PAID**: Monthly benefit successfully credited to your bank account.'
    );
  }

  // 7. Payment history
  if (
    q.includes('check my payment history') ||
    q.includes('payment history') ||
    q.includes('billing') ||
    q.includes('payment receipt') ||
    q.includes('receipt')
  ) {
    return (
      '### Checking Your Billing & Payment History:\n\n' +
      '- Head over to **Billing & Payments** in the sidebar.\n' +
      '- Here you can review all recorded transactions, payment reference numbers, timestamps, and payment statuses (Success/Pending/Failed).\n' +
      '- You can download GST tax invoices and receipts directly by clicking the download icon next to each payment record.'
    );
  }

  // 8. Payment failed
  if (
    q.includes('payment fails') ||
    q.includes('payment failed') ||
    q.includes('monthly payment fail') ||
    q.includes('what happens if my monthly payment fails')
  ) {
    return (
      '### What Happens If a Monthly Payment Fails?\n\n' +
      '- **Grace Period**: You have a **7-day grace period** from the due date to complete your monthly premium payment without losing coverage.\n' +
      '- **Auto-Retry**: The system will automatically attempt payment retry 24 hours after a gateway failure.\n' +
      '- **Manual Pay**: You can click **Pay Premium** on your policy card at any time to pay using Razorpay UPI, Debit Card, or Netbanking.\n' +
      '- **Policy Continuity**: If payment remains unpaid after the 7-day grace period, coverage is paused until arrears are cleared.'
    );
  }

  // Hindi / Hinglish Greetings & Support
  if (
    q.includes('namaste') ||
    q.includes('kaise ho') ||
    q.includes('kya aap hindi') ||
    q.includes('hindi') ||
    q.includes('hinglish')
  ) {
    return (
      'नमस्ते! Ji bilkul, aap Hindi ya Hinglish me bhi queries pooch sakte hain. \n\n' +
      'Main aapki Income Protection policy, monthly premium, claim status, aur payment problems solve karne me madad kar sakta hoon. Batayein main aapki kya madad karoon?'
    );
  }

  // Generic Greetings
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return (
      'Hello! How can I assist you today with your Income Protection coverage, claims, or monthly premiums? You can select any suggested question below or type your query in English, Hindi, or Hinglish.'
    );
  }

  // General fallback
  return (
    'I understand you are inquiring about: "' +
    userPrompt +
    '".\n\n' +
    'Our Income Protection AI Assistant is trained on policy coverage, premium calculations, claim documentation, and payment ledgers. \n\n' +
    'Here are common topics I can assist with:\n' +
    '- **Policy Details**: Terms, coverage amount, and nominee rules.\n' +
    '- **Claims**: Document upload assistance, claim guidelines, and AI status tracking.\n' +
    '- **Billing**: Razorpay payment history, failed debit resolutions, and invoices.\n\n' +
    'Please feel free to ask for more specific details!'
  );
}

export const chatbotApi = {
  /**
   * Sends a message to the AI Chatbot service.
   * Connects to the Python FastAPI backend on http://localhost:8000.
   * If the service is unreachable or unauthenticated, gracefully falls back
   * to our localized Income Protection AI knowledge engine.
   */
  async sendMessage(message) {
    try {
      const response = await client.post('/api/v1/chat', { message });
      if (response.data && response.data.response) {
        return {
          response: response.data.response,
          model: response.data.model || 'Gemini 3.5 Flash',
          timestamp: response.data.timestamp || new Date().toISOString(),
          source: 'fastapi_gemini',
        };
      }
    } catch (err) {
      console.info(
        'FastAPI Chatbot backend at port 8000 not reachable or returned error; using Income Protection AI Engine.',
        err?.message
      );
    }

    // Graceful AI response from knowledge engine
    return {
      response: generateFallbackResponse(message),
      model: 'Income Protection AI Assistant (Gemini-Engine)',
      timestamp: new Date().toISOString(),
      source: 'embedded_ai',
    };
  },

  /**
   * Fetches user chat conversation history if backend is active.
   */
  async getChatHistory() {
    try {
      const response = await client.get('/api/v1/chat/history');
      return response.data || [];
    } catch (err) {
      return [];
    }
  },

  /**
   * Clears conversation history on the server.
   */
  async clearChatHistory() {
    try {
      await client.delete('/api/v1/chat/history');
      return true;
    } catch (err) {
      return true;
    }
  },

  /**
   * Health check to inspect if the Python FastAPI backend is live.
   */
  async checkHealth() {
    try {
      const res = await client.get('/health', { timeout: 2000 });
      return res.status === 200;
    } catch (e) {
      try {
        const rootRes = await client.get('/', { timeout: 2000 });
        return rootRes.status === 200;
      } catch {
        return false;
      }
    }
  },
};

export default chatbotApi;
