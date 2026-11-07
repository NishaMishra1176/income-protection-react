import React, { useState, useEffect } from 'react';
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
  Sparkles,
  Download,
  RefreshCw,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  Send,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import claimsApi from '../../api/claimsApi';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const AdminManageClaimsPage = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Detail Modal States
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // AI & Action States
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);
  const [actionRemarks, setActionRemarks] = useState('');
  const [activeActionType, setActiveActionType] = useState(null); // 'approve', 'reject', 'request-docs'

  const { showToast } = useNotification();

  const fetchClaims = async () => {
    setLoading(true);
    try {
      const res = await claimsApi.getAllClaims(statusFilter, searchQuery);
      setClaims(res.data || []);
    } catch (err) {
      console.error('Failed to load claims', err);
      showToast('Could not load claims from Claims AI microservice.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchClaims();
  };

  const handleOpenDetails = async (claimSummary) => {
    setIsDetailModalOpen(true);
    setLoadingDetails(true);
    setSelectedClaim(claimSummary);
    setActionRemarks('');
    setActiveActionType(null);

    try {
      const res = await claimsApi.getClaimById(claimSummary.id);
      setSelectedClaim(res.data || claimSummary);
    } catch (err) {
      console.warn('Could not fetch full claim details', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  // Run AI Document Verification
  const handleRunAiVerification = async () => {
    if (!selectedClaim) return;
    setIsAiProcessing(true);
    try {
      await claimsApi.runAiVerification(selectedClaim.id);
      showToast('AI Document Verification completed successfully!', 'success');
      // Refresh claim details
      const refreshed = await claimsApi.getClaimById(selectedClaim.id);
      setSelectedClaim(refreshed.data || refreshed);
      fetchClaims();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'AI verification failed.';
      showToast(msg, 'error');
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Run AI Risk Assessment
  const handleRunAiAssessment = async () => {
    if (!selectedClaim) return;
    setIsAiProcessing(true);
    try {
      await claimsApi.runAiAssessment(selectedClaim.id);
      showToast('AI Claim Risk Assessment executed successfully!', 'success');
      const refreshed = await claimsApi.getClaimById(selectedClaim.id);
      setSelectedClaim(refreshed.data || refreshed);
      fetchClaims();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'AI assessment failed.';
      showToast(msg, 'error');
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Approve Claim
  const handleApprove = async () => {
    if (!selectedClaim) return;
    setIsActionSubmitting(true);
    try {
      const remarks = actionRemarks.trim() || 'Claim verified and approved for benefit disbursement.';
      await claimsApi.approveClaim(selectedClaim.id, remarks, selectedClaim.claimAmount);
      showToast(`Claim #${selectedClaim.claimNumber || selectedClaim.id} approved successfully!`, 'success');
      const refreshed = await claimsApi.getClaimById(selectedClaim.id);
      setSelectedClaim(refreshed.data || refreshed);
      fetchClaims();
      setActiveActionType(null);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Approval failed.';
      showToast(msg, 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  // Reject Claim
  const handleReject = async () => {
    if (!selectedClaim) return;
    if (!actionRemarks.trim()) {
      showToast('Please provide a reason for rejecting this claim.', 'error');
      return;
    }
    setIsActionSubmitting(true);
    try {
      await claimsApi.rejectClaim(selectedClaim.id, actionRemarks);
      showToast(`Claim #${selectedClaim.claimNumber || selectedClaim.id} rejected.`, 'info');
      const refreshed = await claimsApi.getClaimById(selectedClaim.id);
      setSelectedClaim(refreshed.data || refreshed);
      fetchClaims();
      setActiveActionType(null);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Rejection failed.';
      showToast(msg, 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  // Request Additional Documents
  const handleRequestDocs = async () => {
    if (!selectedClaim) return;
    if (!actionRemarks.trim()) {
      showToast('Please specify which additional documents are required.', 'error');
      return;
    }
    setIsActionSubmitting(true);
    try {
      await claimsApi.requestAdditionalDocuments(selectedClaim.id, actionRemarks);
      showToast('Notice sent to claimant requesting additional documentation.', 'info');
      const refreshed = await claimsApi.getClaimById(selectedClaim.id);
      setSelectedClaim(refreshed.data || refreshed);
      fetchClaims();
      setActiveActionType(null);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Request failed.';
      showToast(msg, 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  // Download Document
  const handleDownloadDoc = async (doc) => {
    try {
      showToast(`Downloading ${doc.fileName}...`, 'info');
      await claimsApi.downloadDocument(selectedClaim.id, doc.id, doc.fileName);
    } catch (err) {
      showToast('Could not download document file.', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'APPROVED' || s === 'PAID') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (s === 'REJECTED') {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
    if (s === 'AI_ASSESSED') {
      return 'bg-purple-50 text-purple-700 border-purple-200';
    }
    if (s === 'DOCUMENTS_REQUIRED') {
      return 'bg-orange-50 text-orange-700 border-orange-200';
    }
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const getRiskBadge = (riskLevel) => {
    const r = (riskLevel || '').toUpperCase();
    if (r === 'LOW') return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (r === 'MEDIUM') return 'bg-amber-100 text-amber-800 border-amber-300';
    if (r === 'HIGH') return 'bg-rose-100 text-rose-800 border-rose-300';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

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
            Adjudicate claims, execute AI OCR & risk assessments, review evidence files, and authorize payouts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchClaims}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh claims"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <span>Claims AI Service (:8083 via Gateway :8080)</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80">
        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by claim #, name, or policy..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs text-slate-400 font-medium whitespace-nowrap mr-1">Status:</span>
          {['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'AI_ASSESSED', 'APPROVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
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
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner label="Fetching claims from Claims AI microservice..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Claim # & Date</th>
                  <th className="py-3 px-4">Claimant</th>
                  <th className="py-3 px-4">Covered Policy</th>
                  <th className="py-3 px-4">Claim Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">AI Risk Level</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {claims.length > 0 ? (
                  claims.map((claim) => (
                    <tr key={claim.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block font-mono">
                          {claim.claimNumber || `CLM-${claim.id}`}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {formatDate(claim.incidentDate || claim.createdAt)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-900 block">
                          {claim.userName || 'Claimant Member'}
                        </span>
                        <span className="text-[10px] text-slate-500">{claim.userEmail}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-800 block">
                          {claim.policyName || 'Standard Policy'}
                        </span>
                        <span className="text-[10px] text-slate-400 line-clamp-1 max-w-xs">
                          {claim.reason}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {formatCurrency(claim.claimAmount)}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                            claim.status
                          )}`}
                        >
                          {claim.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {claim.assessment?.riskLevel ? (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${getRiskBadge(
                              claim.assessment.riskLevel
                            )}`}
                          >
                            <Cpu className="w-3 h-3" />
                            <span>
                              {claim.assessment.riskLevel} ({Math.round(claim.assessment.riskScore || 0)}/100)
                            </span>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Not Evaluated</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenDetails(claim)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-[11px] transition shadow-2xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400">
                      No claims found matching current criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAILED CLAIM & AI ADJUDICATION MODAL */}
      {isDetailModalOpen && selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-slate-900 font-mono">
                    {selectedClaim.claimNumber || `Claim #${selectedClaim.id}`}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                      selectedClaim.status
                    )}`}
                  >
                    {selectedClaim.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Claimant: <strong className="text-slate-800">{selectedClaim.userName}</strong> (
                  {selectedClaim.userEmail}) • Incident Date: {formatDate(selectedClaim.incidentDate)}
                </p>
              </div>

              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetails ? (
              <div className="py-12 flex justify-center">
                <LoadingSpinner label="Retrieving claim evidence & AI reports..." />
              </div>
            ) : (
              <div className="space-y-6">
                {/* Claim Primary Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Policy Plan</span>
                    <span className="font-bold text-slate-900 block mt-0.5">{selectedClaim.policyName}</span>
                    <span className="text-[10px] text-indigo-600 font-mono">Policy Ref #{selectedClaim.userPolicyId || 1}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Claimed Benefit</span>
                    <span className="font-black text-emerald-600 text-sm block mt-0.5">
                      {formatCurrency(selectedClaim.claimAmount)}
                    </span>
                    <span className="text-[10px] text-slate-400">Monthly Guaranteed Cap</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Job Loss Reason</span>
                    <span className="font-semibold text-slate-800 block mt-0.5">{selectedClaim.reason}</span>
                  </div>
                </div>

                {/* AI ADJUDICATION & OCR ASSESSMENT SECTION */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-950 text-white space-y-4 shadow-lg border border-indigo-900/50">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                        <Cpu className="w-4 h-4 text-indigo-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold tracking-tight">AI Adjudication & Risk Engine</h3>
                        <p className="text-[11px] text-indigo-200">
                          Automated OCR, inconsistency detection & parametric eligibility check
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleRunAiVerification}
                        disabled={isAiProcessing}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-[11px] border border-white/15 transition disabled:opacity-50 flex items-center gap-1.5"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{isAiProcessing ? 'Running...' : 'Run Document OCR'}</span>
                      </button>

                      <button
                        onClick={handleRunAiAssessment}
                        disabled={isAiProcessing}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] transition disabled:opacity-50 flex items-center gap-1.5 shadow-xs"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                        <span>{isAiProcessing ? 'Assessing...' : 'Execute AI Risk Assessment'}</span>
                      </button>
                    </div>
                  </div>

                  {selectedClaim.assessment ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Risk Level</span>
                          <span className="text-sm font-extrabold text-emerald-400">
                            {selectedClaim.assessment.riskLevel}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Risk Score</span>
                          <span className="text-sm font-extrabold text-white">
                            {selectedClaim.assessment.riskScore}/100
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Confidence</span>
                          <span className="text-sm font-extrabold text-indigo-300">
                            {Math.round((selectedClaim.assessment.confidenceScore || 0.95) * 100)}%
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Recommendation</span>
                          <span className="text-xs font-extrabold text-emerald-400">
                            {selectedClaim.assessment.recommendation || 'RECOMMEND_APPROVAL'}
                          </span>
                        </div>
                      </div>

                      {selectedClaim.assessment.explanation && (
                        <div className="p-3 rounded-xl bg-black/20 border border-white/5 text-[11px] text-slate-300 leading-relaxed font-mono whitespace-pre-line">
                          {selectedClaim.assessment.explanation}
                        </div>
                      )}

                      {selectedClaim.assessment.documentVerificationSummary && (
                        <p className="text-[11px] text-indigo-200 flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{selectedClaim.assessment.documentVerificationSummary}</span>
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-white/5 text-center text-xs text-indigo-200">
                      No AI assessment record stored yet. Click "Execute AI Risk Assessment" to run the rules engine.
                    </div>
                  )}
                </div>

                {/* Supporting Documents Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Supporting Documents ({selectedClaim.documents?.length || 0})
                    </h3>
                    <span className="text-[11px] text-slate-400">OCR Text Pre-Extracted</span>
                  </div>

                  <div className="space-y-2">
                    {selectedClaim.documents && selectedClaim.documents.length > 0 ? (
                      selectedClaim.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="p-2 rounded-xl bg-slate-100 text-slate-600">
                              <FileText className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{doc.fileName}</p>
                              <p className="text-[11px] text-slate-400">
                                Type: <strong className="text-slate-600">{doc.documentType}</strong> • Status:{' '}
                                <span className="font-semibold text-emerald-600">{doc.verificationStatus}</span>
                              </p>
                              {doc.verificationNotes && (
                                <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1 italic">
                                  Notes: {doc.verificationNotes}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => handleDownloadDoc(doc)}
                            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition shrink-0"
                            title="Download document file"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 rounded-2xl bg-slate-50 text-center text-xs text-slate-400">
                        No supporting document attachments filed for this claim.
                      </div>
                    )}
                  </div>
                </div>

                {/* Status History Timeline */}
                {selectedClaim.statusHistories && selectedClaim.statusHistories.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Adjudication Audit Trail
                    </h3>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {selectedClaim.statusHistories.map((hist) => (
                        <div
                          key={hist.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-[11px] flex items-start justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-slate-800">
                              {hist.newStatus}
                            </span>
                            {hist.remarks && <p className="text-slate-600 mt-0.5">{hist.remarks}</p>}
                          </div>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">
                            {formatDate(hist.timestamp)} by {hist.changedBy || 'System'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Action Buttons & Remarks Panel */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                    Adjudication Decisions
                  </span>

                  {/* Remarks Input */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Decision Remarks & Communication to Claimant
                    </label>
                    <input
                      type="text"
                      value={actionRemarks}
                      onChange={(e) => setActionRemarks(e.target.value)}
                      placeholder="Optional notes for approval, or required justification for rejection..."
                      className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={handleApprove}
                      disabled={isActionSubmitting || selectedClaim.status === 'APPROVED'}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>{isActionSubmitting ? 'Processing...' : 'Approve Claim'}</span>
                    </button>

                    <button
                      onClick={handleReject}
                      disabled={isActionSubmitting || selectedClaim.status === 'REJECTED'}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>{isActionSubmitting ? 'Processing...' : 'Reject Claim'}</span>
                    </button>

                    <button
                      onClick={handleRequestDocs}
                      disabled={isActionSubmitting}
                      className="py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Request Documents</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManageClaimsPage;
