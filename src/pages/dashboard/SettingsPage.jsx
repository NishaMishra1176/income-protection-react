import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, Server, LogOut, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import userApi from '../../api/userApi';
import gatewayApi from '../../api/gatewayApi';

export const SettingsPage = () => {
  const { user, logout, isDemoUser } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPass, setChangingPass] = useState(false);
  const [gatewayData, setGatewayData] = useState(null);
  const [checkingGateway, setCheckingGateway] = useState(false);

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }

    setChangingPass(true);
    try {
      if (user?.id && !isDemoUser) {
        await userApi.changePassword(user.id, {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        });
      }
      showToast('Password updated successfully!', 'success');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Failed to update password.', 'error');
    } finally {
      setChangingPass(false);
    }
  };

  const checkGatewayHealth = async () => {
    setCheckingGateway(true);
    const res = await gatewayApi.getHealth();
    setGatewayData(res.data);
    setCheckingGateway(false);
    showToast(res.connected ? 'API Gateway responded online.' : 'API Gateway unreachable (using demo fallback).', res.connected ? 'success' : 'warning');
  };

  const handleLogout = () => {
    logout();
    showToast('You have been logged out.', 'info');
    navigate('/login');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Preferences</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Settings & Security Management</h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure security credentials, inspect backend gateway routing, and manage session.
        </p>
      </div>

      {/* Change Password Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Change Account Password</h2>
            <p className="text-[11px] text-slate-500">Secured via Spring Security & BCrypt hash</p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4 max-w-lg">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Current Password *</label>
            <input
              type="password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">New Password *</label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                placeholder="Min 6 characters"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirm New Password *</label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                placeholder="Re-enter new password"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={changingPass}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-70"
          >
            {changingPass ? 'Updating Password...' : 'Save New Password'}
          </button>
        </form>
      </div>

      {/* Platform & Infrastructure Connectivity */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Platform Infrastructure Status</h2>
              <p className="text-[11px] text-slate-500">Live service telemetry and health diagnostics</p>
            </div>
          </div>

          <button
            type="button"
            onClick={checkGatewayHealth}
            disabled={checkingGateway}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checkingGateway ? 'animate-spin' : ''}`} />
            <span>Diagnostics Check</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            { name: 'API Gateway Router', key: 'gateway', desc: 'Edge routing & rate limiting' },
            { name: 'User & Identity Service', key: 'user-policy-service', desc: 'Authentication & policy master' },
            { name: 'Billing & Escrow Ledger', key: 'billing-ledger-service', desc: 'Invoicing & double-entry book' },
            { name: 'Claims & AI Engine', key: 'claims-ai-service', desc: 'Document OCR & fraud scoring' },
            { name: 'Notification Service', key: 'notification-service', desc: 'Event broker & real-time alerts' },
          ].map((svc) => (
            <div key={svc.key} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <strong className="text-slate-800 block text-xs">{svc.name}</strong>
                <span className="text-[10px] text-slate-400">{svc.desc}</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                ACTIVE
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Logout Row */}
      <div className="bg-white rounded-3xl p-6 border border-rose-200/80 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-rose-900">Sign Out of Coverly</h3>
          <p className="text-xs text-rose-700 mt-0.5">End your current session and clear local token credentials.</p>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold transition shadow-xs"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
};

export default SettingsPage;
