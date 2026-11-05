import React, { useState } from 'react';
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
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { MOCK_CLAIMS } from '../../data/mockData';

export const UserClaimsPage = () => {
  const [claims] = useState(MOCK_CLAIMS);
  const [selectedClaim, setSelectedClaim] = useState(null);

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
            Track filed income protection claims, review underwriting status, and monitor scheduled payouts.
          </p>
        </div>

        <Link
          to="/user/submit-claim"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition self-start sm:self-auto"
        >
          <FilePlus className="w-4 h-4" />
          <span>File a New Claim</span>
        </Link>
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {claims.length > 0 ? (
          claims.map((claim) => (
            <div
              key={claim.id}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-base text-slate-900 font-mono">
                      {claim.id}
                    </span>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        claim.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : claim.status === 'Rejected'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Policy: <span className="font-semibold text-slate-700">{claim.planName}</span> ({claim.policyId})
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Claimed Monthly Benefit
                  </span>
                  <span className="text-base font-extrabold text-emerald-600">
                    {formatCurrency(claim.claimedAmount)}
                  </span>
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider">
                  Adjudication Process Flow
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  {claim.timeline?.map((step, idx) => (
                    <div
                      key={idx}
                      className={`p-3 rounded-2xl border text-xs space-y-1 ${
                        step.status === 'completed'
                          ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                          : step.status === 'in-progress'
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-950 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold">Step {idx + 1}</span>
                        {step.status === 'completed' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                      </div>
                      <p className="font-bold text-[11px] leading-tight">{step.step}</p>
                      <p className="text-[10px] opacity-75">{step.date}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer notes */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-slate-500">
                <p className="text-[11px] leading-relaxed">
                  Reason cited: <span className="font-medium text-slate-800">{claim.claimType}</span> · Loss Date: {formatDate(claim.jobLossDate)}
                </p>
                <button
                  onClick={() => setSelectedClaim(claim)}
                  className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800 font-semibold text-xs"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Details</span>
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
            <Clock className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No Claims Filed</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              You haven't filed any job-loss claims. In case of involuntary termination or corporate restructuring, you can file directly here.
            </p>
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {selectedClaim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Claim Details #{selectedClaim.id}</h2>
              <button onClick={() => setSelectedClaim(null)} className="p-1 rounded-lg text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Plan:</span>
                  <span className="font-bold">{selectedClaim.planName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="font-bold text-indigo-600">{selectedClaim.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Claim Amount:</span>
                  <span className="font-bold text-emerald-600">{formatCurrency(selectedClaim.claimedAmount)}</span>
                </div>
              </div>
              <div>
                <span className="font-bold text-slate-700 block mb-1">Statement:</span>
                <p className="text-[11px] text-slate-600 p-3 bg-slate-50 rounded-xl">
                  {selectedClaim.reasonDescription}
                </p>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedClaim(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs"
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

export default UserClaimsPage;
