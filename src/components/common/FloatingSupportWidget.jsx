import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Headset,
  Bot,
  X,
  Send,
  Trash2,
  Sparkles,
  Database,
  FileText,
  ExternalLink,
  LogIn,
  ChevronDown,
  ChevronUp,
  Maximize2,
} from 'lucide-react';
import chatbotApi, { getActiveSupportToken } from '../../api/chatbotApi';
import { useAuth } from '../../context/AuthContext';

const buildWelcomeMsg = (displayName = '') => {
  const greeting = displayName ? `Hi **${displayName}**!` : 'Hi!';
  return {
    id: 'floating-welcome',
    sender: 'ai',
    text: `${greeting} I am **Coverly Support AI**, your personal assistant. Ask me anything about income protection plans, waiting periods, claim documents, or monthly billing—in English, Hindi, or Hinglish.`,
    model: 'Coverly Support AI',
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    sources: [],
  };
};

const QUICK_PROMPTS = [
  'What is the waiting period for Bronze tier?',
  'Which documents are required for a claim?',
  'How much monthly premium do I pay?',
  'Hindi me samjhaiye',
];

const formatInlineText = (content) => {
  const parts = content.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

const renderCompactMarkdown = (text) => {
  if (!text) return null;
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-1.5" />;
    if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      return (
        <h4 key={i} className="font-bold text-slate-900 text-xs mt-2 mb-0.5">
          {trimmed.replace(/^#{2,3}\s/, '')}
        </h4>
      );
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      return (
        <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700 my-0.5">
          <span className="text-indigo-600 font-bold">•</span>
          <span className="leading-relaxed">{formatInlineText(trimmed.slice(2))}</span>
        </div>
      );
    }
    if (/^\d+\.\s/.test(trimmed)) {
      const m = trimmed.match(/^(\d+)\.\s(.*)$/);
      return (
        <div key={i} className="flex items-start gap-1.5 text-xs text-slate-700 my-0.5">
          <span className="font-bold text-indigo-600 shrink-0">{m[1]}.</span>
          <span className="leading-relaxed">{formatInlineText(m[2])}</span>
        </div>
      );
    }
    if (trimmed.startsWith('|')) {
      return (
        <p key={i} className="text-[11px] font-mono text-slate-600 leading-snug">
          {trimmed}
        </p>
      );
    }
    return (
      <p key={i} className="text-xs text-slate-700 leading-relaxed">
        {formatInlineText(trimmed)}
      </p>
    );
  });
};

export const FloatingSupportWidget = () => {
  const { isAuthenticated, user } = useAuth();
  const displayName = user?.firstName || user?.username || '';
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [buildWelcomeMsg(displayName)]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [useRag, setUseRag] = useState(true);
  const [healthInfo, setHealthInfo] = useState(null);
  const [hasToken, setHasToken] = useState(Boolean(getActiveSupportToken()));
  const [expandedSourcesId, setExpandedSourcesId] = useState(null);

  // Optional FastAPI direct login/register drawer for guests
  const [showAuthBox, setShowAuthBox] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const endRef = useRef(null);

  useEffect(() => {
    setHasToken(Boolean(getActiveSupportToken()));
    setMessages((prev) =>
      prev.length === 1 && prev[0]?.id === 'floating-welcome'
        ? [buildWelcomeMsg(displayName)]
        : prev
    );
  }, [isAuthenticated, user, isOpen, displayName]);

  useEffect(() => {
    let active = true;
    chatbotApi.getDetailedHealth().then((info) => {
      if (active && info) setHealthInfo(info);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !getActiveSupportToken()) return;
    let active = true;
    chatbotApi.getChatHistory(25).then((history) => {
      if (!active || !Array.isArray(history) || history.length === 0) return;
      const mapped = [];
      history
        .slice()
        .reverse()
        .forEach((item) => {
          const ts = item.created_at
            ? new Date(item.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })
            : '';
          mapped.push({
            id: `hist-u-${item.id}`,
            sender: 'user',
            text: item.message,
            timestamp: ts,
          });
          mapped.push({
            id: `hist-a-${item.id}`,
            sender: 'ai',
            text: item.response,
            model: item.model || 'Gemini',
            timestamp: ts,
            sources: [],
          });
        });
      setMessages([buildWelcomeMsg(displayName), ...mapped]);
    });
    return () => {
      active = false;
    };
  }, [isOpen, hasToken, displayName]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleSend = async (customText) => {
    const query = (customText ?? input).trim();
    if (!query || isTyping) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (customText === undefined) setInput('');
    setIsTyping(true);

    try {
      const res = await chatbotApi.sendMessage(query, { useRag, userName: displayName });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'ai',
          text: res.response,
          model: res.model,
          rag_used: res.rag_used,
          sources: res.sources || [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'ai',
          text: !getActiveSupportToken()
            ? 'Connect a support account to use the live AI assistant. Use Connect above to sign in or create a support account.'
            : 'The live AI assistant could not complete that request. Please try again shortly.',
          model: 'Support Assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: [],
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClear = async () => {
    await chatbotApi.clearChatHistory();
    setMessages([buildWelcomeMsg(displayName)]);
  };

  const handleSupportAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        await chatbotApi.registerSupportUser({
          name: authForm.name.trim(),
          email: authForm.email.trim(),
          password: authForm.password,
        });
      }
      await chatbotApi.loginSupportUser({
        email: authForm.email.trim(),
        password: authForm.password,
      });
      setHasToken(true);
      setShowAuthBox(false);
    } catch (err) {
      setAuthError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          'Authentication failed on FastAPI (:8000).'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const isServiceOnline =
    healthInfo?.status === 'healthy' || healthInfo?.status === 'UP';

  return (
    <>
      {/* Floating Chat Popover */}
      {isOpen && (
        <div className="fixed bottom-22 right-4 sm:right-5 z-40 w-[calc(100vw-2rem)] sm:w-[410px] h-[560px] max-h-[80vh] bg-white rounded-2xl border border-slate-200/90 shadow-[0_24px_64px_-12px_rgba(15,23,42,0.28)] flex flex-col overflow-hidden animate-scale-in">
          {/* Header */}
          <div className="bg-[#0b1120] text-white px-4 py-3.5 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#0b1120] ${
                    isServiceOnline ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight truncate">
                  Coverly Support AI
                </p>
                <p className="text-[11px] text-slate-300 truncate">
                  {!hasToken
                    ? 'Connect for live AI'
                    : isServiceOnline
                    ? `${healthInfo?.gemini_model || 'Gemini RAG'} · Live`
                    : '24/7 Support Assistant'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setUseRag((prev) => !prev)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                  useRag
                    ? 'bg-indigo-500/20 text-indigo-200 border-indigo-400/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
                title="Toggle RAG Knowledge Retrieval (use_rag)"
              >
                <Database className="w-3 h-3" />
                <span>{hasToken ? `RAG ${useRag ? 'ON' : 'OFF'}` : 'SIGN IN'}</span>
              </button>

              {isAuthenticated && (
                <Link
                  to="/user/support"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  title="Open full Support Center"
                >
                  <Maximize2 className="w-4 h-4" />
                </Link>
              )}

              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                title="Clear conversation"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                aria-label="Close Support Chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Guest Live-RAG Auth Banner (when not logged in) */}
          {!hasToken && (
            <div className="bg-indigo-50/90 border-b border-indigo-200/80 px-3.5 py-2 shrink-0">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-indigo-900 font-medium truncate">
                  Sign in for live Gemini RAG &amp; saved history
                </span>
                <button
                  type="button"
                  onClick={() => setShowAuthBox((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] shrink-0 cursor-pointer transition"
                >
                  <LogIn className="w-3 h-3" />
                  <span>{showAuthBox ? 'Hide' : 'Connect'}</span>
                </button>
              </div>

              {showAuthBox && (
                <form onSubmit={handleSupportAuth} className="mt-2.5 pt-2 border-t border-indigo-200/80 space-y-2">
                  <div className="flex gap-2 text-[11px] font-bold">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        authMode === 'login'
                          ? 'bg-indigo-600 text-white'
                          : 'text-indigo-700 hover:bg-indigo-100'
                      }`}
                    >
                      FastAPI Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('register')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        authMode === 'register'
                          ? 'bg-indigo-600 text-white'
                          : 'text-indigo-700 hover:bg-indigo-100'
                      }`}
                    >
                      Register
                    </button>
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="ml-auto text-indigo-700 hover:underline flex items-center gap-0.5"
                    >
                      <span>Portal Login</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>

                  {authMode === 'register' && (
                    <input
                      type="text"
                      placeholder="Full name"
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                      className="w-full h-8 px-2.5 rounded-lg bg-white border border-indigo-200 text-xs"
                      required
                    />
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="email"
                      placeholder="Email"
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      className="h-8 px-2.5 rounded-lg bg-white border border-indigo-200 text-xs"
                      required
                    />
                    <input
                      type="password"
                      placeholder="Password"
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      className="h-8 px-2.5 rounded-lg bg-white border border-indigo-200 text-xs"
                      required
                    />
                  </div>
                  {authError && (
                    <p className="text-[11px] text-rose-600 font-medium">{authError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full h-8 rounded-lg bg-[#0b1120] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {authBusy
                      ? 'Connecting...'
                      : authMode === 'register'
                      ? 'Register & Connect'
                      : 'Sign In to Support AI'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Messages Stream */}
          <div className="flex-1 bg-slate-50/70 p-3.5 overflow-y-auto space-y-3">
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai';
              const hasSources = isAi && Array.isArray(msg.sources) && msg.sources.length > 0;
              const sourcesOpen = expandedSourcesId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 items-start ${isAi ? 'justify-start' : 'justify-end'}`}
                >
                  {isAi && (
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-3 shadow-2xs ${
                      isAi
                        ? 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs'
                        : 'bg-indigo-600 text-white rounded-tr-xs'
                    }`}
                  >
                    {isAi ? (
                      <div className="space-y-0.5">{renderCompactMarkdown(msg.text)}</div>
                    ) : (
                      <p className="text-xs whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    )}

                    {/* RAG Sources Citations */}
                    {hasSources && (
                      <div className="mt-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSourcesId(sourcesOpen ? null : msg.id)
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                        >
                          <FileText className="w-3 h-3" />
                          <span>{msg.sources.length} Knowledge Base Source(s)</span>
                          {sourcesOpen ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                        {sourcesOpen && (
                          <div className="mt-1.5 space-y-1.5">
                            {msg.sources.map((src, idx) => (
                              <div
                                key={idx}
                                className="p-2 rounded-lg bg-slate-50 border border-slate-200/70 text-[10px] text-slate-600"
                              >
                                <div className="flex justify-between font-bold text-slate-800">
                                  <span className="truncate">{src.title || src.filename}</span>
                                  {src.score !== undefined && (
                                    <span className="text-indigo-600 ml-1">
                                      {Math.round(Number(src.score) * 100)}%
                                    </span>
                                  )}
                                </div>
                                {src.snippet && (
                                  <p className="text-slate-500 mt-0.5 line-clamp-2">
                                    {src.snippet}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div
                      className={`mt-1.5 flex items-center justify-between gap-2 text-[10px] ${
                        isAi ? 'text-slate-400' : 'text-indigo-200'
                      }`}
                    >
                      {isAi && (
                        <span className="truncate font-mono">
                          {msg.rag_used ? `RAG · ${msg.model}` : msg.model}
                        </span>
                      )}
                      <span className="ml-auto shrink-0">{msg.timestamp}</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-2 items-center text-xs text-slate-500">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <span className="bg-white border border-slate-200 px-3 py-2 rounded-2xl text-xs text-slate-600">
                  Thinking with Support AI...
                </span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Suggestions */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-[11px] font-medium text-slate-700 whitespace-nowrap transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask about plans, claims, or billing..."
              className="flex-1 h-10 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="h-10 w-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition disabled:opacity-50 shrink-0 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Customer Support Launcher Button (Bottom-Right) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 h-13 px-4 rounded-full bg-[#0b1120] hover:bg-indigo-600 text-white shadow-[0_12px_32px_-6px_rgba(15,23,42,0.45)] border border-slate-700/80 transition-all duration-200 cursor-pointer"
        aria-label={isOpen ? 'Close Customer Support Chat' : 'Open Customer Support Chat'}
        title="Customer Support AI"
      >
        <div className="relative flex items-center justify-center">
          {isOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Headset className="w-5 h-5 text-indigo-300 group-hover:text-white transition-colors" />
          )}
          {!isOpen && (
            <span
              className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-[#0b1120] ${
                isServiceOnline ? 'bg-emerald-400' : 'bg-indigo-400'
              }`}
            />
          )}
        </div>
        <span className="text-xs font-bold tracking-tight hidden sm:inline">
          {isOpen ? 'Close Support' : 'Support AI'}
        </span>
      </button>
    </>
  );
};

export default FloatingSupportWidget;
