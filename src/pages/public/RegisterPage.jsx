import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [clientError, setClientError] = useState('');

  const { register } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setClientError('');
  };

  const handlePrefill = () => {
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    setFormData({
      username: `member_${randomSuffix}`,
      email: `aditya.mishra${randomSuffix}@techfirm.com`,
      password: 'Password@123',
      confirmPassword: 'Password@123',
      firstName: 'Aditya',
      lastName: 'Mishra',
      phoneNumber: '+91 98765 43210',
    });
    setClientError('');
    showToast('Prefilled with sample professional profile.', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setClientError('');

    if (!termsAccepted) {
      setClientError('Please accept the Terms of Coverage and Privacy Policy to proceed.');
      return;
    }
    if (formData.username.trim().length < 3) {
      setClientError('Username must be at least 3 characters.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setClientError('Please provide a valid work or personal email address.');
      return;
    }
    if (formData.password.length < 6) {
      setClientError('Password must be at least 6 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setClientError('Passwords do not match.');
      return;
    }
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setClientError('First name and last name are required for policy registration.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      username: formData.username.trim(),
      email: formData.email.trim(),
      password: formData.password,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      phoneNumber: formData.phoneNumber.trim() || undefined,
      roles: ['ROLE_USER'],
    });
    setIsSubmitting(false);

    if (result.success) {
      showToast('Account created successfully! Welcome to Coverly.', 'success');
      navigate(result.redirectPath || '/user/dashboard', { replace: true });
    } else {
      setClientError(result.error);
    }
  };

  const inputClass =
    'w-full h-11 px-3.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition';
  const inputIconClass =
    'w-full h-11 pl-10 pr-4 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition';
  // Keep this notice tied to this form submission so editing the form clears it.
  const registrationError = clientError;
  const emailAlreadyRegistered = /email.*(already registered|already exists|already taken|duplicate)|(already registered|already exists|already taken).*email/i.test(registrationError);
  const usernameAlreadyTaken = /username.*(already registered|already exists|already taken|duplicate)|(already registered|already exists|already taken).*username/i.test(registrationError);
  const accountAlreadyExists = emailAlreadyRegistered;

  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center p-4 sm:p-6 lg:p-10 bg-grid-slate">
      <div className="max-w-5xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.14)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[660px]">
        {/* Left Side */}
        <div className="hidden lg:flex lg:col-span-5 bg-[#0b1120] bg-dot-dark p-10 flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-72 h-72 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Salaried Income Protection</span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight leading-snug">
              Join salaried professionals safeguarding their career runway.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Activate automated income protection so your family, EMIs, and living expenses remain covered during involuntary restructuring.
            </p>
          </div>

          <div className="relative z-10 space-y-3.5 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
            {[
              'Up to ₹80,000/month salary replacement payout',
              'Protects against corporate restructuring & layoffs',
              'Fast digital claim processing with OCR verification',
              'Cancel or adjust coverage anytime with monthly AutoPay',
            ].map((text, i) => (
              <div key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-snug">{text}</span>
              </div>
            ))}
          </div>

          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <span>Regulated Micro-Insurance Reserves</span>
            <span>256-Bit TLS</span>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:col-span-7 p-7 sm:p-11 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#0b1120] flex items-center justify-center text-white shadow-xs">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                  </div>
                  <span className="font-extrabold text-xl text-slate-900 tracking-tight">
                    coverly
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Create your member account
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Enroll in monthly salary protection tailored for corporate employees.
                </p>
              </div>

              <button
                type="button"
                onClick={handlePrefill}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition shrink-0 cursor-pointer"
                title="Fill sample details for quick testing"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Prefill Sample</span>
              </button>
            </div>

            {registrationError && (
              <div
                className={`mb-5 p-4 rounded-xl border text-xs flex items-start gap-3 animate-fade-in ${
                  accountAlreadyExists
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
                role="alert"
                aria-live="polite"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5 flex-1">
                  <p className="font-bold">
                    {emailAlreadyRegistered
                      ? 'Account already exists'
                      : usernameAlreadyTaken
                        ? 'Username already taken'
                        : 'Registration Notice'}
                  </p>
                  <p className="leading-relaxed">{registrationError}</p>
                  {usernameAlreadyTaken && (
                    <p className="pt-1">Choose a different username, then submit the form again. Your email can stay the same.</p>
                  )}
                  {accountAlreadyExists && (
                    <p className="pt-1">
                      Sign in to your existing account, or use a different email address.{' '}
                      <Link to="/login" className="font-bold underline underline-offset-2 hover:text-indigo-700">
                        Go to sign in
                      </Link>
                    </p>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">First Name *</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="e.g. Aditya"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Last Name *</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="e.g. Mishra"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Username *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="aditya_mishra"
                      className={inputIconClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Mobile Phone</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className={inputIconClass}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Corporate or Personal Email *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@company.com"
                    className={inputIconClass}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Password *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Min 6 characters"
                      className="w-full h-11 pl-10 pr-10 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter password"
                      className={inputIconClass}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="pt-1">
                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 border-slate-300 focus:ring-indigo-500 mt-0.5"
                  />
                  <span className="text-xs text-slate-600 leading-relaxed">
                    I confirm I am a full-time salaried employee and agree to the{' '}
                    <a href="#terms" className="text-indigo-600 font-semibold hover:underline">
                      Policy Terms
                    </a>{' '}
                    and{' '}
                    <a href="#privacy" className="text-indigo-600 font-semibold hover:underline">
                      Privacy Notice
                    </a>
                    .
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 flex items-center justify-center gap-2 px-4 bg-[#0b1120] hover:bg-slate-800 text-white font-semibold text-sm rounded-xl shadow-sm transition disabled:opacity-70 mt-4 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Creating Protected Account...</span>
                ) : (
                  <>
                    <span>Create Member Account</span>
                    <ArrowRight className="w-4 h-4 text-indigo-300" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 text-center text-sm text-slate-600">
            <span>Already have an account? </span>
            <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-800 transition">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
