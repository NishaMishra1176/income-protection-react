import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FilePlus,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Upload,
  Trash2,
  FileText,
  Cpu,
  Plus,
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import claimsApi, {
  DOCUMENT_TYPES,
  MANDATORY_DOCUMENT_TYPES,
} from '../../api/claimsApi';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const UserSubmitClaimPage = () => {
  const { user, isDemoUser } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serviceLive, setServiceLive] = useState(false);

  const [formData, setFormData] = useState({
    userPolicyId: '',
    policyName: '',
    jobLossDate: '',
    reason: 'Corporate Restructuring / Downsizing',
    description: '',
    claimedAmount: '',
  });

  const [pendingDocType, setPendingDocType] = useState('TERMINATION_LETTER');
  const [attachments, setAttachments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStage, setSubmitStage] = useState('');
  const [formError, setFormError] = useState('');

  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const [polRes, healthRes] = await Promise.allSettled([
          policyApi.getMySubscriptions(user),
          claimsApi.getHealth(),
        ]);

        if (healthRes.status === 'fulfilled' && healthRes.value?.status === 'UP') {
          setServiceLive(true);
        }

        if (polRes.status === 'fulfilled') {
          const active = (polRes.value?.data || []).filter(
            (p) => p.status === 'ACTIVE' || !p.status
          );
          setPolicies(active);
          if (active.length > 0) {
            setFormData((prev) => ({
              ...prev,
              userPolicyId: active[0].id || active[0].subscriptionNumber,
              policyName:
                active[0].policyName || active[0].planName || 'Income Protection Standard',
              claimedAmount:
                active[0].monthlyIncomeBenefit || active[0].monthlyBenefit || 15000,
            }));
          } else {
            setFormData((prev) => ({
              ...prev,
              policyName: 'Comprehensive Family Income Protection',
              claimedAmount: 30000,
            }));
          }
        }
      } catch (err) {
        console.warn('Could not load user policies for claim', err);
      } finally {
        setLoading(false);
      }
    };

    loadInitial();
  }, [user]);

  const handlePolicyChange = (e) => {
    const selectedId = e.target.value;
    const found = policies.find(
      (p) => String(p.id) === selectedId || p.subscriptionNumber === selectedId
    );
    setFormData((prev) => ({
      ...prev,
      userPolicyId: selectedId,
      policyName: found ? found.policyName || found.planName : prev.policyName,
      claimedAmount: found
        ? found.monthlyIncomeBenefit || found.monthlyBenefit
        : prev.claimedAmount,
    }));
  };

  const inferDocumentType = (fileName, explicitType = null) => {
    if (explicitType) return explicitType;
    const lower = (fileName || '').toLowerCase();
    if (/salary|payslip|pay_slip|pay-slip|wage/.test(lower)) return 'SALARY_SLIP';
    if (/identity|aadhaar|aadhar|passport|voter|license|pan_card|pancard|_id\b|-id\b|\bid\b/.test(lower)) {
      return 'IDENTITY_PROOF';
    }
    if (/termination|relieving|layoff|separation|pink_slip|notice/.test(lower)) {
      return 'TERMINATION_LETTER';
    }
    if (/bank|statement/.test(lower)) return 'BANK_STATEMENT';
    if (/medical|hospital|doctor|clinic/.test(lower)) return 'MEDICAL_CERTIFICATE';
    return pendingDocType;
  };

  const handleFileChange = (e, explicitType = null) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const oversized = files.find((f) => f.size > 20 * 1024 * 1024);
    if (oversized) {
      setFormError(`"${oversized.name}" exceeds the 20MB file limit.`);
      return;
    }

    const newItems = files.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      documentType: inferDocumentType(file.name, explicitType),
      file,
    }));

    setAttachments((prev) => [...prev, ...newItems]);
    setFormError('');
    e.target.value = '';
  };

  const handleAttachmentTypeChange = (id, documentType) => {
    setAttachments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, documentType } : item))
    );
  };

  const handleRemoveAttachment = (id) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Demo/offline tokens are intentionally not sent to the secured Claims API.
    // Stop here with a useful explanation instead of surfacing a backend 401.
    if (isDemoUser || localStorage.getItem('token')?.startsWith('DEMO_JWT_')) {
      setFormError(
        'You are signed in with a demo account. Claims require a real account: sign out, then sign in with your registered account while the services are running.'
      );
      return;
    }

    if (!formData.jobLossDate) {
      setFormError('Please select the date when the involuntary job loss incident occurred.');
      return;
    }
    if (!formData.claimedAmount || Number(formData.claimedAmount) <= 0) {
      setFormError('Please specify a valid positive claim amount.');
      return;
    }
    if (!formData.description.trim()) {
      setFormError('Please describe the circumstances of the involuntary income disruption.');
      return;
    }

    setIsSubmitting(true);
    try {
      setSubmitStage('Submitting your claim...');
      const parsedPolicyId = Number(formData.userPolicyId);
      const claimPayload = {
        userId: user?.id || user?.userId || null,
        userName: user?.firstName
          ? `${user.firstName} ${user.lastName || ''}`.trim()
          : user?.username || 'Member',
        userEmail: user?.email || 'member@coverly.in',
        userPolicyId: Number.isFinite(parsedPolicyId) && parsedPolicyId > 0 ? parsedPolicyId : null,
        policyName: formData.policyName || 'Income Protection Shield',
        claimAmount: Number(formData.claimedAmount),
        reason: `${formData.reason} - ${formData.description.trim()}`,
        incidentDate: formData.jobLossDate,
      };

      const res = await claimsApi.submitClaim(claimPayload);
      const createdClaim = res.data;

      if (attachments.length > 0 && createdClaim?.id) {
        for (let i = 0; i < attachments.length; i += 1) {
          const item = attachments[i];
          setSubmitStage(`Uploading document ${i + 1} of ${attachments.length}...`);
          await claimsApi.uploadDocument(createdClaim.id, item.documentType, item.file);
        }

        // Trigger background verification & assessment for Admin review
        try {
          await claimsApi.runAiVerification(createdClaim.id);
        } catch (aiErr) {
          console.warn('Background document verification notice:', aiErr.message);
        }
      }

      if (createdClaim?.id) {
        try {
          await claimsApi.runAiAssessment(createdClaim.id);
        } catch (assessErr) {
          console.warn('Background risk assessment notice:', assessErr.message);
        }
      }

      showToast(
        `Claim ${createdClaim.claimNumber || `#${createdClaim.id}`} submitted for review!`,
        'success'
      );
      navigate('/user/claims');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Claim submission failed.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
      setSubmitStage('');
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner label="Preparing claim submission portal..." />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <FilePlus className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              File an Income Protection Claim
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Submit claim details and supporting documents for review and payout processing.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/user/claims"
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 px-3.5 py-2 rounded-xl hover:bg-slate-50 transition"
          >
            Cancel
          </Link>
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {(isDemoUser || localStorage.getItem('token')?.startsWith('DEMO_JWT_')) && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          Demo/offline sessions cannot submit claims to the secured Claims service. Sign out
          and sign in with a registered account to submit a real claim.
        </div>
      )}

      {/* Main Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6"
      >
        {/* Policy Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">Covered Policy Plan</label>
          {policies.length > 0 ? (
            <select
              value={formData.userPolicyId}
              onChange={handlePolicyChange}
              className="w-full h-11 px-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
            >
              {policies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.policyName || p.planName} (Max Benefit:{' '}
                  {formatCurrency(p.monthlyIncomeBenefit || p.monthlyBenefit)})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={formData.policyName}
              onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
              placeholder="e.g. Comprehensive Family Income Protection"
              required
            />
          )}
          <p className="text-xs text-slate-400">
            Claims are evaluated against policy eligibility rules and mandatory waiting periods.
          </p>
        </div>

        {/* Claim Amount & Incident Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Claim Amount (₹) *</label>
            <input
              type="number"
              min="1"
              step="100"
              value={formData.claimedAmount}
              onChange={(e) => setFormData({ ...formData, claimedAmount: e.target.value })}
              placeholder="e.g. 30000"
              className="w-full h-11 px-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
              required
            />
            <p className="text-xs text-slate-400">Monthly benefit guarantee amount.</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Incident Date *</label>
            <input
              type="date"
              value={formData.jobLossDate}
              onChange={(e) => setFormData({ ...formData, jobLossDate: e.target.value })}
              className="w-full h-11 px-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
              required
            />
            <p className="text-xs text-slate-400">Effective date of layoff or separation.</p>
          </div>
        </div>

        {/* Involuntary Reason Category */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">Separation Reason Category</label>
          <select
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            className="w-full h-11 px-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
          >
            <option value="Corporate Restructuring / Downsizing">
              Corporate Restructuring / Downsizing
            </option>
            <option value="Client Project Closure / Redundancy">
              Client Project Closure / Redundancy
            </option>
            <option value="Involuntary Layoff / Workforce Reduction">
              Involuntary Layoff / Workforce Reduction
            </option>
            <option value="Business Unit Discontinuation">Business Unit Discontinuation</option>
            <option value="Platform Deactivation (Gig Contract)">
              Platform Deactivation (Gig Contract)
            </option>
          </select>
        </div>

        {/* Detailed Circumstances Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 block">
            Statement of Circumstances *
          </label>
          <textarea
            rows="3"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the notice provided by your employer, company name, and involuntary circumstances..."
            className="w-full p-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 focus:bg-white transition"
            required
          />
        </div>

        {/* Multi-Document Evidence Queue */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <div>
              <label className="text-xs font-bold text-slate-800 block">
                Supporting Evidence Documents
              </label>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload all 3 mandatory documents below for faster claim review (max 20MB each).
              </p>
            </div>
          </div>

          {/* 3 Clickable Mandatory Document Upload Slots */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {MANDATORY_DOCUMENT_TYPES.map((reqType) => {
              const attached = attachments.some((a) => a.documentType === reqType);
              return (
                <label
                  key={reqType}
                  onClick={() => setPendingDocType(reqType)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition ${
                    attached
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : pendingDocType === reqType
                      ? 'bg-indigo-50 border-indigo-400 text-indigo-900 ring-1 ring-indigo-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/40'
                  }`}
                  title={`Click to upload ${reqType.replace('_', ' ')}`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        attached ? 'text-emerald-600' : 'text-slate-300'
                      }`}
                    />
                    <span className="truncate">{reqType.replace('_', ' ')}</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase text-indigo-600 shrink-0">
                    {attached ? 'Added' : '+ Upload'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.doc,.docx"
                    onChange={(e) => handleFileChange(e, reqType)}
                    className="hidden"
                  />
                </label>
              );
            })}
          </div>

          {/* Clickable Document Category Selector Buttons */}
          <div className="space-y-2">
            <label className="text-xs text-slate-600 font-semibold block">
              Select Document Category (or click a mandatory slot above)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DOCUMENT_TYPES.map((dt) => {
                const isSelected = pendingDocType === dt.value;
                return (
                  <button
                    key={dt.value}
                    type="button"
                    onClick={() => setPendingDocType(dt.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#0b1120] border-[#0b1120] text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50'
                    }`}
                  >
                    {dt.label}
                    {dt.mandatory ? ' *' : ''}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center justify-center gap-2 w-full h-11 px-4 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 text-xs font-semibold cursor-pointer transition">
              <Plus className="w-4 h-4" />
              <span>
                Add File for{' '}
                <strong>
                  {DOCUMENT_TYPES.find((d) => d.value === pendingDocType)?.label}
                </strong>{' '}
                (or multi-select files)
              </span>
              <input
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,.txt,.csv,.doc,.docx"
                onChange={(e) => handleFileChange(e, null)}
                className="hidden"
              />
            </label>
          </div>

          {attachments.length > 0 && (
            <div className="space-y-2 pt-1">
              {attachments.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{item.file.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {(item.file.size / 1024).toFixed(1)} KB
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={item.documentType}
                      onChange={(e) => handleAttachmentTypeChange(item.id, e.target.value)}
                      className="h-8 px-2.5 rounded-lg bg-white border border-emerald-200 text-xs font-medium text-slate-700"
                    >
                      {DOCUMENT_TYPES.map((dt) => (
                        <option key={dt.value} value={dt.value}>
                          {dt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(item.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                      title="Remove attachment"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-indigo-700 font-medium">
            {isSubmitting && submitStage ? (
              <span className="inline-flex items-center gap-2">
                <Upload className="w-3.5 h-3.5 animate-bounce" />
                <span>{submitStage}</span>
              </span>
            ) : (
              <span className="text-slate-400">
                Your claim and documents will be queued for underwriter review.
              </span>
            )}
          </div>

          <div className="flex items-center justify-end gap-3">
            <Link
              to="/user/claims"
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition shadow-sm shadow-indigo-600/20 disabled:opacity-60 flex items-center gap-2 cursor-pointer"
            >
              <span>{isSubmitting ? 'Submitting Claim...' : 'Submit Claim'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default UserSubmitClaimPage;
