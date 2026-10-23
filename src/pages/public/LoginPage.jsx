import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Server,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const LoginPage = () => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [showDemoFallbackButton, setShowDemoFallbackButton] = useState(false);

  const { login, demoLogin, authError, apiTarget, switchApiTarget } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setShowDemoFallbackButton(false);

    if (!usernameOrEmail.trim()) {
      setFormError('Please enter your username or email.');
      return;
    }
    if (!password) {
      setFormError('Please enter your account password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(usernameOrEmail, password);
    setIsSubmitting(false);

    if (result.success) {
      showToast(result.message || 'Signed in successfully!', 'success');
      navigate(from, { replace: true });
    } else {
      setFormError(result.error);
      if (result.isNetworkError) {
        setShowDemoFallbackButton(true);
      }
    }
  };

  const handleQuickFill = (u, p) => {
    setUsernameOrEmail(u);
    setPassword(p);
  };

  const handleInstantDemoLogin = (role = 'member') => {
    demoLogin(role);
    showToast(
      role === 'admin'
        ? 'Logged in as Administrator (ROLE_ADMIN)'
        : 'Logged in as Demo Salaried Member (Nisha Mishra)',
      'info'
    );
    navigate('/dashboard');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-7 sm:p-9 rounded-3xl border border-slate-200/90 shadow-xl">
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-900 text-white shadow-md mx-auto mb-2">
            <ShieldCheck className="w-6 h-6 text-indigo-400" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-sans">
            Member Sign In
          </h1>
          <p className="text-xs text-slate-500">
            Income Protection Platform · Authentication Portal
          </p>
        </div>

        {/* Backend Target Selector */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
            <span className="flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-indigo-600" />
              <span>Target Backend API</span>
            </span>
            <span className="font-mono text-[10px] text-slate-500 truncate max-w-[170px]">
              {apiTarget}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => switchApiTarget('http://localhost:8081')}
              className={`py-1.5 px-2 rounded-lg font-semibold border text-center transition ${
                apiTarget.includes(':8081')
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Auth Port 8081 (Direct)
            </button>
            <button
              type="button"
              onClick={() => switchApiTarget('http://localhost:8080')}
              className={`py-1.5 px-2 rounded-lg font-semibold border text-center transition ${
                apiTarget.includes(':8080')
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Gateway 8080
            </button>
          </div>
        </div>

        {/* Quick 1-Click Demo Logins */}
        <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-indigo-950 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Instant 1-Click Demo Login</span>
            </span>
            <span className="text-[10px] text-indigo-700 font-medium">Bypasses offline API</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleInstantDemoLogin('member')}
              className="py-2 px-3 bg-white hover:bg-indigo-100/60 border border-indigo-200 text-slate-800 rounded-xl font-semibold text-[11px] text-left transition shadow-2xs"
            >
              <div className="font-bold text-indigo-900">Nisha Mishra</div>
              <div className="text-[10px] text-slate-500">Member · Salaried IT</div>
            </button>

            <button
              type="button"
              onClick={() => handleInstantDemoLogin('admin')}
              className="py-2 px-3 bg-white hover:bg-indigo-100/60 border border-indigo-200 text-slate-800 rounded-xl font-semibold text-[11px] text-left transition shadow-2xs"
            >
              <div className="font-bold text-indigo-900">System Admin</div>
              <div className="text-[10px] text-slate-500">ROLE_ADMIN · Full access</div>
            </button>
          </div>
        </div>

        {/* Error Notification */}
        {(formError || authError) && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-2">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-rose-950">Authentication Notice</p>
                <p className="mt-0.5 leading-relaxed text-[11px] text-rose-800">
                  {formError || authError}
                </p>
              </div>
            </div>

            {showDemoFallbackButton && (
              <button
                type="button"
                onClick={() => handleInstantDemoLogin('member')}
                className="w-full mt-2 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition"
              >
                <span>Continue with Demo Session Instead</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">Username or Email</label>
              <div className="flex gap-2 text-[10px] text-indigo-600 font-semibold">
                <button
                  type="button"
                  onClick={() => handleQuickFill('admin', 'admin123')}
                  className="hover:underline"
                >
                  Fill Admin
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => handleQuickFill('nisha_mishra', 'password123')}
                  className="hover:underline"
                >
                  Fill Member
                </button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                placeholder="admin or nisha_mishra"
                autoComplete="username"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-700">Password</label>
              <span className="text-[10px] text-slate-400">BCrypt Encrypted</span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-md transition disabled:opacity-70 mt-5"
          >
            {isSubmitting ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-600">
          <span>Don't have an account yet? </span>
          <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-800">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
