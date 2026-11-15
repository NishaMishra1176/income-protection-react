import React, { useState, useRef, useEffect } from 'react';
import {
  Headset,
  Bot,
  Sparkles,
  Send,
  Trash2,
  HelpCircle,
  ShieldCheck,
  FileText,
  CreditCard,
  User,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Languages,
  Zap,
  Clock,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import chatbotApi from '../../api/chatbotApi';
import { useAuth } from '../../context/AuthContext';

const INITIAL_WELCOME_MESSAGE = {
  id: 'welcome-msg',
  sender: 'ai',
  text: 'Hello! Welcome to Income Protection. I am your AI Support Assistant. I can help you with your insurance policy, claims, monthly installments, and account queries. How can I assist you today?',
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  model: 'Income Protection AI Assistant',
};

// 8 Mandatory FAQ questions & detailed verified answers
const FAQ_ITEMS = [
  {
    id: 1,
    question: 'What is Income Protection Insurance?',
    category: 'Policy',
    summary:
      'Income Protection Insurance provides a financial safety net replacing 50%–75% of your registered income during involuntary job loss, layoffs, or company downsizing.',
    details:
      'Income Protection (Micro-Income Shield) ensures that if you experience unexpected and involuntary loss of employment, you receive structured monthly cash payouts for up to 6 to 12 months. This gives you peace of mind to pay rent, EMIs, and household expenses while searching for your next career opportunity.',
    suggestedQuery: 'What is Income Protection Insurance and what does it cover?',
  },
  {
    id: 2,
    question: 'How does my insurance policy work?',
    category: 'Policy',
    summary:
      'You subscribe to a plan suited to your salary, complete quick digital KYC, and after a standard 30-day waiting period, your income replacement coverage becomes fully active.',
    details:
      '1. **Select Plan**: Choose coverage matching your regular take-home pay.\n2. **Active Coverage**: Monthly premiums keep your policy active.\n3. **Filing a Claim**: In case of organizational redundancy, submit separation documents on the platform.\n4. **AI Adjudication & Payout**: Claims are verified within 24–48 hours, and monthly benefits are transferred directly to your bank.',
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
      'An official employer separation letter (pink slip / redundancy notice), last 3 months salary slips, 6 months bank statement, and government photo ID (PAN/Aadhaar).',
    details:
      'Key documents required:\n• **Employer Separation Letter**: Must state redundancy, company closure, or involuntary downsizing.\n• **Salary Slips**: Last 3 months from previous employer.\n• **Bank Statements**: Reflecting salary deposits.\n• **Government ID**: Aadhaar / PAN for KYC verification.\n*Note: Involuntary job loss only. Voluntary resignation or misconduct termination is not covered.*',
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
    color: 'indigo',
    badge: 'Coverage & Plans',
    description: 'Explore coverage limits, eligibility criteria, policy tenure, and nominee details.',
    suggestedQuestion: 'What policies are available and how do I choose the best coverage?',
  },
  {
    id: 'claim',
    title: 'Claim Support',
    icon: Clock,
    color: 'emerald',
    badge: 'Adjudication',
    description: 'Get help with filing an unemployment claim, document verification, and status tracking.',
    suggestedQuestion: 'How can I apply for an unemployment claim and what documents are required?',
  },
  {
    id: 'payment',
    title: 'Payment and Billing Support',
    icon: CreditCard,
    color: 'blue',
    badge: 'Premiums & Ledgers',
    description: 'Understand monthly premium schedules, payment receipts, auto-debit, and failed retries.',
    suggestedQuestion: 'How can I check my payment history and what happens if a monthly payment fails?',
  },
  {
    id: 'account',
    title: 'Account Support',
    icon: User,
    color: 'purple',
    badge: 'Profile & Security',
    description: 'Manage your profile, registered email, nominee settings, and portal notifications.',
    suggestedQuestion: 'How do I update my profile details or nominee information?',
  },
];

// Suggested question pills
const QUICK_SUGGESTIONS = [
  'What is Income Protection Insurance?',
  'How does my insurance policy work?',
  'How much monthly premium do I need to pay?',
  'Which documents are required for a claim?',
  'What happens if my monthly payment fails?',
  'Can I ask in Hindi / Hinglish?',
];

export const UserSupportPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([INITIAL_WELCOME_MESSAGE]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeFaqId, setActiveFaqId] = useState(null);
  const [backendOnline, setBackendOnline] = useState(null);

  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);
  const chatSectionRef = useRef(null);

  // Auto-scroll chat to latest message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Check backend health on mount
  useEffect(() => {
    let mounted = true;
    chatbotApi.checkHealth().then((isLive) => {
      if (mounted) setBackendOnline(isLive);
    });
    return () => {
      mounted = false;
    };
  }, []);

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

    try {
      const response = await chatbotApi.sendMessage(query);
      const aiMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.response,
        model: response.model,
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
        text: 'I apologize, but I encountered an unexpected error processing your request. Please try again or rephrase your question.',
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
    chatSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      if (promptText) {
        handleSendMessage(promptText);
      } else {
        chatInputRef.current?.focus();
      }
    }, 250);
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear your conversation history?')) {
      setMessages([INITIAL_WELCOME_MESSAGE]);
      chatbotApi.clearChatHistory().catch(() => {});
    }
  };

  const toggleFaq = (id) => {
    setActiveFaqId(activeFaqId === id ? null : id);
  };

  // Helper to render markdown-like lines cleanly
  const renderFormattedText = (text) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return (
          <h4 key={idx} className="font-bold text-sm text-slate-900 mt-2 mb-1">
            {line.replace('### ', '')}
          </h4>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h3 key={idx} className="font-bold text-base text-slate-900 mt-2.5 mb-1.5">
            {line.replace('## ', '')}
          </h3>
        );
      }
      // List items
      if (line.startsWith('- ') || line.startsWith('• ')) {
        return (
          <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 my-0.5 ml-1">
            <span className="text-indigo-500 font-bold leading-tight">•</span>
            <span>{formatInlineMarkdown(line.substring(2))}</span>
          </div>
        );
      }
      // Numbered items
      if (/^\d+\.\s/.test(line)) {
        const match = line.match(/^(\d+\.)\s(.*)$/);
        return (
          <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-700 my-1 ml-1">
            <span className="font-semibold text-indigo-600 shrink-0">{match[1]}</span>
            <span>{formatInlineMarkdown(match[2])}</span>
          </div>
        );
      }
      // Empty lines
      if (!line.trim()) {
        return <div key={idx} className="h-1.5" />;
      }
      // Regular text
      return (
        <p key={idx} className="text-xs text-slate-700 leading-relaxed my-0.5">
          {formatInlineMarkdown(line)}
        </p>
      );
    });
  };

  // Simple parser for bold **text** and code `code`
  const formatInlineMarkdown = (content) => {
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

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* ========================================================
          PAGE HEADER
         ======================================================== */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>AI Support Online</span>
          </div>
          <button
            onClick={() => handleStartConversation()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
          >
            <Bot className="w-3.5 h-3.5 text-indigo-400" />
            <span>Open Chat</span>
          </button>
        </div>
      </div>

      {/* ========================================================
          SECTION A: AI ASSISTANT HERO CARD
         ======================================================== */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-md border border-slate-800">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-indigo-200 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Income Protection AI Assistant</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
              24/7 Intelligent Support for Your Income Security
            </h2>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Have questions about your active policy, need help calculating premiums, or want to check an unemployment claim status?
              Our specialized insurance assistant is ready to guide you at every step.
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-medium border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Online assistance
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-500/20 text-indigo-200 text-xs font-medium border border-indigo-500/30">
                <Languages className="w-3.5 h-3.5 text-indigo-300" />
                English, Hindi and Hinglish support
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 text-slate-200 text-xs font-medium border border-white/10">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                Instant AI Answers
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={() => handleStartConversation()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition transform hover:-translate-y-0.5"
            >
              <Bot className="w-4 h-4" />
              <span>Start Conversation</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>
            <button
              onClick={() => handleStartConversation('Explain how Income Protection works in simple terms')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs border border-white/10 transition"
            >
              <HelpCircle className="w-3.5 h-3.5 text-indigo-300" />
              <span>Ask a Quick Question</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          SECTION C: SUPPORT CATEGORIES
         ======================================================== */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Support Categories</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              4 Topics
            </span>
          </h2>
          <p className="text-xs text-slate-500">
            Select a specialized category to start an automated inquiry tailored to your insurance needs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUPPORT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.id}
                onClick={() => handleStartConversation(cat.suggestedQuestion)}
                className="group cursor-pointer bg-white p-5 rounded-2xl border border-slate-200/80 hover:border-indigo-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-2.5 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 text-indigo-600 group-hover:text-white transition-colors duration-200">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 group-hover:bg-indigo-50 group-hover:text-indigo-700 transition">
                      {cat.badge}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Inquiry</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================
          CHATBOT INTERFACE SECTION (Dedicated Console)
         ======================================================== */}
      <div ref={chatSectionRef} className="scroll-mt-20">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden flex flex-col">
          {/* Chatbot Header */}
          <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-white tracking-tight">
                    Income Protection AI Assistant
                  </h3>
                  <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 uppercase tracking-wider">
                    Gemini 3.5
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[11px] text-slate-300 font-medium">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>Online assistance</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-indigo-200">English, Hindi & Hinglish</span>
                  {backendOnline === false && (
                    <span className="text-[10px] text-amber-300 bg-amber-950/60 px-1.5 rounded border border-amber-500/30">
                      Offline Mode Active
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleClearChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 hover:text-white text-xs font-semibold transition"
                title="Clear Conversation"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear Chat</span>
              </button>
            </div>
          </div>

          {/* Chat Messages Stream */}
          <div className="bg-slate-50/60 p-4 sm:p-6 min-h-[380px] max-h-[500px] overflow-y-auto space-y-4">
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai';
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 items-start ${isAi ? 'justify-start' : 'justify-end'}`}
                >
                  {isAi && (
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-xs text-xs sm:text-sm ${
                      isAi
                        ? 'bg-white border border-slate-200/90 text-slate-800'
                        : 'bg-indigo-600 text-white font-medium shadow-indigo-600/10'
                    }`}
                  >
                    {isAi ? (
                      <div className="space-y-1">{renderFormattedText(msg.text)}</div>
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    )}

                    <div
                      className={`mt-2 flex items-center justify-end gap-1.5 text-[10px] ${
                        isAi ? 'text-slate-400' : 'text-indigo-200'
                      }`}
                    >
                      {isAi && msg.model && (
                        <span className="mr-auto font-mono text-[9px] text-slate-400">
                          {msg.model}
                        </span>
                      )}
                      <span>{msg.timestamp}</span>
                    </div>
                  </div>

                  {!isAi && (
                    <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5 font-bold text-xs">
                      {user?.firstName?.[0] || user?.username?.[0] || 'U'}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3 items-start justify-start">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-slate-200/90 rounded-2xl px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce"></span>
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce [animation-delay:0.4s]"></span>
                    <span className="text-xs text-slate-400 ml-1 font-medium">
                      Income Protection Assistant is generating response...
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Quick Questions Bar */}
          <div className="px-4 sm:px-6 py-2.5 bg-white border-t border-slate-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-500" />
              Suggested:
            </span>
            {QUICK_SUGGESTIONS.map((sugg, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(sugg)}
                disabled={isTyping}
                className="shrink-0 text-xs px-3 py-1 rounded-full bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200/80 transition disabled:opacity-50"
              >
                {sugg}
              </button>
            ))}
          </div>

          {/* Message Input & Action Bar */}
          <div className="p-4 sm:p-5 bg-white border-t border-slate-200/80">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2.5"
            >
              <div className="relative flex-1">
                <input
                  ref={chatInputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  disabled={isTyping}
                  placeholder="Ask about your insurance policy, claims, premium rates, or type in Hindi/Hinglish..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={!inputMessage.trim() || isTyping}
                className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm shadow-xs transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>

            <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span>Press <strong className="font-semibold text-slate-500">Enter ↵</strong> to send message</span>
              <span className="hidden sm:inline">Collaborative AI Backend • Micro-Insurance Knowledge Engine</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          SECTION B: FREQUENTLY ASKED QUESTIONS (8 CARDS)
         ======================================================== */}
      <div>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <HelpCircle className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              8 Answers
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Click on any question to view its verified policy answer or send it directly to the AI Chatbot for in-depth discussion.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQ_ITEMS.map((faq) => {
            const isExpanded = activeFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden ${
                  isExpanded
                    ? 'border-indigo-300 shadow-md ring-1 ring-indigo-200/50'
                    : 'border-slate-200/80 hover:border-slate-300 shadow-xs'
                }`}
              >
                {/* FAQ Header Clickable */}
                <div
                  onClick={() => toggleFaq(faq.id)}
                  className="p-4 sm:p-5 cursor-pointer flex items-start justify-between gap-3 select-none"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {faq.id}
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-xs sm:text-sm hover:text-indigo-600 transition">
                        {faq.question}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                        {faq.summary}
                      </p>
                    </div>
                  </div>

                  <span className="p-1 text-slate-400 hover:text-slate-600 rounded-lg shrink-0 mt-0.5">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </div>

                {/* Expanded Details & AI Action */}
                {isExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-slate-50/50 space-y-3 animate-fade-in">
                    <div className="text-xs text-slate-700 leading-relaxed pt-2">
                      {renderFormattedText(faq.details)}
                    </div>

                    <div className="pt-2 flex items-center justify-between flex-wrap gap-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Topic: {faq.category} Protection
                      </span>

                      <button
                        onClick={() => handleStartConversation(faq.suggestedQuery)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-xs transition"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        <span>Ask AI Assistant More</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default UserSupportPage;
