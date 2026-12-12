import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileCheck2,
  Search,
  CheckCircle,
  XCircle,
  Eye,
  X,
  FileText,
  Sparkles,
  Download,
  RefreshCw,
  Cpu,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
  Banknote,
  Activity,
  Send,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';
import claimsApi, {
  CLAIM_STATUSES,
  getClaimStatusBadgeClass,
  getDocVerificationBadgeClass,
  getRiskBadgeClass,
  getRecommendationBadgeClass,
  getEligibilityColorClass,
} from '../../api/claimsApi';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const AdminManageClaimsPage = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMockMode, setIsMockMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Admin Integrations Diagnostics (:8083/api/v1/claims/admin/integrations)
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [diagnostics, setDiagnostics] = useState(null);
  const [loadingDiagnostics, setLoadingDiagnostics] = useState(false);

  // Detail Modal States
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [verificationReport, setVerificationReport] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // AI & Action States
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [isActionSubmitting, setIsActionSubmitting] = useState(false);
  const [actionRemarks, setActionRemarks] = useState('');
  const [approvedAmountInput, setApprovedAmountInput] = useState('');
  const [manualStatus, setManualStatus] = useState('UNDER_REVIEW');

  // Payout Settlement States
  const [payoutForm, setPayoutForm] = useState({
    payoutAmount: '',
    paymentMethod: 'BANK_TRANSFER',
    payoutReference: '',
    remarks: '',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useNotification();

  const enrichClaimsWithDetails = async (baseClaims) => {
    const candidates = baseClaims.slice(0, 20);
    const results = await Promise.allSettled(
      candidates.map((c) => claimsApi.getClaimById(c.id))
    );
    const detailMap = new Map();
    results.forEach((res) => {
      if (res.status === 'fulfilled') {
        const d = res.value?.data || res.value;
        if (d?.id) detailMap.set(d.id, d);
      }
    });
    if (detailMap.size > 0) {
      setClaims((prev) =>
        prev.map((item) => (detailMap.has(item.id) ? { ...item, ...detailMap.get(item.id) } : item))
      );
    }
  };

  const fetchClaims = async () => {
    setLoading(true);
    try {
      let res = await claimsApi.getAllClaims(statusFilter, searchQuery);
      if ((!res.data || res.data.length === 0) && !res.isMock) {
        try {
          const alt = await claimsApi.getAdminClaimsAll(statusFilter, searchQuery);
          if (Array.isArray(alt.data) && alt.data.length > 0) {
            res = alt;
          }
        } catch {
          // ignore alias fallback error
        }
      }
      const sorted = [...(res.data || [])].sort(
        (a, b) => Number(b.id || 0) - Number(a.id || 0)
      );
      setClaims(sorted);
      setIsMockMode(Boolean(res.isMock));

      if (!res.isMock && sorted.length > 0) {
        enrichClaimsWithDetails(sorted);
      }
    } catch (err) {
      console.error('Failed to load claims', err);
      showToast(
        err.response?.data?.message || 'Could not load claims from Claims AI microservice.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [statusFilter]);

  useEffect(() => {
    const targetClaimId = searchParams.get('claimId');
    if (targetClaimId && claims.length > 0 && !isDetailModalOpen) {
      const match = claims.find((c) => String(c.id) === String(targetClaimId));
      if (match) {
        handleOpenDetails(match);
        setSearchParams({}, { replace: true });
      }
    }
  }, [searchParams, claims]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchClaims();
  };

  const handleToggleDiagnostics = async () => {
    const next = !showDiagnostics;
    setShowDiagnostics(next);
    if (next && !diagnostics) {
      setLoadingDiagnostics(true);
      try {
        const res = await claimsApi.getAdminIntegrations();
        setDiagnostics(res);
      } catch (err) {
        showToast(
          err.response?.data?.message || 'Could not load Claims AI diagnostics.',
          'warning'
        );
      } finally {
        setLoadingDiagnostics(false);
      }
    }
  };

  const loadFullClaimDetails = async (claimId, fallbackClaim = null) => {
    const [fullRes, docsRes, reportRes, timelineRes] = await Promise.allSettled([
      claimsApi.getClaimById(claimId),
      claimsApi.getClaimDocuments(claimId),
      claimsApi.getAiVerificationReport(claimId),
      claimsApi.getClaimTimeline(claimId),
    ]);

    const full =
      fullRes.status === 'fulfilled' ? fullRes.value?.data || fullRes.value : fallbackClaim;
    const docs =
      docsRes.status === 'fulfilled' && Array.isArray(docsRes.value)
        ? docsRes.value
        : full?.documents || [];
    const report = reportRes.status === 'fulfilled' ? reportRes.value : null;
    const histories =
      timelineRes.status === 'fulfilled' && Array.isArray(timelineRes.value)
        ? timelineRes.value
        : full?.statusHistories || [];

    const hydrated = {
      ...full,
      documents: docs,
      statusHistories: histories,
    };

    setSelectedClaim(hydrated);
    setVerificationReport(report);
    setApprovedAmountInput(String(hydrated.approvedAmount || hydrated.claimAmount || ''));
    setManualStatus(hydrated.status || 'UNDER_REVIEW');
    setPayoutForm({
      payoutAmount: String(hydrated.approvedAmount || hydrated.claimAmount || ''),
      paymentMethod: 'BANK_TRANSFER',
      payoutReference: hydrated.payoutReference || '',
      remarks: '',
    });
  };

  const handleOpenDetails = async (claimSummary) => {
    setIsDetailModalOpen(true);
    setLoadingDetails(true);
    setSelectedClaim(claimSummary);
    setVerificationReport(null);
    setActionRemarks('');

    try {
      await loadFullClaimDetails(claimSummary.id, claimSummary);
    } catch (err) {
      console.warn('Could not fetch full claim details', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleRunAiVerification = async () => {
    if (!selectedClaim) return;
    setIsAiProcessing(true);
    try {
      const report = await claimsApi.runAiVerification(selectedClaim.id);
      setVerificationReport(report);
      showToast('AI Document Verification completed!', 'success');
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'AI verification failed.', 'error');
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleRunAiAssessment = async () => {
    if (!selectedClaim) return;
    setIsAiProcessing(true);
    try {
      await claimsApi.runAiAssessment(selectedClaim.id);
      showToast('AI Claim Risk Assessment executed!', 'success');
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'AI assessment failed.', 'error');
    } finally {
      setIsAiProcessing(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedClaim) return;
    setIsActionSubmitting(true);
    try {
      const remarks =
        actionRemarks.trim() || 'Claim verified and approved for benefit disbursement.';
      await claimsApi.approveClaim(
        selectedClaim.id,
        remarks,
        approvedAmountInput || selectedClaim.claimAmount
      );
      showToast(
        `Claim ${selectedClaim.claimNumber || `#${selectedClaim.id}`} approved!`,
        'success'
      );
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Approval failed.', 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!selectedClaim) return;
    if (!actionRemarks.trim()) {
      showToast('Please provide a reason for rejecting this claim.', 'error');
      return;
    }
    setIsActionSubmitting(true);
    try {
      await claimsApi.rejectClaim(selectedClaim.id, actionRemarks.trim());
      showToast(
        `Claim ${selectedClaim.claimNumber || `#${selectedClaim.id}`} rejected.`,
        'info'
      );
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Rejection failed.', 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleRequestDocs = async () => {
    if (!selectedClaim) return;
    if (!actionRemarks.trim()) {
      showToast('Please specify which additional documents are required.', 'error');
      return;
    }
    setIsActionSubmitting(true);
    try {
      await claimsApi.requestAdditionalDocuments(selectedClaim.id, actionRemarks.trim());
      showToast('Document request sent to claimant.', 'info');
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Request failed.', 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleManualStatusUpdate = async () => {
    if (!selectedClaim) return;
    setIsActionSubmitting(true);
    try {
      await claimsApi.updateClaimStatus(
        selectedClaim.id,
        manualStatus,
        actionRemarks.trim() || `Status updated to ${manualStatus} by Admin.`
      );
      showToast(`Claim status updated to ${manualStatus}.`, 'success');
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed.', 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleInitiatePayout = async () => {
    if (!selectedClaim) return;
    setIsActionSubmitting(true);
    try {
      await claimsApi.initiatePayout(selectedClaim.id, payoutForm);
      showToast('Claim payout initiated (PAYMENT_PENDING)!', 'success');
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Payout initiation failed.', 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleCompletePayout = async () => {
    if (!selectedClaim) return;
    setIsActionSubmitting(true);
    try {
      await claimsApi.completePayout(selectedClaim.id, payoutForm);
      showToast('Claim marked as PAID and claimant notified!', 'success');
      await loadFullClaimDetails(selectedClaim.id, selectedClaim);
      fetchClaims();
    } catch (err) {
      showToast(err.response?.data?.message || 'Mark-as-paid failed.', 'error');
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleDownloadDoc = async (doc) => {
    try {
      showToast(`Downloading ${doc.fileName}...`, 'info');
      await claimsApi.downloadDocument(selectedClaim.id, doc.id, doc.fileName);
    } catch (err) {
      showToast('Could not download document file.', 'error');
    }
  };

  const getStatusBadge = getClaimStatusBadgeClass;
  const getRiskBadge = (riskLevel) => getRiskBadgeClass(riskLevel, false);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <FileCheck2 className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Claims Adjudication &amp; AI Review
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Execute AI OCR &amp; risk assessments, verify evidence, approve/reject claims, and settle payouts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleToggleDiagnostics}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5 text-indigo-600" />
            <span>Integrations</span>
          </button>

          <a
            href="http://localhost:8083/swagger-ui.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-semibold transition"
          >
            <span>Swagger :8083</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold border ${
              isMockMode
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isMockMode ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
              }`}
            />
            <span>{isMockMode ? 'Offline Cache' : 'Live :8083'}</span>
          </span>

          <button
            onClick={fetchClaims}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            title="Refresh claims"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Optional Diagnostics Drawer */}
      {showDiagnostics && (
        <div className="bg-[#0b1120] text-white p-5 rounded-2xl border border-slate-800 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-2">
              <Cpu className="w-4 h-4" />
              <span>Claims AI Service Integration Diagnostics (/api/v1/claims/admin/integrations)</span>
            </span>
            <button
              onClick={() => setShowDiagnostics(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {loadingDiagnostics ? (
            <p className="text-xs text-slate-400">Probing dependent microservices...</p>
          ) : diagnostics ? (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block text-[11px]">AI Provider</span>
                <strong className="text-indigo-300">
                  {diagnostics.aiProvider || 'heuristic'}
                </strong>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  Key: {diagnostics.aiApiKeyConfigured ? 'Configured' : 'Heuristic Mode'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block text-[11px]">User-Policy Service</span>
                <strong
                  className={
                    diagnostics.userPolicyService?.reachable ? 'text-emerald-400' : 'text-amber-400'
                  }
                >
                  {diagnostics.userPolicyService?.reachable ? 'REACHABLE' : 'UNREACHABLE'}
                </strong>
                <span className="block text-[10px] text-slate-400 truncate mt-0.5">
                  {diagnostics.userPolicyService?.resolvedUri}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block text-[11px]">Notification Service</span>
                <strong
                  className={
                    diagnostics.notificationService?.reachable
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }
                >
                  {diagnostics.notificationService?.reachable ? 'REACHABLE' : 'UNREACHABLE'}
                </strong>
                <span className="block text-[10px] text-slate-400 truncate mt-0.5">
                  {diagnostics.notificationService?.resolvedUri}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <span className="text-slate-400 block text-[11px]">Payment Settlement</span>
                <strong className="text-sky-300">
                  {diagnostics.paymentService?.reachable
                    ? 'LIVE'
                    : diagnostics.paymentService?.mode || 'local-settlement'}
                </strong>
              </div>
            </div>
          ) : (
            <p className="text-xs text-amber-300">
              Admin authentication required to read /api/v1/claims/admin/integrations.
            </p>
          )}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80">
        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search claim #, name, or policy..."
              className="w-full h-10 pl-9 pr-4 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
          {['ALL', ...CLAIM_STATUSES].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#0b1120] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner label="Fetching claims from Claims AI microservice (:8083)..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px] tracking-wider">
                  <th className="py-3.5 px-4">Claim # &amp; Date</th>
                  <th className="py-3.5 px-4">Claimant</th>
                  <th className="py-3.5 px-4">Covered Policy</th>
                  <th className="py-3.5 px-4">Claim Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">AI Risk Level</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {claims.length > 0 ? (
                  claims.map((claim) => (
                    <tr key={claim.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900 block font-mono">
                          {claim.claimNumber || `CLM-${claim.id}`}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDate(claim.incidentDate || claim.createdAt)}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-900 block">
                          {claim.userName || 'Claimant Member'}
                        </span>
                        <span className="text-[11px] text-slate-500">{claim.userEmail}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-800 block">
                          {claim.policyName || 'Standard Policy'}
                        </span>
                        <span className="text-[11px] text-slate-400 line-clamp-1 max-w-xs">
                          {claim.reason}
                        </span>
                        {Array.isArray(claim.documents) && (
                          <span className="inline-block mt-0.5 text-[10px] font-semibold text-indigo-600">
                            {claim.documents.length} doc{claim.documents.length !== 1 ? 's' : ''} attached
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                        {formatCurrency(claim.approvedAmount || claim.claimAmount)}
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(
                            claim.status
                          )}`}
                        >
                          {claim.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {claim.assessment?.riskLevel ? (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getRiskBadge(
                              claim.assessment.riskLevel
                            )}`}
                          >
                            <Cpu className="w-3 h-3" />
                            <span>
                              {claim.assessment.riskLevel} ({Math.round(claim.assessment.riskScore || 0)}/100)
                            </span>
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Not Evaluated</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenDetails(claim)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-sm text-slate-400">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-lg font-extrabold text-slate-900 font-mono">
                    {selectedClaim.claimNumber || `Claim #${selectedClaim.id}`}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadge(
                      selectedClaim.status
                    )}`}
                  >
                    {selectedClaim.status}
                  </span>
                  {selectedClaim.payoutReference && (
                    <span className="text-[11px] font-mono bg-sky-50 text-sky-700 border border-sky-200 px-2 py-0.5 rounded-full">
                      UTR: {selectedClaim.payoutReference}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  Claimant: <strong className="text-slate-800">{selectedClaim.userName}</strong> (
                  {selectedClaim.userEmail}) · Incident: {formatDate(selectedClaim.incidentDate)}
                </p>
              </div>

              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingDetails ? (
              <div className="py-12 flex justify-center">
                <LoadingSpinner label="Retrieving live claim evidence, OCR report & AI score..." />
              </div>
            ) : (
              <div className="space-y-6">
                {/* Claim Primary Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">
                      Policy Plan
                    </span>
                    <span className="font-bold text-slate-900 block mt-0.5">
                      {selectedClaim.policyName}
                    </span>
                    <span className="text-[11px] text-indigo-600 font-mono">
                      Subscription #{selectedClaim.userPolicyId || '—'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">
                      Claimed / Approved Benefit
                    </span>
                    <span className="font-extrabold text-emerald-700 text-base block mt-0.5 tabular-nums">
                      {formatCurrency(selectedClaim.claimAmount)}
                    </span>
                    {selectedClaim.approvedAmount && (
                      <span className="text-[11px] text-indigo-700 font-semibold tabular-nums">
                        Approved: {formatCurrency(selectedClaim.approvedAmount)}
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">
                      Job Loss Reason
                    </span>
                    <span className="font-semibold text-slate-800 block mt-0.5">
                      {selectedClaim.reason}
                    </span>
                  </div>
                </div>

                {/* AI ADJUDICATION & OCR ASSESSMENT SECTION */}
                <div className="p-5 rounded-2xl bg-[#0b1120] text-white space-y-4 shadow-lg border border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold">AI Adjudication &amp; Risk Engine</h3>
                        <p className="text-[11px] text-slate-400">
                          Document OCR, inconsistency detection &amp; parametric eligibility check
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleRunAiVerification}
                        disabled={isAiProcessing}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/15 transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{isAiProcessing ? 'Running...' : 'Run Document OCR'}</span>
                      </button>

                      <button
                        onClick={handleRunAiAssessment}
                        disabled={isAiProcessing}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
                        <span>{isAiProcessing ? 'Assessing...' : 'Run AI Risk Assessment'}</span>
                      </button>
                    </div>
                  </div>

                  {selectedClaim.assessment ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Risk Level
                          </span>
                          <span
                            className={`text-sm font-extrabold ${getRiskBadgeClass(
                              selectedClaim.assessment.riskLevel,
                              true
                            )}`}
                          >
                            {selectedClaim.assessment.riskLevel}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Risk Score
                          </span>
                          <span className="text-sm font-extrabold text-white tabular-nums">
                            {Math.round(selectedClaim.assessment.riskScore || 0)}/100
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Confidence
                          </span>
                          <span className="text-sm font-extrabold text-indigo-300 tabular-nums">
                            {Math.round((selectedClaim.assessment.confidenceScore || 0.95) * 100)}%
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Eligibility
                          </span>
                          <span
                            className={`text-xs font-extrabold ${getEligibilityColorClass(
                              selectedClaim.assessment.eligibilityStatus,
                              true
                            )}`}
                          >
                            {selectedClaim.assessment.eligibilityStatus || 'CONDITIONAL'}
                          </span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Recommendation
                          </span>
                          <span
                            className={`text-xs font-extrabold ${getRecommendationBadgeClass(
                              selectedClaim.assessment.recommendation,
                              true
                            )}`}
                          >
                            {selectedClaim.assessment.recommendation || 'REQUIRE_MORE_INFO'}
                          </span>
                        </div>
                      </div>

                      {selectedClaim.assessment.policyEligibilitySummary && (
                        <p className="text-[11px] text-indigo-200">
                          <strong className="text-white">Policy Check:</strong>{' '}
                          {selectedClaim.assessment.policyEligibilitySummary}
                        </p>
                      )}

                      {selectedClaim.assessment.analysisSummary && (
                        <p className="text-[11px] text-slate-300">
                          <strong className="text-white">Analysis Summary:</strong>{' '}
                          {selectedClaim.assessment.analysisSummary}
                        </p>
                      )}

                      {selectedClaim.assessment.identifiedFlags && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="block text-[11px] uppercase tracking-wide">
                              Flags Identified
                            </strong>
                            <span>{selectedClaim.assessment.identifiedFlags}</span>
                          </div>
                        </div>
                      )}

                      {selectedClaim.assessment.explanation && (
                        <div className="p-3.5 rounded-xl bg-black/30 border border-white/10 text-xs text-slate-200 leading-relaxed font-mono whitespace-pre-line">
                          {selectedClaim.assessment.explanation}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-indigo-200">
                        {selectedClaim.assessment.documentVerificationSummary && (
                          <span className="flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{selectedClaim.assessment.documentVerificationSummary}</span>
                          </span>
                        )}
                        {selectedClaim.assessment.aiModelUsed && (
                          <span className="font-mono text-slate-400">
                            Model: {selectedClaim.assessment.aiModelUsed}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-white/5 text-center text-xs text-indigo-200">
                      No AI assessment stored yet. Click &ldquo;Run AI Risk Assessment&rdquo;.
                    </div>
                  )}

                  {verificationReport && (
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-indigo-200">
                          Document Verification Report ({verificationReport.totalDocuments} files)
                        </span>
                        <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                            Verified: {verificationReport.verifiedCount}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                            Suspicious: {verificationReport.suspiciousCount}
                          </span>
                          {verificationReport.unreadableCount > 0 && (
                            <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300">
                              Unreadable: {verificationReport.unreadableCount}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded ${
                              verificationReport.allMandatoryPresent
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {verificationReport.allMandatoryPresent
                              ? 'All Mandatory Present'
                              : `Missing: ${(verificationReport.missingMandatoryDocuments || []).join(', ')}`}
                          </span>
                        </div>
                      </div>
                      {verificationReport.summary && (
                        <p className="text-[11px] text-slate-300">{verificationReport.summary}</p>
                      )}
                      {Array.isArray(verificationReport.issuesIdentified) &&
                        verificationReport.issuesIdentified.length > 0 && (
                          <ul className="space-y-1 text-[11px] text-amber-300 list-disc pl-4">
                            {verificationReport.issuesIdentified.map((issue, idx) => (
                              <li key={idx}>{issue}</li>
                            ))}
                          </ul>
                        )}
                      {Array.isArray(verificationReport.items) &&
                        verificationReport.items.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {verificationReport.items.map((item) => (
                              <div
                                key={item.documentId}
                                className="p-2.5 rounded-lg bg-black/25 border border-white/10 text-[11px]"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-white truncate">
                                    {item.fileName} ({item.documentType})
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getDocVerificationBadgeClass(
                                      item.status
                                    )}`}
                                  >
                                    {item.status}
                                  </span>
                                </div>
                                {item.extractedSummary && (
                                  <p className="text-slate-300 mt-1">{item.extractedSummary}</p>
                                )}
                                {item.notes && (
                                  <p className="text-slate-400 italic mt-0.5">{item.notes}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                    </div>
                  )}
                </div>

                {/* Supporting Documents Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Supporting Documents ({selectedClaim.documents?.length || 0})
                    </h3>
                    <span className="text-xs text-slate-400">OCR Text Pre-Extracted</span>
                  </div>

                  <div className="space-y-2">
                    {selectedClaim.documents && selectedClaim.documents.length > 0 ? (
                      selectedClaim.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="p-2 rounded-xl bg-slate-100 text-slate-600">
                              <FileText className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{doc.fileName}</p>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                <span className="text-[11px] text-slate-500">
                                  Type: <strong className="text-slate-700">{doc.documentType}</strong>
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getDocVerificationBadgeClass(
                                    doc.verificationStatus
                                  )}`}
                                >
                                  {doc.verificationStatus}
                                </span>
                              </div>
                              {doc.verificationNotes && (
                                <p className="text-[11px] text-slate-500 mt-0.5 italic">
                                  {doc.verificationNotes}
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => handleDownloadDoc(doc)}
                            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition shrink-0 cursor-pointer"
                            title="Download document file"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 rounded-xl bg-slate-50 text-center text-xs text-slate-400">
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
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs flex items-start justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{hist.newStatus}</span>
                            {hist.remarks && (
                              <p className="text-slate-600 mt-0.5">{hist.remarks}</p>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            {formatDate(hist.timestamp)} · {hist.changedBy || 'System'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Adjudication Controls */}
                <div className="pt-4 border-t border-slate-200 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                    Adjudication Decisions
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Decision Remarks &amp; Claimant Communication
                      </label>
                      <input
                        type="text"
                        value={actionRemarks}
                        onChange={(e) => setActionRemarks(e.target.value)}
                        placeholder="Notes for approval, required reason for rejection, or docs list..."
                        className="w-full h-10 px-3.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-1">
                        Approved Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={approvedAmountInput}
                        onChange={(e) => setApprovedAmountInput(e.target.value)}
                        className="w-full h-10 px-3.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={handleApprove}
                      disabled={isActionSubmitting || selectedClaim.status === 'APPROVED' || selectedClaim.status === 'PAID'}
                      className="flex-1 min-w-[140px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Approve Claim</span>
                    </button>

                    <button
                      onClick={handleRequestDocs}
                      disabled={isActionSubmitting}
                      className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Request Docs</span>
                    </button>

                    <button
                      onClick={handleReject}
                      disabled={isActionSubmitting || selectedClaim.status === 'REJECTED'}
                      className="flex-1 min-w-[140px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject Claim</span>
                    </button>
                  </div>

                  {/* Payout Settlement Section (APPROVED / PAYMENT_PENDING) */}
                  {(selectedClaim.status === 'APPROVED' ||
                    selectedClaim.status === 'PAYMENT_PENDING') && (
                    <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-sky-950 flex items-center gap-1.5">
                          <Banknote className="w-4 h-4 text-sky-600" />
                          <span>Payout Settlement Workflow (:8083 /payout &amp; /mark-paid)</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <input
                          type="number"
                          value={payoutForm.payoutAmount}
                          onChange={(e) =>
                            setPayoutForm({ ...payoutForm, payoutAmount: e.target.value })
                          }
                          placeholder="Payout Amount"
                          className="h-9 px-3 rounded-xl bg-white border border-sky-200 text-slate-900 tabular-nums"
                        />
                        <select
                          value={payoutForm.paymentMethod}
                          onChange={(e) =>
                            setPayoutForm({ ...payoutForm, paymentMethod: e.target.value })
                          }
                          className="h-9 px-3 rounded-xl bg-white border border-sky-200 text-slate-900"
                        >
                          <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                          <option value="NEFT">NEFT</option>
                          <option value="UPI">UPI</option>
                        </select>
                        <input
                          type="text"
                          value={payoutForm.payoutReference}
                          onChange={(e) =>
                            setPayoutForm({ ...payoutForm, payoutReference: e.target.value })
                          }
                          placeholder="UTR Ref (optional)"
                          className="h-9 px-3 rounded-xl bg-white border border-sky-200 text-slate-900 font-mono"
                        />
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        {selectedClaim.status === 'APPROVED' && (
                          <button
                            onClick={handleInitiatePayout}
                            disabled={isActionSubmitting}
                            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
                          >
                            Initiate Payout (PAYMENT_PENDING)
                          </button>
                        )}
                        <button
                          onClick={handleCompletePayout}
                          disabled={isActionSubmitting}
                          className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition cursor-pointer disabled:opacity-50"
                        >
                          Mark as PAID
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Manual Lifecycle Transition */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <span className="text-xs font-semibold text-slate-500">
                      Direct Lifecycle Status Override:
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        value={manualStatus}
                        onChange={(e) => setManualStatus(e.target.value)}
                        className="h-9 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                      >
                        {CLAIM_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={handleManualStatusUpdate}
                        disabled={isActionSubmitting}
                        className="h-9 px-4 rounded-xl bg-[#0b1120] hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        Update Status
                      </button>
                    </div>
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
