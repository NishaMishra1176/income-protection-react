import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  TrendingUp,
  CreditCard,
  FileText,
  AlertCircle,
  Clock,
  ArrowRight,
  PlusCircle,
  FilePlus,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import policyApi from '../../api/policyApi';
import claimsApi from '../../api/claimsApi';
import billingApi from '../../api/billingApi';
import MetricCard from '../../components/common/MetricCard';
import StatusBadge from '../../components/common/StatusBadge';
import { CoverageProjectionChart, PremiumDistributionDonut } from '../../components/common/ChartComponent';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatINR, formatDate } from '../../utils/formatters';

export const DashboardOverview = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [policy, setPolicy] = useState(null);
  const [recentClaims, setRecentClaims] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [isMockData, setIsMockData] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [policyRes, claimsRes, billingRes] = await Promise.all([
          policyApi.getUserPolicies(user?.id),
          claimsApi.getClaimHistory(user?.id),
          billingApi.getPayments(),
        ]);

        if (policyRes.data && policyRes.data.length > 0) {
          setPolicy(policyRes.data[0]);
        }
        setRecentClaims((claimsRes.data || []).slice(0, 3));
        setRecentPayments((billingRes.data || []).slice(0, 3));
        setIsMockData(policyRes.isMock || claimsRes.isMock || billingRes.isMock);
      } catch (err) {
        console.error('Error loading dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return <LoadingSpinner label="Loading policy metrics and safety net status..." />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-900/60 border border-indigo-700/60 text-indigo-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Active Financial Safety Net</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans">
            Welcome back, {user?.firstName || user?.username || 'Member'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
            Your income protection plan is active. In the event of involuntary corporate restructuring or job loss, your monthly benefit ensures continuity for your family and financial obligations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard/submit-claim"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-sm transition"
          >
            <FilePlus className="w-4 h-4" />
            <span>File a Claim</span>
          </Link>
          <Link
            to="/dashboard/policies"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition"
          >
            <FileText className="w-4 h-4" />
            <span>View Certificate</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Policy Status"
          value={policy ? policy.status : 'No Policy'}
          subtext={policy ? `Certificate #${policy.id}` : 'Enroll in a plan'}
          icon={ShieldCheck}
          accentColor="emerald"
          badge="30-day wait cleared"
        />
        <MetricCard
          title="Monthly Guaranteed Payout"
          value={policy ? formatINR(policy.monthlyBenefit) : '₹0'}
          subtext="Direct bank transfer if laid off"
          icon={TrendingUp}
          accentColor="indigo"
          badge="65% Salary"
        />
        <MetricCard
          title="Monthly Premium"
          value={policy ? `${formatINR(policy.monthlyPremium)}/mo` : '₹0'}
          subtext={`Next due: ${formatDate(policy?.nextBillingDate || '2026-11-01')}`}
          icon={CreditCard}
          accentColor="teal"
        />
        <MetricCard
          title="Total Protection Pool"
          value={policy ? formatINR(policy.totalCoverage) : '₹0'}
          subtext={`Up to ${policy?.durationMonths || 3} months duration`}
          icon={Clock}
          accentColor="navy"
        />
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <CoverageProjectionChart
            monthlySalary={75000}
            monthlyBenefit={policy?.monthlyBenefit || 50000}
            durationMonths={policy?.durationMonths || 3}
          />
        </div>
        <div className="lg:col-span-4">
          <PremiumDistributionDonut />
        </div>
      </div>

      {/* Recent Claims & Payments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Claims */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Claims</h2>
              <p className="text-xs text-slate-500">Track real-time adjudication status</p>
            </div>
            <Link
              to="/dashboard/claims"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentClaims.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No claims submitted. Your safety net is currently in reserve.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentClaims.map((claim) => (
                <div key={claim.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{claim.id}</span>
                      <StatusBadge status={claim.status} size="sm" />
                    </div>
                    <p className="text-xs text-slate-600 truncate max-w-xs">{claim.claimType}</p>
                    <p className="text-[10px] text-slate-400">Submitted {formatDate(claim.submissionDate)}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-xs text-slate-900">{formatINR(claim.claimedAmount)}</span>
                    <span className="text-[10px] text-slate-500 block">Requested</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100">
            <Link
              to="/dashboard/submit-claim"
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            >
              <PlusCircle className="w-3.5 h-3.5 text-indigo-600" />
              <span>Submit a New Claim</span>
            </Link>
          </div>
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Premium Invoices</h2>
              <p className="text-xs text-slate-500">AutoPay micro-insurance transaction ledger</p>
            </div>
            <Link
              to="/dashboard/payments"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View ledger</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentPayments.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No transactions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentPayments.map((pmt) => (
                <div key={pmt.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-900">{pmt.invoiceNumber}</span>
                      <StatusBadge status={pmt.status} size="sm" />
                    </div>
                    <p className="text-xs text-slate-600">{pmt.method}</p>
                    <p className="text-[10px] text-slate-400">{formatDate(pmt.date)}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-xs text-emerald-700">{formatINR(pmt.amount)}</span>
                    <span className="text-[10px] text-slate-400 block font-mono">{pmt.id}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Next debit: 01 Nov 2026
            </span>
            <span className="font-semibold text-slate-700">AutoPay Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
