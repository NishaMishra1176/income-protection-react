import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  FilePlus,
  ShieldCheck,
  Calendar,
  Upload,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Info,
  FileText,
  Sparkles,
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import claimsApi from '../../api/claimsApi';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const UserSubmitClaimPage = () => {
  const { user } = useAuth();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    userPolicyId: '',
    policyName: '',
    jobLossDate: '',
    reason: 'Corporate Restructuring / Downsizing',
    description: '',
    claimedAmount: '',
    documentType: 'TERMINATION_LETTER',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const res = await policyApi.getMySubscriptions(user);
        const active = (res.data || []).filter((p) => p.status === 'ACTIVE' || !p.status);
        setPolicies(active);
        if (active.length > 0) {
          setFormData((prev) => ({
            ...prev,
            userPolicyId: active[0].id || active[0].subscriptionNumber,
            policyName: active[0].policyName || active[0].planName || 'Income Protection Standard',
            claimedAmount: active[0].monthlyIncomeBenefit || active[0].monthlyBenefit || 15000,
          }));
        } else {
          setFormData((prev) => ({
            ...prev,
            policyName: 'Gig Worker Essential Income Shield',
            claimedAmount: 15000,
          }));
        }
      } catch (err) {
        console.warn('Could not load user policies for claim', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPolicies();
  }, []);

  const handlePolicyChange = (e) => {
    const selectedId = e.target.value;
    const found = policies.find((p) => String(p.id) === selectedId || p.subscriptionNumber === selectedId);
    setFormData((prev) => ({
      ...prev,
      userPolicyId: selectedId,
      policyName: found ? found.policyName || found.planName : prev.policyName,
      claimedAmount: found ? found.monthlyIncomeBenefit || found.monthlyBenefit : prev.claimedAmount,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setFormError('File size must be under 10MB.');
        return;
      }
      setSelectedFile(file);
      setFormError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.jobLossDate) {
      setFormError('Please select the date when the involuntary job loss incident occurred.');
      return;
    }
    if (!formData.claimedAmount || Number(formData.claimedAmount) <= 0) {
      setFormError('Please specify a valid claim amount.');
      return;
    }
    if (!formData.description.trim()) {
      setFormError('Please describe the circumstances of the involuntary income disruption.');
      return;
    }

    setIsSubmitting(true);
    try {
      // 1. Submit claim to Claims AI microservice via API Gateway (:8080)
      const claimPayload = {
        userId: user?.id || 1,
        userName: user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.username || 'Aditya Mishra',
        userEmail: user?.email || 'aditya@example.com',
        userPolicyId: formData.userPolicyId ? Number(formData.userPolicyId) : null,
        policyName: formData.policyName || 'Income Protection Shield',
        claimAmount: Number(formData.claimedAmount),
        reason: `${formData.reason} - ${formData.description.trim()}`,
        incidentDate: formData.jobLossDate,
      };

      const res = await claimsApi.submitClaim(claimPayload);
      const createdClaim = res.data?.data || res.data;

      // 2. Upload supporting evidence file if user selected one
      if (selectedFile && createdClaim?.id) {
        try {
          await claimsApi.uploadDocument(createdClaim.id, formData.documentType, selectedFile);
          // 3. Trigger initial AI document verification
          try {
            await claimsApi.runAiVerification(createdClaim.id);
          } catch (aiErr) {
            console.warn('Initial AI verification queued notice:', aiErr);
          }
        } catch (uploadErr) {
          console.warn('Document upload notice:', uploadErr);
        }
      }

      showToast(`Claim #${createdClaim.claimNumber || createdClaim.id} submitted successfully!`, 'success');
      navigate('/user/claims');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Claim submission failed.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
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
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <FilePlus className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              File an Income Protection Claim
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Submit documentation for involuntary layoff, downsizing, or corporate restructuring benefit payouts.
          </p>
        </div>

        <Link
          to="/user/claims"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-1.5 rounded-xl hover:bg-slate-50 transition"
        >
          Cancel
        </Link>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Main Submission Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
        {/* Policy Selection */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Covered Policy Plan</label>
          {policies.length > 0 ? (
            <select
              value={formData.userPolicyId}
              onChange={handlePolicyChange}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
            >
              {policies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.policyName || p.planName} (Max Benefit: {formatCurrency(p.monthlyIncomeBenefit || p.monthlyBenefit)})
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={formData.policyName}
              onChange={(e) => setFormData({ ...formData, policyName: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
              placeholder="e.g. Gig Worker Essential Income Shield"
            />
          )}
          <p className="text-[11px] text-slate-400">
            Claims can only be filed against active policies satisfying the mandatory 30-day waiting period.
          </p>
        </div>

        {/* Claim Amount & Incident Date Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Claim Amount (₹)</label>
            <input
              type="number"
              value={formData.claimedAmount}
              onChange={(e) => setFormData({ ...formData, claimedAmount: e.target.value })}
              placeholder="e.g. 15000"
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
            />
            <p className="text-[11px] text-slate-400">Monthly benefit guarantee amount.</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Incident Date</label>
            <input
              type="date"
              value={formData.jobLossDate}
              onChange={(e) => setFormData({ ...formData, jobLossDate: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
            />
            <p className="text-[11px] text-slate-400">Effective date of layoff or relief.</p>
          </div>
        </div>

        {/* Involuntary Reason Category */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Separation Reason Category</label>
          <select
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          >
            <option value="Corporate Restructuring / Downsizing">Corporate Restructuring / Downsizing</option>
            <option value="Client Project Closure / Redundancy">Client Project Closure / Redundancy</option>
            <option value="Involuntary Layoff / Workforce Reduction">Involuntary Layoff / Workforce Reduction</option>
            <option value="Business Unit Discontinuation">Business Unit Discontinuation</option>
            <option value="Platform Deactivation (Gig Contract)">Platform Deactivation (Gig Contract)</option>
          </select>
        </div>

        {/* Detailed Circumstances Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Statement of Circumstances</label>
          <textarea
            rows="3"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe the notice provided by your employer, company name, and involuntary circumstances..."
            className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </div>

        {/* Evidence Document Upload */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700">
              Supporting Evidence Document (Pre-parsed by AI OCR)
            </label>
            <span className="text-[11px] text-indigo-600 font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Verified</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
            <div>
              <label className="text-[11px] text-slate-500 font-medium block mb-1">Document Category</label>
              <select
                value={formData.documentType}
                onChange={(e) => setFormData({ ...formData, documentType: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 transition"
              >
                <option value="TERMINATION_LETTER">Termination / Relieving Letter</option>
                <option value="SALARY_SLIP">Recent Salary Slip</option>
                <option value="IDENTITY_PROOF">Government Identity Proof</option>
                <option value="BANK_STATEMENT">Bank Statement</option>
                <option value="MEDICAL_CERTIFICATE">Medical Certificate</option>
                <option value="OTHER">Other Proof</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-slate-500 font-medium block mb-1">Select File (.pdf, .png, .jpg)</label>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
              />
            </div>
          </div>

          {selectedFile && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Selected file: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
            </div>
          )}
        </div>

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link
            to="/user/claims"
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition shadow-md shadow-indigo-600/20 disabled:opacity-50 flex items-center gap-2"
          >
            <span>{isSubmitting ? 'Filing Claim with AI Service...' : 'Submit Claim for Review'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserSubmitClaimPage;
