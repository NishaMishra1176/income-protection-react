import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilePlus, UploadCloud, FileText, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import policyApi from '../../api/policyApi';
import claimsApi from '../../api/claimsApi';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { formatINR } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const SubmitClaimPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    policyId: '',
    jobLossDate: new Date().toISOString().split('T')[0],
    reason: 'Corporate Restructuring / Downsizing',
    claimedAmount: 50000,
    description: '',
    severanceMonths: '1',
  });

  const [uploadedFiles, setUploadedFiles] = useState([
    { name: 'Relieving_Notice_Letter.pdf', size: '1.4 MB' },
  ]);

  useEffect(() => {
    const fetchPolicies = async () => {
      setLoading(true);
      const res = await policyApi.getUserPolicies(user?.id);
      const pols = res.data || [];
      setPolicies(pols);
      if (pols.length > 0) {
        setFormData((prev) => ({
          ...prev,
          policyId: pols[0].id,
          claimedAmount: pols[0].monthlyBenefit || 50000,
        }));
      }
      setLoading(false);
    };
    fetchPolicies();
  }, [user]);

  const handlePolicyChange = (policyId) => {
    const selected = policies.find((p) => p.id === policyId);
    setFormData((prev) => ({
      ...prev,
      policyId,
      claimedAmount: selected?.monthlyBenefit || 50000,
    }));
  };

  const handleSimulateAddDoc = () => {
    setUploadedFiles((prev) => [
      ...prev,
      { name: `Payslips_Quarter_${Date.now().toString().slice(-4)}.pdf`, size: '2.1 MB' },
    ]);
    showToast('Document attached to claim package (simulated).', 'info');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.description.trim()) {
      showToast('Please provide a brief explanation of the involuntary separation.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const selectedPolicy = policies.find((p) => p.id === formData.policyId);
      const res = await claimsApi.submitClaim({
        ...formData,
        planName: selectedPolicy?.planName || 'Plus Professional Guard',
        documents: uploadedFiles,
      });

      showToast(`Claim ${res.data?.id || 'submitted'} filed successfully! Review underway.`, 'success');
      navigate('/dashboard/claims');
    } catch (err) {
      showToast('Error submitting claim. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Validating policy eligibility for claim intake..." />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Claim Intake Portal</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Submit Income Protection Claim</h1>
        <p className="text-xs text-slate-500 mt-1">
          File for salary continuity payout under involuntary corporate restructuring or layoff conditions.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Policy Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Select Active Income Protection Policy *
            </label>
            {policies.length > 0 ? (
              <select
                value={formData.policyId}
                onChange={(e) => handlePolicyChange(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                required
              >
                {policies.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.planName} (Guaranteed Payout: {formatINR(p.monthlyBenefit)}/mo)
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3 rounded-xl bg-amber-50 text-xs text-amber-800 border border-amber-200">
                No active policy detected. You must have an active policy to submit a claim.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Job loss date */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Date of Employment Separation *
              </label>
              <input
                type="date"
                value={formData.jobLossDate}
                onChange={(e) => setFormData({ ...formData, jobLossDate: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            {/* Involuntary Separation Reason */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Reason for Involuntary Job Loss *
              </label>
              <select
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                <option>Corporate Restructuring / Downsizing</option>
                <option>Department / Business Unit Closure</option>
                <option>Merger & Acquisition Redundancy</option>
                <option>Economic Workforce Reduction</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Requested Monthly Amount */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Monthly Payout Requested (₹) *
              </label>
              <input
                type="number"
                value={formData.claimedAmount}
                onChange={(e) => setFormData({ ...formData, claimedAmount: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                required
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Capped at the monthly limit of your selected policy tier.
              </span>
            </div>

            {/* Severance Notice */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Severance Pay Provided by Employer
              </label>
              <select
                value={formData.severanceMonths}
                onChange={(e) => setFormData({ ...formData, severanceMonths: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              >
                <option value="0">No Severance Payout</option>
                <option value="1">1 Month Salary</option>
                <option value="2">2 Months Salary</option>
                <option value="3">3+ Months Severance Package</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Explanation & Separation Context *
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g. My employer announced an engineering division restructuring on 10 Oct 2026 affecting 15% of the product engineering team. Relieving letter attached."
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          {/* Document Upload Simulation */}
          <div className="space-y-3 pt-2">
            <label className="block text-xs font-bold text-slate-700">
              Supporting Verification Documents
            </label>
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:bg-slate-50 transition">
              <UploadCloud className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800">
                Attach Official Relieving Letter / Restructuring Notice
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                PDF format · Contains company letterhead and authorized HR signatory
              </p>
              <button
                type="button"
                onClick={handleSimulateAddDoc}
                className="mt-3 px-4 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                + Attach Sample Document
              </button>
            </div>

            {/* Attached List */}
            <div className="space-y-1.5">
              {uploadedFiles.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span className="font-medium text-slate-800">{file.name}</span>
                    <span className="text-[10px] text-slate-400">({file.size})</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Professional Adjudication Notice */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 text-[11px] text-indigo-950 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Claim Verification Notice:</strong> Submitting your claim initiates automated OCR document verification followed by claims officer review. Monthly benefits are scheduled for direct bank disbursement upon eligibility sign-off.
            </p>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || policies.length === 0}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-md transition disabled:opacity-60"
            >
              {submitting ? (
                <span>Registering Claim...</span>
              ) : (
                <>
                  <span>Submit Claim for Review</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitClaimPage;
