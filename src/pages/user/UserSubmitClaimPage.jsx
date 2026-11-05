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
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import claimsApi from '../../api/claimsApi';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency } from '../../utils/formatters';

export const UserSubmitClaimPage = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    policyId: '',
    jobLossDate: '',
    reason: 'Corporate Restructuring / Downsizing',
    description: '',
    claimedAmount: '',
  });

  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        const res = await policyApi.getMySubscriptions();
        const active = (res.data || []).filter((p) => p.status === 'ACTIVE' || !p.status);
        setPolicies(active);
        if (active.length > 0) {
          setFormData((prev) => ({
            ...prev,
            policyId: active[0].id || active[0].subscriptionNumber,
            claimedAmount: active[0].monthlyIncomeBenefit || '',
          }));
        }
      } catch (err) {
        console.error('Failed to load user policies for claim', err);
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
      policyId: selectedId,
      claimedAmount: found ? found.monthlyIncomeBenefit : '',
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.jobLossDate) {
      setFormError('Please select the date of involuntary job loss.');
      return;
    }
    if (!formData.description.trim()) {
      setFormError('Please provide a brief statement of the circumstances.');
      return;
    }

    setIsSubmitting(true);
    try {
      await claimsApi.submitClaim({
        ...formData,
        documents: uploadedFileName ? [{ name: uploadedFileName, size: '1.2 MB' }] : [],
      });
      showToast('Claim submitted successfully! Queued for underwriting review.', 'success');
      navigate('/user/claims');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Submission failed.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-2">
        <div className="flex items-center gap-2 mb-1">
          <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <FilePlus className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            File an Income Protection Claim
          </h1>
        </div>
        <p className="text-xs text-slate-500">
          Submit your involuntary layoff or corporate restructuring verification to initiate your monthly income benefit payouts.
        </p>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-3">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Select Active Policy *
          </label>
          {policies.length > 0 ? (
            <select
              value={formData.policyId}
              onChange={handlePolicyChange}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
            >
              {policies.map((p) => (
                <option key={p.id || p.subscriptionNumber} value={p.id || p.subscriptionNumber}>
                  {p.policyName || `Policy #${p.policyId}`} ({p.subscriptionNumber}) — Payout: {formatCurrency(p.monthlyIncomeBenefit)}/mo
                </option>
              ))}
            </select>
          ) : (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center justify-between">
              <span>You do not have an active policy. Please enroll in a plan first.</span>
              <Link to="/user/plans" className="font-bold underline text-amber-950">
                Browse Plans
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Effective Date of Involuntary Job Loss *
            </label>
            <input
              type="date"
              value={formData.jobLossDate}
              onChange={(e) => setFormData({ ...formData, jobLossDate: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Termination Category *
            </label>
            <select
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
            >
              <option value="Corporate Restructuring / Downsizing">Corporate Restructuring / Downsizing</option>
              <option value="Department Relocation / Plant Closure">Department Relocation / Plant Closure</option>
              <option value="Economic Workforce Reduction (Layoff)">Economic Workforce Reduction (Layoff)</option>
              <option value="Contract Termination Not For Cause">Contract Termination (Not For Cause)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Claim Summary & Statement *
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Briefly state the department, notification date, and severance terms provided by your employer..."
            className="w-full px-3.5 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Attach Official Termination / Layoff Letter (PDF or Image)
          </label>
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:bg-slate-50/50 transition cursor-pointer relative">
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
            />
            <div className="space-y-1.5">
              <Upload className="w-8 h-8 text-indigo-600 mx-auto" />
              <p className="text-xs font-bold text-slate-800">
                {uploadedFileName ? uploadedFileName : 'Click or drag employer severance notice'}
              </p>
              <p className="text-[11px] text-slate-400">PDF, JPG, PNG up to 10MB</p>
            </div>
          </div>
        </div>

        <div className="pt-4 flex items-center justify-between border-t border-slate-100">
          <Link
            to="/user/claims"
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting || policies.length === 0}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/30 transition disabled:opacity-50 flex items-center gap-1.5"
          >
            <span>{isSubmitting ? 'Submitting Claim...' : 'Submit Claim'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserSubmitClaimPage;
