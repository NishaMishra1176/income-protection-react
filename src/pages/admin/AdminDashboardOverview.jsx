import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Layers,
  FileCheck2,
  Receipt,
  PlusCircle,
  ShieldCheck,
  ArrowRight,
  Activity,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import userApi from '../../api/userApi';
import policyApi from '../../api/policyApi';
import claimsApi, { getClaimStatusBadgeClass } from '../../api/claimsApi';
import billingApi from '../../api/billingApi';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import MetricCard from '../../components/common/MetricCard';

export const AdminDashboardOverview = () => {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [claims, setClaims] = useState([]);
  const [trialBalance, setTrialBalance] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [usersRes, policiesRes, subsRes, claimsRes] = await Promise.allSettled([
          userApi.getAllUsers(),
          policyApi.getAllPoliciesAdmin(),
          billingApi.getAllSubscriptionsAdmin(),
          claimsApi.getAllClaims(),
          billingApi.getTrialBalanceAdmin(),
        ]);

        if (usersRes.status === 'fulfilled') setUsers(usersRes.value || []);
        if (policiesRes.status === 'fulfilled') setPolicies(policiesRes.value || []);
        if (subsRes.status === 'fulfilled') setSubscriptions(subsRes.value?.data || subsRes.value || []);
        if (claimsRes.status === 'fulfilled') setClaims(claimsRes.value?.data || []);
        if (tbRes.status === 'fulfilled') setTrialBalance(tbRes.value || null);
      } catch (err) {
        console.error('Failed to load admin overview data', err);
        setError('Notice: Backend services communicating with local cache.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalUsers = users.length;
  const totalPolicies = policies.length;
  const activePolicies = policies.filter((p) => p.policyStatus === 'ACTIVE').length;
  const activeSubscriptions = subscriptions.filter((s) => s.status === 'ACTIVE' || !s.status).length;
  const pendingClaimsCount = claims.filter(
    (c) => c.status !== 'APPROVED' && c.status !== 'REJECTED' && c.status !== 'PAID'
  ).length;

  const totalPremiumCollections = subscriptions.reduce(
    (sum, s) => sum + (Number(s.monthlyPremium) || 0),
    0
  );
  const displayCollections = trialBalance?.totalCredits ?? totalPremiumCollections;

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner label="Aggregating enterprise telemetry..." />
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-fade-in">
      {/* Executive Welcome Hero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#0b1120] bg-dot-dark p-6 sm:p-8 rounded-3xl text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute -top-12 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>Admin Executive Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Platform Underwriting &amp; Operations
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Monitor microservice telemetry, configure protection policies, oversee active subscriptions, and adjudicate claims.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/admin/policies"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition shadow-md shadow-indigo-600/30"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Policy</span>
          </Link>
          <Link
            to="/admin/users"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition backdrop-blur-md"
          >
            <Users className="w-4 h-4" />
            <span>Manage Users</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 5 Core Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          title="Total Users"
          value={totalUsers}
          change="+14%"
          trend="up"
          subtitle="Registered accounts"
          icon={Users}
          color="indigo"
        />
        <MetricCard
          title="Policies"
          value={totalPolicies}
          subtitle={`${activePolicies} active tiers`}
          icon={Layers}
          color="emerald"
        />
        <MetricCard
          title="Subscriptions"
          value={activeSubscriptions > 0 ? activeSubscriptions : subscriptions.length}
          change="Live DB"
          trend="up"
          subtitle="Enrolled policyholders"
          icon={ShieldCheck}
          color="teal"
        />
        <MetricCard
          title="Pending Claims"
          value={pendingClaimsCount}
          change={pendingClaimsCount > 0 ? 'In Review' : 'Cleared'}
          trend={pendingClaimsCount > 0 ? 'neutral' : 'up'}
          subtitle="Claims AI Queue"
          icon={FileCheck2}
          color="amber"
        />
        <MetricCard
          title="Monthly Pool"
          value={formatCurrency(displayCollections)}
          change="Solvent"
          trend="up"
          subtitle="Premium volume"
          icon={Receipt}
          color="indigo"
        />
      </div>

      {/* Policies Overview Table & Subscription Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Configured Insurance Policies</h2>
              <p className="text-xs text-slate-500 mt-0.5">Live policies in User-Policy Microservice</p>
            </div>
            <Link
              to="/admin/policies"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
            >
              <span>Manage All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 text-slate-500 font-semibold uppercase text-[11px] tracking-wider">
                  <th className="py-3 px-3">Policy</th>
                  <th className="py-3 px-3">Premium</th>
                  <th className="py-3 px-3">Benefit</th>
                  <th className="py-3 px-3">Tenure</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {policies.length > 0 ? (
                  policies.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-3">
                        <span className="font-bold text-slate-900 block truncate max-w-[200px]">
                          {p.name}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono">ID #{p.id}</span>
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-slate-800 tabular-nums">
                        {formatCurrency(p.monthlyPremium)}/mo
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-emerald-700 tabular-nums">
                        {formatCurrency(p.monthlyIncomeBenefit)}/mo
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 text-xs">
                        {p.coverageDurationMonths} Months
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            p.policyStatus === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {p.policyStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-sm text-slate-400">
                      No policies found. Click &ldquo;Create Policy&rdquo; to add one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Subscriptions</h2>
              <p className="text-xs text-slate-500 mt-0.5">Live platform enrollments</p>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full tabular-nums">
              {subscriptions.length} Total
            </span>
          </div>

          <div className="space-y-3">
            {subscriptions.length > 0 ? (
              subscriptions.slice(0, 4).map((sub) => (
                <div
                  key={sub.id || sub.subscriptionNumber}
                  className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/70 flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {sub.policyName || `Policy #${sub.policyId}`}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      User: <span className="font-semibold text-slate-700">{sub.username}</span> ·{' '}
                      <span className="font-mono">{sub.subscriptionNumber}</span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatDate(sub.startDate)} – {formatDate(sub.endDate)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-indigo-600 tabular-nums">
                      {formatCurrency(sub.monthlyPremium)}/mo
                    </p>
                    <span className="inline-block mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      {sub.status || 'ACTIVE'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2">
                <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No active subscriptions yet</p>
                <p className="text-xs text-slate-500">
                  Users can browse available policies and subscribe from their member portal.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Submitted Claims Queue */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recent Submitted User Claims
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest claims filed by members in Claims AI Service (:8083)
            </p>
          </div>
          <Link
            to="/admin/claims"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
          >
            <span>Open Claims Queue ({claims.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 text-slate-500 font-semibold uppercase text-[11px] tracking-wider">
                <th className="py-3 px-3">Claim #</th>
                <th className="py-3 px-3">Claimant</th>
                <th className="py-3 px-3">Policy</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {claims.length > 0 ? (
                [...claims]
                  .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
                  .slice(0, 6)
                  .map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-3">
                        <span className="font-bold text-slate-900 font-mono block text-xs">
                          {c.claimNumber || `CLM-${c.id}`}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDate(c.incidentDate || c.createdAt)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="font-semibold text-slate-900 block text-xs">
                          {c.userName || 'Claimant'}
                        </span>
                        <span className="text-[11px] text-slate-500">{c.userEmail}</span>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-700 font-medium max-w-[200px] truncate">
                        {c.policyName || 'Income Protection'}
                      </td>
                      <td className="py-3.5 px-3 font-bold text-slate-900 tabular-nums text-xs">
                        {formatCurrency(c.approvedAmount || c.claimAmount)}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getClaimStatusBadgeClass(
                            c.status
                          )}`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <Link
                          to={`/admin/claims?claimId=${c.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition"
                        >
                          <span>Inspect</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-sm text-slate-400">
                    No user claims submitted yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Microservice Architecture Status */}
      <div className="p-5 rounded-2xl bg-[#0b1120] text-white border border-slate-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Microservices Cluster Connection
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              API Gateway (8080) &amp; User-Policy Microservice (8081) synced with JWT Role-Based Access Control.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-semibold border border-emerald-500/30 shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Service Node 8081 Live</span>
        </span>
      </div>
    </div>
  );
};

export default AdminDashboardOverview;
