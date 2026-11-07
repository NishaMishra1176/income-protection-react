import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  FilePlus,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowRight,
  Eye,
  X,
  HelpCircle,
  RefreshCw,
  Download,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import claimsApi from '../../api/claimsApi';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const UserClaimsPage = () => {
  const { user } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const fetchMyClaims = async () => {
    setLoading(true);
    try {
      const res = await claimsApi.getMyClaims(null, user?.id);
      setClaims(res.data || []);
    } catch (err) {
      console.warn('Could not load user claims', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyClaims();
  }, [user]);

  const handleOpenDetails = async (claim) => {
    setIsDetailModalOpen(true);
    setLoadingDetails(true);
    setSelectedClaim(claim);

    try {
      const [fullRes, docsRes, assessRes] = await Promise.allSettled([
        claimsApi.getClaimById(claim.id),
        claimsApi.getDocuments(claim.id),
        claimsApi.getAiAssessment(claim.id),
      ]);

      const fullData = fullRes.status === 'fulfilled' ? (fullRes.value?.data || fullRes.value) : claim;
      const docs = docsRes.status === 'fulfilled' ? (docsRes.value?.data || docsRes.value) : [];
      const assess = assessRes.status === 'fulfilled' ? (assessRes.value?.data || assessRes.value) : null;

      setSelectedClaim({
        ...fullData,
        documents: (Array.isArray(docs) && docs.length > 0) ? docs : (fullData?.documents || []),
        assessment: assess || fullData?.assessment || null,
      });
    } catch (err) {
      console.warn('Failed to load full claim details', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleDownloadDoc = async (doc) => {
    if (!selectedClaim) return;
    try {
      await claimsApi.downloadDocument(selectedClaim.id, doc.id, doc.fileName);
    } catch (err) {
      console.warn('Download error', err);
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

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Clock className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              My Claims & Adjudication Status
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Track filed income protection claims, monitor AI document verification, and check benefit payout status.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchMyClaims}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh claims"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <Link
            to="/user/submit-claim"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition self-start sm:self-auto"
          >
            <FilePlus className="w-4 h-4" />
            <span>File a New Claim</span>
          </Link>
        </div>
      </div>

      {/* Claims List */}
      {loading ? (
        <div className="py-20 flex justify-center">
          <LoadingSpinner label="Retrieving your claims history from Claims AI Service..." />
        </div>
      ) : claims.length > 0 ? (
        <div className="space-y-4">
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-5 hover:shadow-md transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-base text-slate-900 font-mono">
                      {claim.claimNumber || `Claim #${claim.id}`}
                    </span>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                        claim.status
                      )}`}
                    >
                      {claim.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Policy: <strong className="text-slate-800">{claim.policyName}</strong> • Incident Date:{' '}
                    {formatDate(claim.incidentDate)}
                  </p>
                  <p className="text-[11px] text-slate-500 italic line-clamp-1">
                    Reason: {claim.reason}
                  </p>
                </div>

                <div className="sm:text-right flex sm:flex-col justify-between items-center sm:items-end">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Claimed Benefit
                    </span>
                    <span className="text-base font-extrabold text-emerald-600">
                      {formatCurrency(claim.claimAmount)}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOpenDetails(claim)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition mt-2"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Full File</span>
                  </button>
                </div>
              </div>

              {/* AI Verification Indicator */}
              {claim.assessment && (
                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-600 text-white">
                      <Cpu className="w-3.5 h-3.5" />
                    </span>
                    <div>
                      <span className="font-bold text-slate-900">AI Document & Risk Verification: </span>
                      <span className="font-semibold text-indigo-700">
                        {claim.assessment.riskLevel} Risk ({Math.round(claim.assessment.riskScore || 0)}/100)
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
                    Recommendation: {claim.assessment.recommendation || 'RECOMMEND_APPROVAL'}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-4">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900">No Claims Filed</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You do not have any submitted claims under your account. If you experience an involuntary job loss, file a claim to activate your guaranteed income continuity.
            </p>
          </div>
          <Link
            to="/user/submit-claim"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition"
          >
            <FilePlus className="w-4 h-4" />
            <span>File a Claim</span>
          </Link>
        </div>
      )}

      {/* DETAILED CLAIM MODAL */}
      {isDetailModalOpen && selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Claim File #{selectedClaim.claimNumber || selectedClaim.id}
                </h2>
                <p className="text-[11px] text-slate-400">
                  Incident: {formatDate(selectedClaim.incidentDate)}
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
                <LoadingSpinner label="Loading claim verification status..." />
              </div>
            ) : (
              <div className="space-y-5 text-xs">
                {/* Overview Box */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Covered Policy:</span>
                    <span className="font-bold text-slate-900">{selectedClaim.policyName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Claim Amount:</span>
                    <span className="font-bold text-emerald-600">{formatCurrency(selectedClaim.claimAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reason for Filing:</span>
                    <span className="font-medium text-slate-800">{selectedClaim.reason}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Current Status:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] border ${getStatusBadge(selectedClaim.status)}`}>
                      {selectedClaim.status}
                    </span>
                  </div>
                  {selectedClaim.adminRemarks && (
                    <div className="pt-2 border-t border-slate-200/60">
                      <span className="text-slate-500 block mb-0.5">Underwriter Remarks:</span>
                      <p className="text-slate-700 italic">{selectedClaim.adminRemarks}</p>
                    </div>
                  )}
                </div>

                {/* AI Assessment View */}
                {selectedClaim.assessment && (
                  <div className="p-4 rounded-2xl bg-indigo-900/10 border border-indigo-200/70 space-y-2">
                    <div className="flex items-center gap-2 text-indigo-900 font-bold">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span>AI Review & Eligibility Assessment</span>
                    </div>
                    {selectedClaim.assessment.explanation && (
                      <p className="text-[11px] text-slate-700 whitespace-pre-line leading-relaxed font-mono">
                        {selectedClaim.assessment.explanation}
                      </p>
                    )}
                  </div>
                )}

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
                          className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{doc.fileName}</p>
                              <span className="text-[10px] text-emerald-600 font-semibold">
                                {doc.verificationStatus}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleDownloadDoc(doc)}
                            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition"
                            title="Download document"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-400 text-center py-3">No documents attached.</p>
                    )}
                  </div>
                </div>

                {/* Status History Timeline */}
                {selectedClaim.statusHistories && selectedClaim.statusHistories.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <h3 className="font-bold uppercase tracking-wider text-[11px] text-slate-500">
                      Lifecycle History
                    </h3>
                    <div className="space-y-2">
                      {selectedClaim.statusHistories.map((hist) => (
                        <div
                          key={hist.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-[11px] flex justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-slate-800">{hist.newStatus}</span>
                            {hist.remarks && <p className="text-slate-600">{hist.remarks}</p>}
                          </div>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap">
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
