import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const LoginPage = () => {
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const { login, authError } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!usernameOrEmail.trim()) {
      setFormError('Please enter your work email or username.');
      return;
    }
    if (!password) {
      setFormError('Please enter your account password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(usernameOrEmail.trim(), password);
    setIsSubmitting(false);

    if (result.success) {
      showToast(result.message || 'Welcome back! Authentication successful.', 'success');
      const intended = location.state?.from?.pathname;
      const destination =
        intended && intended !== '/dashboard' && !intended.includes('/login')
          ? intended
          : result.redirectPath || '/user/dashboard';
      navigate(destination, { replace: true });
    } else {
      setFormError(result.error);
    }
  };

  const fillCredentials = (role) => {
    if (role === 'admin') {
      setUsernameOrEmail('admin');
      setPassword('admin123');
      showToast('Admin credentials loaded: admin / admin123', 'info');
    } else {
      setUsernameOrEmail('aditya_user');
      setPassword('User@123');
      showToast('Member credentials loaded: aditya_user / User@123', 'info');
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-grid-slate">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.14)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        {/* Left Side: Brand & Social Proof */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#0b1120] bg-dot-dark p-10 flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Salaried Income Protection</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight leading-snug">
              Uninterrupted financial stability during corporate career shifts.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Coverly provides guaranteed monthly income continuity for professionals facing involuntary restructuring and layoffs.
            </p>
          </div>

          <div className="relative z-10 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3.5">
            <p className="text-sm text-slate-200 italic leading-relaxed">
              "When our product division was restructured, Coverly’s monthly benefit gave me 3 months of breathing room to land my lead role at a tier-1 firm."
            </p>
            <div className="flex items-center gap-3 pt-2.5 border-t border-white/10">
              <div className="w-9 h-9 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-bold text-xs flex items-center justify-center">
                NM
              </div>
              <div>
                <p className="text-xs font-bold text-white">Nisha Mishra</p>
                <p className="text-[11px] text-slate-400">Senior Frontend Engineer · Fintech</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>256-Bit TLS</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-indigo-400" />
              <span>Regulated Escrow Pool</span>
            </span>
          </div>
        </div>

        {/* Right Side: Clean Authentication Form */}
        <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-between">
          <div>
            <div className="space-y-1.5 mb-7">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl bg-[#0b1120] flex items-center justify-center text-white shadow-xs">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                </div>
                <span className="font-extrabold text-xl text-slate-900 tracking-tight">
                  coverly
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Sign in to your account
              </h1>
              <p className="text-sm text-slate-500">
                Manage your income protection policies, view coverage, and track claims.
              </p>
            </div>

            {(formError || authError) && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-3 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5 flex-1">
                  <p className="font-bold text-rose-950">Authentication Notice</p>
                  <p className="text-rose-800 leading-relaxed">{formError || authError}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Work Email or Username
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="name@company.com or username"
                    autoComplete="username"
                    className="w-full h-11 pl-10 pr-4 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    className="w-full h-11 pl-10 pr-10 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  <span className="text-xs text-slate-600 font-medium">Remember this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 flex items-center justify-center gap-2 px-4 bg-[#0b1120] hover:bg-slate-800 text-white font-semibold text-sm rounded-xl shadow-sm transition disabled:opacity-70 mt-4 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Authenticating secure session...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4 text-indigo-300" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 space-y-4">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <span className="text-slate-700 font-bold text-xs flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>Quick Sandbox Accounts (Click to Fill)</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => fillCredentials('member')}
                  className="p-3 rounded-xl bg-white border border-slate-200 text-left hover:border-indigo-400 hover:shadow-xs transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs group-hover:text-indigo-600">
                      Normal Member
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ROLE_USER
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono mt-1">
                    aditya_user · User@123
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => fillCredentials('admin')}
                  className="p-3 rounded-xl bg-white border border-slate-200 text-left hover:border-indigo-400 hover:shadow-xs transition group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-xs group-hover:text-indigo-600">
                      Administrator
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                      ROLE_ADMIN
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono mt-1">
                    admin · admin123
                  </p>
                </button>
              </div>
            </div>

            <p className="text-center text-sm text-slate-600">
              New to Coverly?{' '}
              <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-800 transition">
                Create a member account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
