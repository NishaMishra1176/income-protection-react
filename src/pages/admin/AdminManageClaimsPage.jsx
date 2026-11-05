import React, { useState } from 'react';
import {
  FileCheck2,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  X,
  FileText,
  DollarSign,
  Building,
  User,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import { MOCK_CLAIMS } from '../../data/mockData';

export const AdminManageClaimsPage = () => {
  const [claims, setClaims] = useState(MOCK_CLAIMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { showToast } = useNotification();

  const handleUpdateStatus = (claimId, newStatus) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === claimId ? { ...c, status: newStatus } : c))
    );
    if (selectedClaim && selectedClaim.id === claimId) {
      setSelectedClaim((prev) => ({ ...prev, status: newStatus }));
    }
    showToast(`Claim ${claimId} marked as ${newStatus}.`, 'success');
  };

  const filteredClaims = claims.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      c.id.toLowerCase().includes(q) ||
      c.planName.toLowerCase().includes(q) ||
      c.claimType.toLowerCase().includes(q);

    const matchesStatus =
      statusFilter === 'ALL' ||
      c.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <FileCheck2 className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Manage Income Protection Claims
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Adjudicate involuntary job loss claims, verify employer severance documentation, and authorize benefit payouts.
          </p>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold self-start sm:self-auto">
          <span>Claims & AI Service Gateway</span>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by claim ID, plan, or termination reason..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400 font-medium">Status:</span>
          {['ALL', 'Submitted', 'Under Review', 'Approved', 'Rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4">Claim ID & Date</th>
                <th className="py-3 px-4">Covered Policy</th>
                <th className="py-3 px-4">Reason for Termination</th>
                <th className="py-3 px-4">Claimed Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Adjudication</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClaims.length > 0 ? (
                filteredClaims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-900 block font-mono">
                        {claim.id}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Filed: {formatDate(claim.submissionDate)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">
                        {claim.planName}
                      </span>
                      <span className="text-[10px] text-indigo-600 font-mono">
                        Policy Ref: {claim.policyId}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs">
                      <span className="font-medium text-slate-800 block">{claim.claimType}</span>
                      <span className="text-[11px] text-slate-400 line-clamp-1">
                        {claim.reasonDescription}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {formatCurrency(claim.claimedAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          claim.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : claim.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {claim.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedClaim(claim);
                            setIsDetailModalOpen(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="Inspect claim documents & timeline"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {claim.status !== 'Approved' && (
                          <button
                            onClick={() => handleUpdateStatus(claim.id, 'Approved')}
                            className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-semibold text-[11px] transition"
                          >
                            Approve
                          </button>
                        )}
                        {claim.status !== 'Rejected' && (
                          <button
                            onClick={() => handleUpdateStatus(claim.id, 'Rejected')}
                            className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold text-[11px] transition"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    No claims match current filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CLAIM DETAILS MODAL */}
      {isDetailModalOpen && selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Claim File #{selectedClaim.id}
                </h2>
                <p className="text-[11px] text-slate-400">
                  Filed on {formatDate(selectedClaim.submissionDate)}
                </p>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Plan:</span>
                <span className="font-bold text-slate-900">{selectedClaim.planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Termination Reason:</span>
                <span className="font-bold text-slate-900">{selectedClaim.claimType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Job Loss Effective Date:</span>
                <span className="font-bold text-slate-900">{formatDate(selectedClaim.jobLossDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Claimed Monthly Benefit:</span>
                <span className="font-bold text-emerald-600">{formatCurrency(selectedClaim.claimedAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold text-indigo-600">{selectedClaim.status}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="font-bold text-slate-700">Member Statement:</span>
              <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 leading-relaxed text-[11px]">
                {selectedClaim.reasonDescription}
              </p>
            </div>

            {/* Verification Documents */}
            <div className="space-y-2 text-xs">
              <span className="font-bold text-slate-700">Attached Documentation:</span>
              {selectedClaim.documents?.map((doc, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <div>
                      <p className="font-semibold text-slate-800">{doc.name}</p>
                      <p className="text-[10px] text-slate-400">{doc.size}</p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700">
                    Uploaded
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedClaim.id, 'Approved')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-500 transition"
                >
                  Approve Claim
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedClaim.id, 'Rejected')}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-semibold text-xs hover:bg-rose-500 transition"
                >
                  Reject Claim
                </button>
              </div>
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManageClaimsPage;
