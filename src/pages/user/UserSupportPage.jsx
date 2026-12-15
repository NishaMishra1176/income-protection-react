import React, { useState, useRef, useEffect } from 'react';
import {
  Headset,
  Bot,
  Sparkles,
  Send,
  Trash2,
  HelpCircle,
  ShieldCheck,
  CreditCard,
  User,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Languages,
  Clock,
  MessageSquare,
  Maximize2,
  Minimize2,
  Search,
  Database,
  Upload,
  FileText,
  ExternalLink,
} from 'lucide-react';
import chatbotApi, { getActiveSupportToken } from '../../api/chatbotApi';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

const buildInitialWelcome = (displayName = '') => ({
  id: 'welcome-msg',
  sender: 'ai',
  text: `${displayName ? `Hello **${displayName}**!` : 'Hello!'} Welcome to Income Protection. I am your personal AI Support Assistant. I can help you with your insurance policy, claims, monthly installments, and account queries. How can I assist you today?`,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  model: 'Income Protection AI Assistant',
});

// 8 Mandatory FAQ questions & detailed verified answers
const FAQ_ITEMS = [
  {
    id: 1,
    question: 'What is Income Protection Insurance?',
    category: 'Policy',
    summary:
      'Income Protection Insurance provides a financial safety net replacing 50%–75% of your registered income during involuntary job loss or layoffs.',
    details:
      'Income Protection (Micro-Income Shield) ensures that if you experience unexpected and involuntary loss of employment, you receive structured monthly cash payouts for up to 6 to 12 months. This gives you peace of mind to pay rent, EMIs, and household expenses while searching for your next career opportunity.',
    suggestedQuery: 'What is Income Protection Insurance and what does it cover?',
  },
  {
    id: 2,
    question: 'How does my insurance policy work?',
    category: 'Policy',
    summary:
      'You subscribe to a plan suited to your salary, complete quick digital KYC, and after a standard 30-day waiting period, your coverage becomes active.',
    details:
      '1. Select Plan: Choose coverage matching your regular take-home pay.\n2. Active Coverage: Monthly premiums keep your policy active.\n3. Filing a Claim: In case of organizational redundancy, submit separation documents on the portal.\n4. AI Adjudication & Payout: Claims are verified within 24–48 hours, and monthly benefits are transferred directly to your bank account.',
    suggestedQuery: 'How does my insurance policy work from start to finish?',
  },
  {
    id: 3,
    question: 'How much monthly premium do I need to pay?',
    category: 'Billing',
    summary:
      'Monthly premiums are micro-budget friendly, typically ranging between 1.2% and 2.5% of your chosen monthly payout benefit (e.g. ₹299 to ₹899/month).',
    details:
      'Your exact premium depends on the monthly benefit amount you wish to protect, your tenure duration (3, 6, or 12 months), and industry risk tier. You can calculate your exact monthly cost anytime using our built-in Premium Calculator.',
    suggestedQuery: 'How much monthly premium do I need to pay for 30000 monthly benefit?',
  },
  {
    id: 4,
    question: 'How can I apply for an unemployment claim?',
    category: 'Claims',
    summary:
      'Head to "My Claims" > "File Income Loss Claim", pick your active policy, provide separation details, upload supporting documents, and click Submit.',
    details:
      'Our submission form guides you through: (1) Selecting your active policy, (2) Entering last working day and separation reason, (3) Attaching the official separation notice and recent salary slips. Once submitted, our AI pipeline immediately reviews the documents.',
    suggestedQuery: 'How can I apply for an unemployment claim step by step?',
  },
  {
    id: 5,
    question: 'Which documents are required for a claim?',
    category: 'Claims',
    summary:
      'Employer separation letter (pink slip / redundancy notice), last 3 months salary slips, 6 months bank statement, and government photo ID (PAN/Aadhaar).',
    details:
      'Key documents required:\n• Employer Separation Letter: Must state redundancy, company closure, or involuntary downsizing.\n• Salary Slips: Last 3 months from previous employer.\n• Bank Statements: Reflecting salary deposits.\n• Government ID: Aadhaar / PAN for KYC verification.\n\n⚠️ Note: Involuntary job loss only. Voluntary resignation or misconduct termination is not covered.',
    suggestedQuery: 'Which documents are required for an income protection claim?',
  },
  {
    id: 6,
    question: 'How can I check my claim status?',
    category: 'Claims',
    summary:
      'Open the "My Claims" page in your dashboard to view real-time stage badges: SUBMITTED, AI_ASSESSED, APPROVED, or PAID.',
    details:
      'Each claim displays an adjudication timeline. When your claim moves to "AI_ASSESSED", document authenticity has been validated. Once the administrator approves the disbursement, status updates to "APPROVED" and benefit deposits begin.',
    suggestedQuery: 'How can I check my claim status and what does AI_ASSESSED mean?',
  },
  {
    id: 7,
    question: 'How can I check my payment history?',
    category: 'Billing',
    summary:
      'Navigate to "Billing & Payments" in the left sidebar to see all historical transactions, payment IDs, dates, amounts, and GST receipts.',
    details:
      'Your billing ledger stores every successful and pending premium transaction. You can download official tax invoices and payment slips directly by clicking the download icon next to any ledger entry.',
    suggestedQuery: 'How can I check my payment history and download invoices?',
  },
  {
    id: 8,
    question: 'What happens if my monthly payment fails?',
    category: 'Billing',
    summary:
      'You are granted an automatic 7-day grace period. The system auto-retries, or you can manually click "Pay Premium" to complete payment via UPI/Card.',
    details:
      'If your recurring auto-debit fails due to insufficient balance or bank downtime:\n• Your coverage remains active for 7 days (grace period).\n• You will receive SMS & email notifications with a direct payment link.\n• You can manually pay the due amount under My Subscribed Policies or Billing.\n• If payment is not cleared within 7 days, policy protection is paused until renewed.',
    suggestedQuery: 'What happens if my monthly payment fails and what is the grace period?',
  },
];

// 4 Support Categories
const SUPPORT_CATEGORIES = [
  {
    id: 'policy',
    title: 'Policy Support',
    icon: ShieldCheck,
    tag: 'Coverage',
    description: 'Coverage limits, eligibility, policy tenure, and nominee details.',
    suggestedQuestion: 'What policies are available and how do I choose the best coverage?',
  },
  {
    id: 'claim',
    title: 'Claim Support',
    icon: Clock,
    tag: 'Adjudication',
    description: 'File unemployment claims, document checklists, and status tracking.',
    suggestedQuestion: 'How can I apply for an unemployment claim and what documents are required?',
  },
  {
    id: 'payment',
    title: 'Payment and Billing Support',
    icon: CreditCard,
    tag: 'Premiums',
    description: 'Premium schedules, Razorpay receipts, auto-debit, and failed retries.',
    suggestedQuestion: 'How can I check my payment history and what happens if a monthly payment fails?',
  },
  {
    id: 'account',
    title: 'Account Support',
    icon: User,
    tag: 'Security',
    description: 'Profile settings, registered email, nominee changes, and alerts.',
    suggestedQuestion: 'How do I update my profile details or nominee information?',
  },
];

// Quick suggested prompts
const QUICK_SUGGESTIONS = [
  'What is Income Protection?',
  'How does my policy work?',
  'Calculate premium cost',
  'Required claim documents',
  'Failed payment grace period',
  'Hindi me samjhaiye',
];

export const UserSupportPage = () => {
  const { user } = useAuth();
  const displayName = user?.firstName || user?.username || '';
  const { showToast } = useNotification();
  const [messages, setMessages] = useState(() => [buildInitialWelcome(displayName)]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [useRag, setUseRag] = useState(true);
  const [activeFaqId, setActiveFaqId] = useState(null);
  const [selectedFaqCategory, setSelectedFaqCategory] = useState('All');
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [backendOnline, setBackendOnline] = useState(null);
  const [healthDetails, setHealthDetails] = useState(null);
  const [mobileTab, setMobileTab] = useState('chat'); // 'chat' or 'help'
  const [leftSectionTab, setLeftSectionTab] = useState('faqs'); // 'faqs' or 'rag'
  const [isExpandedChat, setIsExpandedChat] = useState(false);

  // RAG Document Knowledge Base State
  const [ragDocs, setRagDocs] = useState([]);
  const [ragCollectionInfo, setRagCollectionInfo] = useState(null);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploadingRagDoc, setUploadingRagDoc] = useState(false);
  const [ragDocTitle, setRagDocTitle] = useState('');
  const [ragDocCategory, setRagDocCategory] = useState('policy');
  const [ragSearchQuery, setRagSearchQuery] = useState('');
  const [ragSearchHits, setRagSearchHits] = useState([]);
  const [searchingRag, setSearchingRag] = useState(false);

  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);

  // Auto-scroll chat to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const fetchRagDocuments = async () => {
    setLoadingDocs(true);
    try {
      const data = await chatbotApi.listDocuments();
      setRagDocs(Array.isArray(data?.documents) ? data.documents : []);
      setRagCollectionInfo({
        total: data?.total ?? 0,
        storage_backend: data?.storage_backend,
        collection_name: data?.collection_name,
      });
    } catch {
      // ignore when unauthenticated or offline
    } finally {
      setLoadingDocs(false);
    }
  };

  // Check backend health & load chat history on mount
  useEffect(() => {
    let mounted = true;
    chatbotApi.getDetailedHealth().then((info) => {
      if (!mounted) return;
      if (info && (info.status === 'healthy' || info.status === 'UP')) {
        setBackendOnline(true);
        setHealthDetails(info);
      } else {
        setBackendOnline(false);
      }
    });

    chatbotApi.getChatHistory(50).then((history) => {
      if (!mounted || !Array.isArray(history) || history.length === 0) return;
      const hydrated = [];
      history
        .slice()
        .reverse()
        .forEach((h) => {
          const ts = h.created_at
            ? new Date(h.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';
          hydrated.push({
            id: `hist-u-${h.id}`,
            sender: 'user',
            text: h.message,
            timestamp: ts,
          });
          hydrated.push({
            id: `hist-a-${h.id}`,
            sender: 'ai',
            text: h.response,
            model: h.model || 'Gemini',
            timestamp: ts,
            sources: [],
          });
        });
      setMessages([buildInitialWelcome(displayName), ...hydrated]);
    });

    fetchRagDocuments();

    return () => {
      mounted = false;
    };
  }, [user]);

  const handleUploadRagDocument = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setUploadingRagDoc(true);
    try {
      const uploaded = await chatbotApi.uploadDocument(file, {
        title: ragDocTitle.trim() || file.name,
        category: ragDocCategory,
        replaceExisting: true,
      });
      showToast(
        `Indexed "${uploaded.title || uploaded.filename}" (${uploaded.chunk_count || 0} chunks) into RAG!`,
        'success'
      );
      setRagDocTitle('');
      await fetchRagDocuments();
    } catch (err) {
      showToast(
        err.response?.data?.detail || err.response?.data?.message || 'Document upload failed.',
        'error'
      );
    } finally {
      setUploadingRagDoc(false);
    }
  };

  const handleDeleteRagDocument = async (docId) => {
    try {
      await chatbotApi.deleteDocument(docId);
      showToast('Document removed from RAG knowledge base.', 'info');
      await fetchRagDocuments();
    } catch (err) {
      showToast(err.response?.data?.detail || 'Delete failed.', 'error');
    }
  };

  const handleSearchRagDocuments = async (e) => {
    e.preventDefault();
    if (!ragSearchQuery.trim()) return;
    setSearchingRag(true);
    try {
      const res = await chatbotApi.searchDocuments(ragSearchQuery.trim(), {
        topK: 4,
        scoreThreshold: 0.4,
      });
      setRagSearchHits(Array.isArray(res?.hits) ? res.hits : []);
    } catch (err) {
      showToast(err.response?.data?.detail || 'Semantic search failed.', 'error');
    } finally {
      setSearchingRag(false);
    }
  };

  // Send message handler
  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isTyping) return;

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // On mobile, ensure we switch to chat tab
    setMobileTab('chat');

    try {
      const response = await chatbotApi.sendMessage(query, { useRag, userName: displayName });
      const aiMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.response,
        model: response.model,
        rag_used: response.rag_used,
        sources: response.sources || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMessage]);
      if (response.source === 'fastapi_gemini') {
        setBackendOnline(true);
      }
    } catch (err) {
      const errorMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: !getActiveSupportToken()
          ? 'Connect a support account to use the live AI assistant. Open the floating Support AI and choose Connect to sign in or create an account.'
          : err?.response?.data?.detail || err?.response?.data?.message ||
            'The live AI assistant could not complete that request. Please try again shortly.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleStartConversation = (promptText = '') => {
    setMobileTab('chat');
    setTimeout(() => {
      if (promptText) {
        handleSendMessage(promptText);
      } else {
        chatInputRef.current?.focus();
      }
    }, 150);
  };

  const handleClearChat = () => {
    if (window.confirm('Clear conversation history?')) {
      setMessages([buildInitialWelcome(displayName)]);
      chatbotApi.clearChatHistory().catch(() => {});
    }
  };

  const toggleFaq = (id) => {
    setActiveFaqId(activeFaqId === id ? null : id);
  };

  // Filtered FAQs
  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const matchesCategory =
      selectedFaqCategory === 'All' || item.category === selectedFaqCategory;
    const matchesSearch =
      faqSearchQuery.trim() === '' ||
      item.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(faqSearchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Format inline bold and code
  const formatInline = (content) => {
    const parts = content.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-bold text-slate-900">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={i} className="px-1 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-[11px]">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  // Clean, robust markdown parser for tables, lists, callouts, and text
  const renderMessageContent = (text) => {
    if (!text) return null;

    const lines = text.split('\n');
    const elements = [];
    let tableRows = [];
    let inTable = false;

    const flushTable = (key) => {
      if (tableRows.length > 0) {
        const headerRow = tableRows[0];
        const dataRows = tableRows
          .slice(1)
          .filter((r) => !r.every((cell) => /^:?-+:?$/.test(cell.trim())));

        elements.push(
          <div key={`table-${key}`} className="my-2.5 overflow-x-auto rounded-xl border border-slate-200/90 bg-white shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                  {headerRow.map((h, i) => (
                    <th key={i} className="py-2 px-3 text-[11px]">
                      {formatInline(h.trim())}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {dataRows.map((row, ri) => (
                  <tr key={ri} className="hover:bg-slate-50/50 transition-colors">
                    {row.map((cell, ci) => (
                      <td key={ci} className="py-2 px-3 text-[11px]">
                        {formatInline(cell.trim())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
      }
      inTable = false;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Check table row
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        const cells = trimmed.split('|').slice(1, -1);
        tableRows.push(cells);
        inTable = true;
        continue;
      } else if (inTable) {
        flushTable(i);
      }

      // Callouts (Tips or Warnings)
      if (trimmed.startsWith('💡') || trimmed.startsWith('⚠️') || trimmed.startsWith('📌')) {
        const isWarning = trimmed.startsWith('⚠️');
        elements.push(
          <div
            key={i}
            className={`my-2 p-2.5 rounded-xl text-xs flex items-start gap-2 border ${
              isWarning
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-indigo-50/70 border-indigo-200/70 text-indigo-950'
            }`}
          >
            <span className="text-sm shrink-0 leading-tight">{trimmed.slice(0, 2)}</span>
            <div className="leading-relaxed text-[11px] font-medium">
              {formatInline(trimmed.slice(2).trim())}
            </div>
          </div>
        );
        continue;
      }

      // Headers
      if (trimmed.startsWith('### ')) {
        elements.push(
          <h4 key={i} className="font-bold text-xs uppercase tracking-wider text-slate-800 mt-2.5 mb-1">
            {trimmed.replace('### ', '')}
          </h4>
        );
        continue;
      }
      if (trimmed.startsWith('## ')) {
        elements.push(
          <h3 key={i} className="font-extrabold text-sm text-slate-900 mt-3 mb-1">
            {trimmed.replace('## ', '')}
          </h3>
        );
        continue;
      }

      // Bullet items
      if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
        elements.push(
          <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700 my-0.5 ml-0.5">
            <span className="text-indigo-500 font-bold leading-tight">•</span>
            <span className="leading-relaxed">{formatInline(trimmed.substring(2))}</span>
          </div>
        );
        continue;
      }

      // Numbered items
      if (/^\d+\.\s/.test(trimmed)) {
        const match = trimmed.match(/^(\d+\.)\s(.*)$/);
        elements.push(
          <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700 my-1 ml-0.5">
            <span className="w-4 h-4 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
              {match[1].replace('.', '')}
            </span>
            <span className="leading-relaxed">{formatInline(match[2])}</span>
          </div>
        );
        continue;
      }

      // Empty lines
      if (!trimmed) {
        elements.push(<div key={i} className="h-1.5" />);
        continue;
      }

      // Normal text paragraph
      elements.push(
        <p key={i} className="text-xs text-slate-700 leading-relaxed my-0.5">
          {formatInline(trimmed)}
        </p>
      );
    }

    if (inTable) {
      flushTable('end');
    }

    return elements;
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* ========================================================
          PAGE HEADER
         ======================================================== */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Headset className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Customer Support
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Get instant assistance with your insurance policies, claims, payments and subscriptions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
              backendOnline
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-700'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  backendOnline ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  backendOnline ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
            </span>
            <span>
              {backendOnline
                ? `${healthDetails?.gemini_model || 'FastAPI AI'} (:8000) Live`
                : 'Fallback Assistant'}
            </span>
          </div>

          <a
            href="http://127.0.0.1:8000/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-semibold transition"
          >
            <span>Swagger :8000</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={() => setIsExpandedChat(!isExpandedChat)}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition cursor-pointer"
            title={isExpandedChat ? 'Switch to Split View' : 'Focus Chat View'}
          >
            {isExpandedChat ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Split View</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Focus Chat</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================
          MOBILE TAB TOGGLE (< lg screens)
         ======================================================== */}
      <div className="flex lg:hidden bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setMobileTab('chat')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            mobileTab === 'chat'
              ? 'bg-white text-indigo-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>AI Assistant</span>
        </button>
        <button
          onClick={() => setMobileTab('help')}
          className={`flex-1 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            mobileTab === 'help'
              ? 'bg-white text-indigo-600 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>FAQs & Support ({FAQ_ITEMS.length})</span>
        </button>
      </div>

      {/* ========================================================
          MAIN WORKSPACE LAYOUT (Split View on Desktop)
         ======================================================== */}
      <div
        className={`grid grid-cols-1 ${
          isExpandedChat ? 'max-w-3xl mx-auto' : 'lg:grid-cols-12 gap-6 items-start'
        }`}
      >
        {/* ----------------------------------------------------
            LEFT COLUMN: HERO + CATEGORIES + FAQS (7 Cols)
           ---------------------------------------------------- */}
        {!isExpandedChat && (
          <div
            className={`space-y-6 ${
              mobileTab === 'chat' ? 'hidden lg:block' : 'block'
            } lg:col-span-7`}
          >
            {/* SECTION A: AI ASSISTANT HERO CARD (Clean light style) */}
            <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-800">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-indigo-200 text-[11px] font-bold">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    <span>Income Protection AI Assistant</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                    Need instant answers about your coverage?
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Ask questions in English, Hindi, or Hinglish. Our AI assistant can explain
                    policies, clarify unemployment claim steps, and check monthly premium rates.
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      Online assistance
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-200 text-[11px] font-semibold border border-indigo-500/30">
                      <Languages className="w-3 h-3 text-indigo-300" />
                      English, Hindi & Hinglish support
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleStartConversation()}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm transition shrink-0"
                >
                  <Bot className="w-4 h-4" />
                  <span>Start Conversation</span>
                </button>
              </div>
            </div>

            {/* SECTION C: 4 SUPPORT CATEGORIES */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>Support Categories</span>
                </h2>
                <span className="text-[11px] text-slate-400 font-medium">Click to inquire</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SUPPORT_CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <div
                      key={cat.id}
                      onClick={() => handleStartConversation(cat.suggestedQuestion)}
                      className="group cursor-pointer bg-white p-4 rounded-xl border border-slate-200/80 hover:border-indigo-400 hover:shadow-xs transition flex flex-col justify-between select-none"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="p-2 rounded-lg bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white transition">
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition">
                            {cat.tag}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-xs group-hover:text-indigo-600 transition">
                          {cat.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                          {cat.description}
                        </p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-indigo-600">
                        <span>Ask AI</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SECTION B: FAQS OR RAG KNOWLEDGE BASE */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setLeftSectionTab('faqs')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    leftSectionTab === 'faqs'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Frequently Asked Questions ({FAQ_ITEMS.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLeftSectionTab('rag')}
                  className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    leftSectionTab === 'rag'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Database className="w-3.5 h-3.5 text-indigo-600" />
                  <span>RAG Knowledge Base ({ragDocs.length})</span>
                </button>
              </div>

              {leftSectionTab === 'rag' ? (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-5 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        RAG Document Knowledge Base
                      </h3>
                      <p className="text-xs text-slate-500">
                        Upload policy docs (.pdf, .docx, .txt, .md) and search vector chunks
                      </p>
                    </div>
                    {ragCollectionInfo?.storage_backend && (
                      <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {ragCollectionInfo.storage_backend}
                      </span>
                    )}
                  </div>

                  {/* Upload RAG Document */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={ragDocTitle}
                        onChange={(e) => setRagDocTitle(e.target.value)}
                        placeholder="Optional document title..."
                        className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs"
                      />
                      <select
                        value={ragDocCategory}
                        onChange={(e) => setRagDocCategory(e.target.value)}
                        className="h-9 px-3 rounded-xl bg-white border border-slate-200 text-xs"
                      >
                        <option value="policy">Policy Guidelines</option>
                        <option value="claims">Claims &amp; Adjudication</option>
                        <option value="billing">Billing &amp; Escrow</option>
                        <option value="faq">General FAQ</option>
                      </select>
                    </div>

                    <label className="flex items-center justify-center gap-2 w-full h-10 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer transition">
                      <Upload className="w-4 h-4" />
                      <span>
                        {uploadingRagDoc
                          ? 'Indexing chunks into Vector DB...'
                          : 'Upload & Index Document (.pdf, .docx, .txt, .md)'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt,.md"
                        disabled={uploadingRagDoc}
                        onChange={handleUploadRagDocument}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Semantic Vector Search */}
                  <form onSubmit={handleSearchRagDocuments} className="flex gap-2">
                    <input
                      type="text"
                      value={ragSearchQuery}
                      onChange={(e) => setRagSearchQuery(e.target.value)}
                      placeholder="Semantic search across indexed chunks..."
                      className="flex-1 h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={searchingRag}
                      className="px-4 h-9 rounded-xl bg-[#0b1120] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {searchingRag ? 'Searching...' : 'Search'}
                    </button>
                  </form>

                  {ragSearchHits.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                        Top Semantic Matches ({ragSearchHits.length})
                      </p>
                      {ragSearchHits.map((hit, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-indigo-50/50 border border-indigo-200/70 text-xs space-y-1"
                        >
                          <div className="flex justify-between font-bold text-slate-900">
                            <span>{hit.title || hit.filename}</span>
                            <span className="text-indigo-700 font-mono">
                              {Math.round(Number(hit.score || 0) * 100)}%
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed">{hit.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Indexed Documents List */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Indexed Documents ({ragDocs.length})
                    </p>
                    {loadingDocs ? (
                      <p className="text-xs text-slate-400">Loading documents...</p>
                    ) : ragDocs.length > 0 ? (
                      ragDocs.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">
                                {doc.title || doc.filename}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {doc.category || 'general'} · {doc.chunk_count || 0} chunks
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteRagDocument(doc.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Delete document"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 text-center py-4">
                        No documents indexed yet (or sign in to manage RAG documents).
                      </p>
                    )}
                  </div>
                </div>
              ) : (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-indigo-600" />
                  <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                    Frequently Asked Questions
                  </h2>
                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-slate-100 text-slate-600 font-bold">
                    8
                  </span>
                </div>

                {/* Category Filter Pills */}
                <div className="flex items-center gap-1 overflow-x-auto">
                  {['All', 'Policy', 'Claims', 'Billing'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedFaqCategory(cat)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg font-semibold transition ${
                        selectedFaqCategory === cat
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* FAQ Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={faqSearchQuery}
                  onChange={(e) => setFaqSearchQuery(e.target.value)}
                  placeholder="Search questions (e.g. claim, premium, grace period)..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* FAQ Accordion List */}
              <div className="space-y-2.5">
                {filteredFaqs.map((faq) => {
                  const isExpanded = activeFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className={`bg-white rounded-xl border transition-all ${
                        isExpanded
                          ? 'border-indigo-300 ring-1 ring-indigo-200 shadow-xs'
                          : 'border-slate-200/80 hover:border-slate-300'
                      }`}
                    >
                      <div
                        onClick={() => toggleFaq(faq.id)}
                        className="p-3.5 cursor-pointer flex items-start justify-between gap-3 select-none"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                            {faq.id}
                          </span>
                          <div>
                            <h3 className="font-bold text-slate-900 text-xs hover:text-indigo-600 transition">
                              {faq.question}
                            </h3>
                            {!isExpanded && (
                              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                                {faq.summary}
                              </p>
                            )}
                          </div>
                        </div>

                        <span className="text-slate-400 mt-0.5 shrink-0">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-indigo-600" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-4 pt-1 border-t border-slate-100 bg-slate-50/50 space-y-2.5 animate-fade-in">
                          <div className="text-xs text-slate-700 leading-relaxed pt-1.5">
                            {renderMessageContent(faq.details)}
                          </div>

                          <div className="pt-2 flex items-center justify-between border-t border-slate-200/60">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              Category: {faq.category}
                            </span>
                            <button
                              onClick={() => handleStartConversation(faq.suggestedQuery)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold transition"
                            >
                              <Bot className="w-3 h-3" />
                              <span>Ask AI in Chat</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {filteredFaqs.length === 0 && (
                  <div className="bg-white p-6 rounded-xl border border-slate-200 text-center text-xs text-slate-500">
                    No FAQs found matching "{faqSearchQuery}". Try another keyword or ask the AI directly.
                  </div>
                )}
              </div>
            </div>
              )}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------
            RIGHT COLUMN: AI CHATBOT CONSOLE (5 Cols, Sticky)
           ---------------------------------------------------- */}
        <div
          className={`${
            mobileTab === 'help' && !isExpandedChat ? 'hidden lg:block' : 'block'
          } ${isExpandedChat ? 'w-full' : 'lg:col-span-5 lg:sticky lg:top-20'}`}
        >
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col h-[640px]">
            {/* Chat Header */}
            <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-900 rounded-full"></span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-xs sm:text-sm text-white tracking-tight">
                      Income Protection AI Assistant
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>Online (24/7)</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-indigo-300">EN / हिं / Hinglish</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUseRag((prev) => !prev)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                    useRag
                      ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                  title="Toggle RAG knowledge retrieval"
                >
                  <Database className="w-3 h-3" />
                  <span>RAG {useRag ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  onClick={handleClearChat}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                  title="Clear conversation"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages Stream */}
            <div className="flex-1 bg-slate-50/50 p-3 sm:p-4 overflow-y-auto space-y-3.5">
              {messages.map((msg) => {
                const isAi = msg.sender === 'ai';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2 items-start ${isAi ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAi && (
                      <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}

                    <div
                      className={`max-w-[88%] rounded-2xl p-3 shadow-2xs text-xs ${
                        isAi
                          ? 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs'
                          : 'bg-indigo-600 text-white font-medium rounded-tr-xs shadow-indigo-600/10'
                      }`}
                    >
                      {isAi ? (
                        <div className="space-y-1">
                          {renderMessageContent(msg.text)}
                          {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-slate-100 space-y-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                                RAG Sources ({msg.sources.length})
                              </span>
                              {msg.sources.map((src, idx) => (
                                <div
                                  key={idx}
                                  className="p-2 rounded-lg bg-slate-50 border border-slate-200/70 text-[10px] text-slate-600"
                                >
                                  <span className="font-bold text-slate-800">
                                    {src.title || src.filename}
                                  </span>
                                  {src.score !== undefined && (
                                    <span className="text-indigo-600 font-mono ml-1.5">
                                      ({Math.round(Number(src.score) * 100)}%)
                                    </span>
                                  )}
                                  {src.snippet && (
                                    <p className="text-slate-500 mt-0.5 line-clamp-2">{src.snippet}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                      )}

                      <div
                        className={`mt-1.5 flex items-center justify-end gap-1 text-[9px] ${
                          isAi ? 'text-slate-400' : 'text-indigo-200'
                        }`}
                      >
                        {isAi && (
                          <span className="mr-auto font-mono text-[9px] text-slate-400">
                            {msg.model || 'Gemini'}
                          </span>
                        )}
                        <span>{msg.timestamp}</span>
                      </div>
                    </div>

                    {!isAi && (
                      <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5 font-bold text-[11px] shadow-xs">
                        {user?.firstName?.[0] || user?.username?.[0] || 'U'}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex gap-2 items-start">
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs animate-pulse">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white border border-slate-200/90 rounded-2xl rounded-tl-xs px-3 py-2.5 shadow-2xs">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.4s]"></span>
                      <span className="text-[11px] text-slate-400 ml-1 font-medium">
                        Assistant is typing...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Chips Carousel */}
            <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                Prompt:
              </span>
              {QUICK_SUGGESTIONS.map((sugg, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(sugg)}
                  disabled={isTyping}
                  className="shrink-0 text-[11px] px-2.5 py-0.5 rounded-full bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200/80 transition disabled:opacity-50"
                >
                  {sugg}
                </button>
              ))}
            </div>

            {/* Input & Send Controls */}
            <div className="p-3 bg-white border-t border-slate-200/80 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <div className="relative flex-1">
                  <input
                    ref={chatInputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={handleKeyPress}
                    disabled={isTyping}
                    placeholder="Type in English, Hindi or Hinglish..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition disabled:opacity-60"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!inputMessage.trim() || isTyping}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>

              <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 px-1">
                <span>Enter ↵ to send</span>
                <span className="text-indigo-600 font-medium">Income Protection AI</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSupportPage;
