import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  FilePlus,
  ShieldCheck,
  FileText,
  Eye,
  X,
  RefreshCw,
  Download,
  Search,
  Upload,
  CheckCircle2,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import claimsApi, {
  CLAIM_STATUSES,
  DOCUMENT_TYPES,
  MANDATORY_DOCUMENT_TYPES,
  getClaimStatusBadgeClass,
} from '../../api/claimsApi';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const USER_VISIBLE_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'DOCUMENTS_REQUIRED',
  'APPROVED',
  'REJECTED',
  'PAYMENT_PENDING',
  'PAID',
];

const toUserStatus = (status) => {
  const s = (status || '').toUpperCase();
  return s === 'AI_ASSESSED' ? 'UNDER_REVIEW' : s;
};

const toUserRemarks = (remarks) => {
  if (!remarks) return '';
  if (/ai\s*(risk|document|assessment|verification)|recommend_|risk\s*score/i.test(remarks)) {
    return 'Claim documentation is under review by our underwriting team.';
  }
  return remarks;
};

export const UserClaimsPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMockMode, setIsMockMode] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchNumber, setSearchNumber] = useState('');

  // Detail modal state
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Additional document upload inside modal
  const [uploadDocType, setUploadDocType] = useState('SALARY_SLIP');
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const fetchMyClaims = async (activeStatus = statusFilter) => {
    setLoading(true);
    try {
      const res = await claimsApi.getMyClaims(
        activeStatus,
        user?.id || user?.userId
      );
      const sorted = [...(res.data || [])].sort(
        (a, b) => Number(b.id || 0) - Number(a.id || 0)
      );
      setClaims(sorted);
      setIsMockMode(Boolean(res.isMock));
    } catch (err) {
      console.warn('Could not load user claims', err);
      showToast(err.response?.data?.message || 'Could not load claims.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyClaims(statusFilter);
  }, [user, statusFilter]);

  const handleLookupByNumber = async (e) => {
    e.preventDefault();
    const q = searchNumber.trim();
    if (!q) {
      fetchMyClaims(statusFilter);
      return;
    }

    setLoading(true);
    try {
      const found = await claimsApi.getClaimByNumber(q);
      setClaims(found ? [found] : []);
      setIsMockMode(false);
    } catch (err) {
      showToast(
        err.response?.data?.message || `No claim found matching "${q}".`,
        'warning'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadClaimDetailsForUser = async (claimId, fallbackClaim = null) => {
    const [fullRes, docsRes, timelineRes] = await Promise.allSettled([
      claimsApi.getClaimById(claimId),
      claimsApi.getClaimDocuments(claimId),
      claimsApi.getClaimTimeline(claimId),
    ]);

    const fullData =
      fullRes.status === 'fulfilled'
        ? fullRes.value?.data || fullRes.value
        : fallbackClaim;
    const docs =
      docsRes.status === 'fulfilled' ? docsRes.value : fullData?.documents || [];
    const histories =
      timelineRes.status === 'fulfilled' && Array.isArray(timelineRes.value)
        ? timelineRes.value
        : fullData?.statusHistories || [];

    setSelectedClaim({
      ...fullData,
      documents: Array.isArray(docs) ? docs : [],
      statusHistories: histories,
    });
  };

  const handleOpenDetails = async (claim) => {
    setIsDetailModalOpen(true);
    setLoadingDetails(true);
    setSelectedClaim(claim);

    try {
      await loadClaimDetailsForUser(claim.id, claim);
    } catch (err) {
      console.warn('Failed to load claim details', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleUploadAdditionalDoc = async (e, explicitType = null) => {
    const file = e.target.files?.[0];
    if (!file || !selectedClaim) return;
    e.target.value = '';

    if (file.size > 20 * 1024 * 1024) {
      showToast('File size must be under 20MB.', 'error');
      return;
    }

    const docTypeToUpload = explicitType || uploadDocType;
    setUploadingDoc(true);
    try {
      await claimsApi.uploadDocument(selectedClaim.id, docTypeToUpload, file);
      showToast(`Uploaded "${file.name}" (${docTypeToUpload}).`, 'success');
      await loadClaimDetailsForUser(selectedClaim.id, selectedClaim);
      fetchMyClaims(statusFilter);
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Document upload failed.',
        'error'
      );
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleDownloadDoc = async (doc) => {
    if (!selectedClaim) return;
    try {
      await claimsApi.downloadDocument(selectedClaim.id, doc.id, doc.fileName);
    } catch {
      showToast('Could not download document file.', 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Clock className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              My Claims &amp; Status
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Track filed claims, upload supporting documents, and view benefit payout status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isMockMode && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border bg-amber-50 text-amber-700 border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Offline Cache</span>
            </span>
          )}

          <button
            onClick={() => fetchMyClaims(statusFilter)}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            title="Refresh claims"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            to="/user/submit-claim"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm shadow-indigo-600/20 transition"
          >
            <FilePlus className="w-4 h-4" />
            <span>File a New Claim</span>
          </Link>
        </div>
      </div>

      {/* Filter & Claim Number Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <form onSubmit={handleLookupByNumber} className="relative w-full lg:w-72 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchNumber}
              onChange={(e) => setSearchNumber(e.target.value)}
              placeholder="Lookup Claim # (e.g. CLM-...)"
              className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
            />
          </div>
          <button
            type="submit"
            className="px-3.5 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
          >
            Find
          </button>
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {['ALL', ...USER_VISIBLE_STATUSES].map((st) => (
            <button
              key={st}
              onClick={() => {
                setSearchNumber('');
                setStatusFilter(st);
              }}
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

      {/* Claims List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Retrieving your claims..." />
        </div>
      ) : claims.length > 0 ? (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-md transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-extrabold text-base text-slate-900 font-mono">
                      {claim.claimNumber || `Claim #${claim.id}`}
                    </span>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getClaimStatusBadgeClass(
                        toUserStatus(claim.status)
                      )}`}
                    >
                      {toUserStatus(claim.status)}
                    </span>
                    {claim.payoutReference && (
                      <span className="text-[11px] font-mono text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-full">
                        UTR: {claim.payoutReference}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600">
                    Policy: <strong className="text-slate-900">{claim.policyName}</strong> · Incident:{' '}
                    {formatDate(claim.incidentDate)}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">Reason: {claim.reason}</p>
                </div>

                <div className="sm:text-right flex sm:flex-col justify-between items-center sm:items-end gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      {claim.approvedAmount ? 'Approved Benefit' : 'Claimed Benefit'}
                    </span>
                    <span className="text-lg font-extrabold text-emerald-600 tabular-nums">
                      {formatCurrency(claim.approvedAmount || claim.claimAmount)}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOpenDetails(claim)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Claim Details</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-200 space-y-4">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Claims Found</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              {statusFilter !== 'ALL'
                ? `No claims with status "${statusFilter}".`
                : 'You do not have any submitted claims under your account yet.'}
            </p>
          </div>
          <Link
            to="/user/submit-claim"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm transition"
          >
            <FilePlus className="w-4 h-4" />
            <span>File a Claim</span>
          </Link>
        </div>
      )}

      {/* CLAIM DETAILS MODAL (User-facing only; internal AI scoring stays Admin-only) */}
      {isDetailModalOpen && selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-lg font-extrabold text-slate-900 font-mono">
                    {selectedClaim.claimNumber || `Claim #${selectedClaim.id}`}
                  </h2>
                  <span
                    className={`font-bold px-2.5 py-0.5 rounded-full text-[11px] border ${getClaimStatusBadgeClass(
                      toUserStatus(selectedClaim.status)
                    )}`}
                  >
                    {toUserStatus(selectedClaim.status)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Incident Date: {formatDate(selectedClaim.incidentDate)} · Policy:{' '}
                  <strong className="text-slate-700">{selectedClaim.policyName}</strong>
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
                <LoadingSpinner label="Loading claim details and documents..." />
              </div>
            ) : (
              <div className="space-y-5 text-xs">
                {/* Summary Box */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Claimed Amount:</span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      {formatCurrency(selectedClaim.claimAmount)}
                    </span>
                  </div>
                  {selectedClaim.approvedAmount && (
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Approved Settlement:</span>
                      <span className="font-bold text-indigo-700 tabular-nums">
                        {formatCurrency(selectedClaim.approvedAmount)}
                      </span>
                    </div>
                  )}
                  {selectedClaim.payoutReference && (
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Payout UTR Reference:</span>
                      <span className="font-mono font-bold text-slate-900">
                        {selectedClaim.payoutReference}
                      </span>
                    </div>
                  )}
                  {selectedClaim.paidAt && (
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Paid At:</span>
                      <span className="font-semibold text-emerald-700">
                        {formatDate(selectedClaim.paidAt)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500 shrink-0">Reason:</span>
                    <span className="font-medium text-slate-800 text-right">
                      {selectedClaim.reason}
                    </span>
                  </div>
                  {selectedClaim.adminRemarks && (
                    <div className="pt-2 border-t border-slate-200/70">
                      <span className="text-slate-500 font-semibold block mb-0.5">
                        Underwriter Remarks:
                      </span>
                      <p className="text-slate-800 italic">
                        {toUserRemarks(selectedClaim.adminRemarks)}
                      </p>
                    </div>
                  )}
                </div>

                {/* Mandatory 3-Doc Checklist + Upload */}
                <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200/70 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900 text-xs">
                      Required Documents &amp; Upload
                    </span>
                    <span className="text-[11px] text-indigo-700 font-medium">
                      Max 20MB · .pdf,.png,.jpg,.txt,.csv,.doc,.docx
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {MANDATORY_DOCUMENT_TYPES.map((reqType) => {
                      const found = (selectedClaim.documents || []).find(
                        (d) => d.documentType === reqType
                      );
                      return (
                        <label
                          key={reqType}
                          onClick={() => setUploadDocType(reqType)}
                          className={`px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center justify-between gap-2 cursor-pointer transition ${
                            found
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                found ? 'text-emerald-600' : 'text-slate-300'
                              }`}
                            />
                            <span className="truncate">{reqType.replace('_', ' ')}</span>
                          </span>
                          <span className="text-[10px] font-bold text-indigo-600 shrink-0">
                            {found ? 'Added' : '+ Upload'}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.doc,.docx"
                            disabled={uploadingDoc}
                            onChange={(e) => handleUploadAdditionalDoc(e, reqType)}
                            className="hidden"
                          />
                        </label>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {DOCUMENT_TYPES.map((dt) => (
                      <button
                        key={dt.value}
                        type="button"
                        onClick={() => setUploadDocType(dt.value)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                          uploadDocType === dt.value
                            ? 'bg-[#0b1120] border-[#0b1120] text-white'
                            : 'bg-white border-indigo-200 text-slate-700 hover:bg-indigo-50'
                        }`}
                      >
                        {dt.label}
                        {dt.mandatory ? ' *' : ''}
                      </button>
                    ))}
                  </div>

                  <label className="w-full h-9 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingDoc
                        ? 'Uploading...'
                        : `Upload ${DOCUMENT_TYPES.find((d) => d.value === uploadDocType)?.label}`}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.doc,.docx"
                      disabled={uploadingDoc}
                      onChange={(e) => handleUploadAdditionalDoc(e, null)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Supporting Documents */}
                <div className="space-y-2">
                  <h3 className="font-bold uppercase tracking-wider text-[11px] text-slate-500">
                    Uploaded Documents ({selectedClaim.documents?.length || 0})
                  </h3>
                  <div className="space-y-2">
                    {selectedClaim.documents && selectedClaim.documents.length > 0 ? (
                      selectedClaim.documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{doc.fileName}</p>
                              <p className="text-[11px] text-slate-500">{doc.documentType}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDownloadDoc(doc)}
                            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition cursor-pointer"
                            title="Download document"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-400 text-center py-3">No documents attached yet.</p>
                    )}
                  </div>
                </div>

                {/* Status History Timeline */}
                {selectedClaim.statusHistories && selectedClaim.statusHistories.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <h3 className="font-bold uppercase tracking-wider text-[11px] text-slate-500">
                      Claim Status Timeline
                    </h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {selectedClaim.statusHistories.map((hist) => (
                        <div
                          key={hist.id}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs flex justify-between gap-2"
                        >
                          <div>
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getClaimStatusBadgeClass(
                                toUserStatus(hist.newStatus)
                              )}`}
                            >
                              {toUserStatus(hist.newStatus)}
                            </span>
                            {hist.remarks && (
                              <p className="text-slate-600 mt-1">
                                {toUserRemarks(hist.remarks)}
                              </p>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            {formatDate(hist.timestamp)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserClaimsPage;
