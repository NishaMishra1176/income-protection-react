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
  Building2,
  TrendingUp,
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

  const { login, demoLogin, authError } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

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
      // Prioritize role-based destination or specific intended protected path
      const intended = location.state?.from?.pathname;
      const destination = intended && intended !== '/dashboard' && !intended.includes('/login')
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

  const handleQuickLogin = (role = 'member') => {
    const res = demoLogin(role);
    showToast(
      role === 'admin'
        ? 'Signed in as Administrator (ROLE_ADMIN)'
        : 'Signed in as Verified Member (ROLE_USER)',
      'success'
    );
    navigate(res.redirectPath || (role === 'admin' ? '/admin/dashboard' : '/user/dashboard'));
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Side: InsurTech Brand & Social Proof (Desktop) */}
        <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-10 flex-col justify-between text-white relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand Tag */}
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-indigo-300 text-xs font-semibold backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span>Salaried Income Protection</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight leading-snug">
              Uninterrupted financial stability during corporate career shifts.
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Coverly provides guaranteed monthly income continuity for knowledge professionals facing involuntary restructuring and layoffs.
            </p>
          </div>

          {/* Testimonial Quote */}
          <div className="relative z-10 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-3">
            <p className="text-xs text-slate-200 italic leading-relaxed">
              "When our product division was restructured, Coverly’s monthly benefit gave me 3 months of financial peace to focus and land my lead role at a tier-1 firm."
            </p>
            <div className="flex items-center gap-3 pt-1 border-t border-white/10">
              <div className="w-8 h-8 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-bold text-xs flex items-center justify-center">
                NM
              </div>
              <div>
                <p className="text-xs font-bold text-white">Nisha Mishra</p>
                <p className="text-[10px] text-slate-400">Senior Frontend Engineer · Fintech</p>
              </div>
            </div>
          </div>

          {/* Bottom Security / Trust Badges */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>256-Bit Bank Grade TLS</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Regulated Escrow Pool</span>
            </span>
          </div>
        </div>

        {/* Right Side: Clean Authentication Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="space-y-1 mb-8">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                </div>
                <span className="font-extrabold text-lg text-slate-900 font-sans tracking-tight">
                  coverly
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Sign in to your account
              </h1>
              <p className="text-xs text-slate-500">
                Manage your income protection policies, view coverage, and file claims.
              </p>
            </div>

            {/* Error Message */}
            {(formError || authError) && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-3 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1 flex-1">
                  <p className="font-semibold text-rose-950">Authentication Notice</p>
                  <p className="text-[11px] text-rose-800 leading-relaxed">
                    {formError || authError}
                  </p>
                </div>
              </div>
            )}

            {/* Login Form */}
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
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => showToast('Password reset link sent to your registered email.', 'info')}
                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition"
                  >
                    Forgot password?
                  </button>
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
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition"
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
                    className="w-3.5 h-3.5 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  <span className="text-xs text-slate-600">Remember this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-md transition disabled:opacity-70 mt-5"
              >
                {isSubmitting ? (
                  <span>Authenticating secure session...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Bottom Area: Test Credentials & Registration Link */}
          <div className="pt-5 mt-5 border-t border-slate-100 space-y-3.5">
            {/* Quick Fill / Test User Details */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-bold text-[11px] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>Verified Backend Accounts (Click to Fill):</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Member Account */}
                <button
                  type="button"
                  onClick={() => fillCredentials('member')}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-left hover:border-indigo-400 hover:shadow-xs transition group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-[11px] group-hover:text-indigo-600">
                      Normal Member
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ROLE_USER
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    User: <strong>aditya_user</strong>
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Pass: <strong>User@123</strong>
                  </p>
                </button>

                {/* Admin Account */}
                <button
                  type="button"
                  onClick={() => fillCredentials('admin')}
                  className="p-2.5 rounded-xl bg-white border border-slate-200 text-left hover:border-indigo-400 hover:shadow-xs transition group"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 text-[11px] group-hover:text-indigo-600">
                      Administrator
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                      ROLE_ADMIN
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                    User: <strong>admin</strong>
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Pass: <strong>admin123</strong>
                  </p>
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-slate-600">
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
