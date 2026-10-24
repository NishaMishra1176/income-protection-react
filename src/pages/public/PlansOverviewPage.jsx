import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ShieldCheck, ChevronDown, ChevronUp, ArrowRight, Sparkles } from 'lucide-react';
import { MOCK_PLANS } from '../../data/mockData';
import { formatINR } from '../../utils/formatters';

export const PlansOverviewPage = () => {
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    {
      q: 'What qualifies as an involuntary job loss under Coverly?',
      a: 'Coverage applies specifically to involuntary employment separation arising from corporate downsizing, company restructuring, office closures, merger redundancies, or mass layoffs. Voluntary resignation, retirement, or termination for cause (misconduct/fraud) are strictly excluded.',
    },
    {
      q: 'What is the waiting period before I can file a claim?',
      a: 'Depending on the tier, plans have a 30 to 45-day waiting period from the date of enrollment. Job losses occurring during this initial window are not eligible for benefits, preventing adverse selection.',
    },
    {
      q: 'How does the monthly benefit payout work?',
      a: 'Upon successful claim approval, Coverly disburses your monthly guaranteed benefit directly to your registered bank account for the selected duration (up to 3 or 6 months), or until you secure gainful re-employment.',
    },
    {
      q: 'Can I cancel my subscription at any time?',
      a: 'Yes, this is micro-insurance designed on a monthly subscription model. You can pause or cancel your policy at the end of any monthly billing cycle without penalty.',
    },
    {
      q: 'How are insurance reserves and claim payouts backed?',
      a: 'All micro-insurance pools are maintained in segregated capital reserve escrow accounts. Premium contributions are reconciled daily against our actuarial risk model to guarantee that approved payouts are fully solvent and disbursed directly to policyholders.',
    },
  ];

  const comparisonRows = [
    { feature: 'Monthly Premium (Indicative)', starter: '₹349 / mo', plus: '₹699 / mo', executive: '₹1,199 / mo' },
    { feature: 'Monthly Guaranteed Payout', starter: '₹25,000', plus: '₹50,000', executive: '₹80,000' },
    { feature: 'Maximum Payout Duration', starter: '3 Months', plus: '3 Months', executive: '6 Months' },
    { feature: 'Total Protection Value', starter: '₹75,000', plus: '₹1,50,000', executive: '₹4,80,000' },
    { feature: 'Salary Replacement %', starter: '50% of salary', plus: '65% of salary', executive: '75% of salary' },
    { feature: 'Waiting Period', starter: '45 Days', plus: '30 Days', executive: '30 Days' },
    { feature: 'Layoff & Restructuring Cover', starter: true, plus: true, executive: true },
    { feature: 'Automated AI Document Verification', starter: true, plus: true, executive: true },
    { feature: 'Priority Claim Review', starter: false, plus: true, executive: true },
    { feature: 'Re-employment & CV Support', starter: 'Basic Tips', plus: 'Coaching Network', executive: 'Executive Outplacement' },
    { feature: 'Dedicated Claims Manager', starter: false, plus: false, executive: true },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Flexible Micro-Insurance</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2 tracking-tight">
          Protection Plans Tailored for Salaried Professionals
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
          Select a tier that matches your monthly EMIs, living costs, and desired safety buffer duration.
        </p>
      </div>

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {MOCK_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-3xl p-7 bg-white border flex flex-col justify-between transition-all ${
              plan.recommended
                ? 'border-indigo-600 ring-2 ring-indigo-600/20 shadow-xl relative'
                : 'border-slate-200 shadow-xs hover:border-slate-300'
            }`}
          >
            {plan.recommended && (
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold py-1 px-4 rounded-full uppercase tracking-wider shadow-sm">
                Most Popular Choice
              </span>
            )}

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{plan.badge}</span>
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  Wait: {plan.waitingPeriod}
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{plan.description}</p>

              <div className="mt-5 py-4 border-y border-slate-100">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">{formatINR(plan.monthlyPremium)}</span>
                  <span className="text-xs text-slate-500 font-medium">/ month</span>
                </div>
                <div className="mt-2 space-y-1 text-xs">
                  <p className="text-indigo-700 font-semibold">
                    Payout: {formatINR(plan.maxMonthlyBenefit)}/month for {plan.durationMonths} months
                  </p>
                  <p className="text-slate-500 text-[11px]">
                    Max coverage cap: <strong>{formatINR(plan.maxTotalBenefit)}</strong>
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-xs text-slate-700">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100">
              <Link
                to="/register"
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-semibold transition ${
                  plan.recommended
                    ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                }`}
              >
                <span>Select {plan.badge} Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Matrix */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Feature Comparison Matrix</h2>
          <p className="text-xs text-slate-500 mt-1">Detailed breakdown across all three income protection tiers</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-bold">Policy Parameters</th>
                <th className="py-3 px-4 font-bold text-center">Starter Cover</th>
                <th className="py-3 px-4 font-bold text-center text-indigo-700">Plus Protection</th>
                <th className="py-3 px-4 font-bold text-center">Executive Safety</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {comparisonRows.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">{row.feature}</td>
                  <td className="py-3.5 px-4 text-center">
                    {typeof row.starter === 'boolean' ? (
                      row.starter ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />
                    ) : (
                      row.starter
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center font-semibold text-indigo-950 bg-indigo-50/30">
                    {typeof row.plus === 'boolean' ? (
                      row.plus ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />
                    ) : (
                      row.plus
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {typeof row.executive === 'boolean' ? (
                      row.executive ? <Check className="w-4 h-4 text-emerald-600 mx-auto" /> : <X className="w-4 h-4 text-slate-300 mx-auto" />
                    ) : (
                      row.executive
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ Accordion */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
          <p className="text-xs text-slate-500 mt-1">Key guidelines regarding claims, eligibility, and policy coverage</p>
        </div>

        <div className="space-y-3">
          {faqs.map((item, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="border border-slate-200 rounded-2xl overflow-hidden transition"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 bg-slate-50/60 hover:bg-slate-50 transition"
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-800">{item.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
                </button>
                {isOpen && (
                  <div className="p-4 sm:p-5 text-xs text-slate-600 leading-relaxed bg-white border-t border-slate-100">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PlansOverviewPage;
