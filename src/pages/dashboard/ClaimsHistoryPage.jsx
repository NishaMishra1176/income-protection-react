import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
  PlusCircle,
  X,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import claimsApi from '../../api/claimsApi';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatINR, formatDate } from '../../utils/formatters';

export const ClaimsHistoryPage = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedClaim, setSelectedClaim] = useState(null);

  useEffect(() => {
    const fetchClaims = async () => {
      setLoading(true);
      const res = await claimsApi.getClaimHistory(user?.id);
      setClaims(res.data || []);
      setLoading(false);
    };
    fetchClaims();
  }, [user]);

  const filteredClaims = claims.filter((c) => {
    if (activeFilter === 'All') return true;
    return c.status.toLowerCase().includes(activeFilter.toLowerCase());
  });

  if (loading) {
    return <LoadingSpinner label="Fetching claim records and adjudication status..." />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Title & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Claim Center</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Claim History & Tracking</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track multi-stage AI verification, underwriter decisions, and benefit disbursements.
          </p>
        </div>
        <Link
          to="/dashboard/submit-claim"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs transition"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>New Claim</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {['All', 'Under Review', 'Approved', 'Submitted'].map((filter) => {
          const count =
            filter === 'All'
              ? claims.length
              : claims.filter((c) => c.status.toLowerCase().includes(filter.toLowerCase())).length;

          return (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3.5 py-1.5 rounded-xl font-semibold transition whitespace-nowrap ${
                activeFilter === filter
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {filter} ({count})
            </button>
          );
        })}
      </div>

      {/* Claims List */}
      {filteredClaims.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No Claims Found"
          description={`There are currently no claims matching the filter "${activeFilter}".`}
          actionLabel="File a New Claim"
          onAction={() => window.location.assign('/dashboard/submit-claim')}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-5 font-bold">Claim ID</th>
                  <th className="py-3.5 px-5 font-bold">Reason & Separation</th>
                  <th className="py-3.5 px-5 font-bold">Submitted Date</th>
                  <th className="py-3.5 px-5 font-bold">Requested Amount</th>
                  <th className="py-3.5 px-5 font-bold">Status</th>
                  <th className="py-3.5 px-5 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredClaims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-5">
                      <span className="font-bold text-slate-900 font-mono block">{claim.id}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{claim.policyId}</span>
                    </td>
                    <td className="py-4 px-5 max-w-xs">
                      <span className="font-semibold text-slate-900 block truncate">{claim.claimType}</span>
                      <span className="text-[10px] text-slate-500 truncate block">{claim.planName}</span>
                    </td>
                    <td className="py-4 px-5 text-slate-600">
                      {formatDate(claim.submissionDate)}
                    </td>
                    <td className="py-4 px-5">
                      <strong className="text-slate-900 text-sm">{formatINR(claim.claimedAmount)}</strong>
                      {claim.approvedAmount && (
                        <span className="text-[10px] text-emerald-600 block">
                          Approved: {formatINR(claim.approvedAmount)}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <StatusBadge status={claim.status} size="sm" />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => setSelectedClaim(claim)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-200 hover:bg-slate-100 rounded-lg font-semibold text-[11px] text-slate-700 transition"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Claim Detail Modal & Adjudication Timeline */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto animate-scale-in space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">Claim Details: {selectedClaim.id}</h3>
                  <StatusBadge status={selectedClaim.status} size="sm" />
                </div>
                <p className="text-xs text-slate-500 font-mono mt-0.5">Policy ID: {selectedClaim.policyId}</p>
              </div>
              <button
                onClick={() => setSelectedClaim(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Claim Summary Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Claim Type</span>
                <strong className="text-slate-800">{selectedClaim.claimType}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Job Loss Date</span>
                <strong className="text-slate-800">{formatDate(selectedClaim.jobLossDate)}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Monthly Amount</span>
                <strong className="text-indigo-600 text-sm">{formatINR(selectedClaim.claimedAmount)}</strong>
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-1 text-xs">
              <span className="font-bold text-slate-800">Circumstances of Separation:</span>
              <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {selectedClaim.reasonDescription || 'Involuntary separation under company restructuring.'}
              </p>
            </div>

            {/* Adjudication Timeline */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Adjudication & Verification Timeline
              </h4>

              <div className="space-y-3 relative pl-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {(selectedClaim.timeline || []).map((step, idx) => (
                  <div key={idx} className="relative">
                    <span
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        step.status === 'completed'
                          ? 'bg-emerald-600 text-white'
                          : step.status === 'in-progress'
                          ? 'bg-amber-500 text-white animate-pulse'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {step.status === 'completed' ? '✓' : idx + 1}
                    </span>
                    <div className="text-xs">
                      <div className="flex items-center justify-between">
                        <strong className="text-slate-900">{step.step}</strong>
                        <span className="text-[10px] text-slate-400">{step.date}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{step.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents */}
            {selectedClaim.documents && selectedClaim.documents.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-800">Attached Documents</span>
                <div className="space-y-1.5">
                  {selectedClaim.documents.map((d, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-600" />
                        <span className="font-medium text-slate-800">{d.name}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Parsed & Validated
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedClaim(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClaimsHistoryPage;
