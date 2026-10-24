import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, UploadCloud, FileText, Check, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { formatINR } from '../../utils/formatters';

export const IncomeEligibilityPage = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();

  const [uploadedFiles, setUploadedFiles] = useState([
    { name: 'August_2026_Payslip.pdf', size: '1.2 MB', date: '10 Sep 2026', verified: true },
    { name: 'September_2026_Payslip.pdf', size: '1.4 MB', date: '05 Oct 2026', verified: true },
  ]);
  const [isUploading, setIsUploading] = useState(false);

  const handleSimulatedUpload = (e) => {
    e.preventDefault();
    setIsUploading(true);
    setTimeout(() => {
      setUploadedFiles((prev) => [
        {
          name: `Payslip_Verified_${Date.now().toString().slice(-4)}.pdf`,
          size: '1.6 MB',
          date: 'Just now',
          verified: true,
        },
        ...prev,
      ]);
      setIsUploading(false);
      showToast('Payslip parsed and verified successfully via automated OCR!', 'success');
    }, 1200);
  };

  const checklist = [
    { label: 'Full-time salaried corporate employee in India', valid: true },
    { label: 'Minimum monthly take-home salary ≥ ₹15,000', valid: true },
    { label: 'Continuous service with current employer ≥ 6 months', valid: true },
    { label: 'Not currently serving a resignation or termination notice', valid: true },
    { label: 'Completed 30-day initial policy waiting period', valid: true },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Verification Center</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Income & Underwriting Eligibility</h1>
        <p className="text-xs text-slate-500 mt-1">
          Review your qualification criteria for involuntary job-loss income protection benefits.
        </p>
      </div>

      {/* Score & Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Solvency Score */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs flex flex-col items-center justify-center text-center">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
              <circle cx="18" cy="18" r="14" fill="transparent" stroke="#f1f5f9" strokeWidth="3.5" />
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="transparent"
                stroke="#059669"
                strokeWidth="3.5"
                strokeDasharray="77.4 10.6"
                strokeDashoffset="0"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-slate-900">88</span>
              <span className="text-[10px] font-bold text-emerald-600 uppercase">Eligible</span>
            </div>
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-2">Underwriting Health Score</h3>
          <p className="text-xs text-slate-500 mt-1">High Solvency · Standard Waiting Period Applied</p>
        </div>

        {/* Max Payout Cap */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Maximum Payout Cap</span>
            <p className="text-3xl font-extrabold text-slate-900 mt-2">₹50,000<span className="text-xs text-slate-500 font-normal"> / mo</span></p>
            <p className="text-xs text-slate-500 mt-1">
              Calculated based on declared monthly income of {formatINR(75000)} (65% replacement ratio).
            </p>
          </div>
          <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
            Total protection potential: <strong className="text-slate-900">₹1,50,000</strong> over 3 months.
          </div>
        </div>

        {/* Verification Status */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verification Status</span>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-lg font-bold text-emerald-700">Fully Verified</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Employment and income records verified via automated document analysis.
            </p>
          </div>
          <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200/60 text-[11px] text-emerald-900 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Eligible for instant digital claim evaluation</span>
          </div>
        </div>
      </div>

      {/* Checklist & Document Upload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Checklist */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Eligibility Underwriting Checklist</h2>
          <div className="space-y-3">
            {checklist.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-700 font-medium leading-relaxed">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payslips Upload Verification */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Salary Slip Verification Portal</h2>
          <p className="text-xs text-slate-500">
            Upload recent monthly salary slips to verify continuous employment and update your eligibility tier.
          </p>

          <form onSubmit={handleSimulatedUpload} className="space-y-3">
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:bg-slate-50 transition cursor-pointer">
              <UploadCloud className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-800">Upload Recent Payslip PDF</p>
              <p className="text-[10px] text-slate-400 mt-1">Automated OCR document parsing · Max 5MB</p>
              <button
                type="submit"
                disabled={isUploading}
                className="mt-3 px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs disabled:opacity-60"
              >
                {isUploading ? 'Parsing Document...' : 'Upload & Verify Payslip'}
              </button>
            </div>
          </form>

          {/* Uploaded List */}
          <div className="space-y-2 pt-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Parsed Documents</span>
            {uploadedFiles.map((f, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <div>
                    <span className="font-semibold text-slate-800">{f.name}</span>
                    <span className="text-[10px] text-slate-400 ml-2">({f.size})</span>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Verified
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IncomeEligibilityPage;
