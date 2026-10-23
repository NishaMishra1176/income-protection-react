import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, Download, Calendar, ArrowRight, UserCheck, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import policyApi from '../../api/policyApi';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatINR, formatDate } from '../../utils/formatters';

export const MyPoliciesPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {
    const fetchPolicies = async () => {
      setLoading(true);
      const res = await policyApi.getUserPolicies(user?.id);
      setPolicies(res.data || []);
      setLoading(false);
    };
    fetchPolicies();
  }, [user]);

  const handleDownloadCertificate = () => {
    showToast('Simulated Policy Certificate PDF downloaded successfully.', 'success');
  };

  if (loading) {
    return <LoadingSpinner label="Fetching your policy certificates..." />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Active Coverage</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">My Policies & Certificates</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review active micro-insurance certificates, nominee designations, and coverage schedules.
          </p>
        </div>
        <Link
          to="/dashboard/plans"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          <span>Explore Additional Plans</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {policies.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No Active Policies Found"
          description="You have not enrolled in an income protection plan yet. Use our calculator to choose an affordable plan."
          actionLabel="Browse Available Plans"
          onAction={() => window.location.assign('/dashboard/plans')}
        />
      ) : (
        <div className="space-y-6">
          {policies.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">{p.planName}</h2>
                      <StatusBadge status={p.status} size="sm" />
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">Policy Number: {p.id}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSelectedCertificate(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                    <span>View Certificate</span>
                  </button>
                  <button
                    onClick={handleDownloadCertificate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-semibold text-slate-800 transition"
                    title="Download certificate PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>

              {/* Policy Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Monthly Benefit</span>
                  <strong className="text-slate-900 text-base">{formatINR(p.monthlyBenefit)}</strong>
                  <span className="text-[10px] text-slate-500 block">Up to {p.durationMonths} months</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Monthly Premium</span>
                  <strong className="text-slate-900 text-base">{formatINR(p.monthlyPremium)}</strong>
                  <span className="text-[10px] text-slate-500 block">AutoPay active</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Coverage Pool</span>
                  <strong className="text-emerald-700 text-base">{formatINR(p.totalCoverage)}</strong>
                  <span className="text-[10px] text-slate-500 block">Max protection cap</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Next Premium Due</span>
                  <strong className="text-slate-900 text-base">{formatDate(p.nextBillingDate)}</strong>
                  <span className="text-[10px] text-indigo-600 block">Renewed monthly</span>
                </div>
              </div>

              {/* Policy Details & Nominee */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">
                    Underwriting Conditions
                  </span>
                  <p className="text-slate-700">
                    <strong>Covered Event:</strong> {p.coveredEvent}
                  </p>
                  <p className="text-slate-500 text-[11px]">
                    Waiting period ended on {formatDate(p.waitingPeriodEnd)}. Eligible for immediate digital claim processing.
                  </p>
                </div>

                <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block">
                    Nominee Designation
                  </span>
                  <p className="text-slate-700">
                    <strong>{p.nominee?.name}</strong> ({p.nominee?.relation})
                  </p>
                  <p className="text-slate-500 text-[11px]">
                    Contact: {p.nominee?.phone}
                  </p>
                </div>
              </div>

              {/* Action row */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  Facing company restructuring or unexpected downsizing?
                </span>
                <Link
                  to="/dashboard/submit-claim"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition"
                >
                  <span>Submit Claim for this Policy</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Modal */}
      {selectedCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-scale-in">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Certificate of Income Protection</h3>
                  <p className="text-[10px] text-slate-500 font-mono">ID: {selectedCertificate.id}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedCertificate(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="my-5 space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Policyholder Name:</span>
                  <strong className="text-slate-900">{user?.firstName || 'Nisha'} {user?.lastName || 'Mishra'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Protection Tier:</span>
                  <strong className="text-slate-900">{selectedCertificate.planName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Monthly Guaranteed Benefit:</span>
                  <strong className="text-indigo-600 font-bold">{formatINR(selectedCertificate.monthlyBenefit)} / month</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Benefit Duration:</span>
                  <strong className="text-slate-900">Up to {selectedCertificate.durationMonths} Months</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Coverage Term:</span>
                  <span className="text-slate-700">{formatDate(selectedCertificate.startDate)} to {formatDate(selectedCertificate.renewalDate)}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-600">
                <p className="font-bold text-slate-800">Coverage Terms & Clauses:</p>
                <p>• Payout is triggered upon involuntary termination of corporate employment.</p>
                <p>• Voluntary resignation, mutual separation, or disciplinary termination are excluded.</p>
                <p>• Requires presentation of official company relieving/severance notice and last 3 months payslips.</p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedCertificate(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={handleDownloadCertificate}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Official Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPoliciesPage;
