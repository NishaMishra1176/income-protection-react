import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ShieldCheck, ChevronDown, ChevronUp, ArrowRight, Sparkles, Layers } from 'lucide-react';
import policyApi from '../../api/policyApi';
import { formatINR } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const PlansOverviewPage = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchPlans = async () => {
      setLoading(true);
      try {
        const res = await policyApi.getActivePolicies();
        if (isMounted) {
          setPlans(res.data || []);
        }
      } catch (err) {
        console.warn('Failed to fetch dynamic active policies', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPlans();
    return () => {
      isMounted = false;
    };
  }, []);

  const faqs = [
    {
      q: 'What qualifies as an involuntary job loss under Coverly?',
      a: 'Coverage applies specifically to involuntary employment separation arising from corporate downsizing, company restructuring, office closures, merger redundancies, or mass layoffs. Voluntary resignation, retirement, or termination for cause (misconduct/fraud) are strictly excluded.',
    },
    {
      q: 'What is the waiting period before I can file a claim?',
      a: 'Depending on the tier, plans feature a standard 30-day waiting period from the date of enrollment. Job losses occurring during this initial window are not eligible for benefits, preventing adverse selection.',
    },
    {
      q: 'How does the monthly benefit payout work?',
      a: 'Upon successful claim approval and document verification, Coverly disburses your monthly guaranteed benefit directly to your registered bank account for the selected duration (up to 3 or 6 months), or until you secure gainful re-employment.',
    },
    {
      q: 'Can I cancel my subscription at any time?',
      a: 'Yes, this is micro-insurance designed on a flexible monthly subscription model. You can pause or cancel your policy at the end of any monthly billing cycle without penalties.',
    },
    {
      q: 'How are insurance reserves and claim payouts backed?',
      a: 'All micro-insurance pools are maintained in segregated capital reserve escrow accounts. Premium contributions are reconciled daily against our actuarial risk model to guarantee that approved payouts are fully solvent and disbursed directly to policyholders.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 animate-fade-in">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold uppercase tracking-wider text-indigo-700">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Live Dynamic Micro-Insurance Catalog</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-3 tracking-tight">
          Protection Plans Tailored for Salaried Professionals
        </h1>
        <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
          Select a tier that matches your monthly EMIs, living costs, and desired safety buffer duration.
        </p>
      </div>

      {/* Plan Cards Grid */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner label="Syncing live policies from platform microservices..." />
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 ${
            plans.length === 4
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : plans.length === 2
              ? 'sm:grid-cols-2'
              : 'sm:grid-cols-2 lg:grid-cols-3'
          } gap-8`}
        >
          {plans.map((plan) => {
            const targetLink = user?.roles?.includes('ROLE_ADMIN')
              ? '/admin/policies'
              : user
              ? '/user/plans'
              : '/register';

            return (
              <div
                key={plan.id}
                className={`rounded-3xl p-7 bg-white border flex flex-col justify-between transition-all relative overflow-hidden ${
                  plan.recommended
                    ? 'border-indigo-600 ring-2 ring-indigo-600/20 shadow-xl'
                    : 'border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-md'
                }`}
              >
                {plan.recommended && (
                  <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider shadow-xs">
                    Recommended Choice
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      {plan.badge || `Policy #${plan.id}`}
                    </span>
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                      Wait: {plan.waitingPeriod || '30 Days'}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {plan.description}
                  </p>

                  <div className="mt-5 py-4 border-y border-slate-100">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {formatINR(plan.monthlyPremium)}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">/ month</span>
                    </div>
                    <div className="mt-2 space-y-1 text-xs">
                      <p className="text-emerald-700 font-semibold">
                        Payout: {formatINR(plan.monthlyIncomeBenefit || plan.maxMonthlyBenefit)}/month for{' '}
                        {plan.coverageDurationMonths || plan.durationMonths || 3} months
                      </p>
                      <p className="text-slate-500 text-[11px]">
                        Max coverage cap: <strong>{formatINR(plan.maxTotalBenefit)}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2.5 text-xs text-slate-700">
                    {(plan.features || []).map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] leading-tight">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-slate-100">
                  <Link
                    to={targetLink}
                    className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-semibold transition ${
                      plan.recommended
                        ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-md'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                    }`}
                  >
                    <span>
                      {user?.roles?.includes('ROLE_ADMIN')
                        ? 'Manage Policy'
                        : user
                        ? 'Subscribe Now'
                        : `Select ${plan.name.split(' ')[0]}`}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dynamic Comparison Matrix */}
      {!loading && plans.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Feature Comparison Matrix</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Detailed comparison across all {plans.length} active income protection tiers
              </p>
            </div>
            <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              Live Spring Boot Synchronized
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4 font-bold min-w-[200px]">Policy Parameters</th>
                  {plans.map((p) => (
                    <th
                      key={p.id}
                      className={`py-3 px-4 font-bold text-center min-w-[150px] ${
                        p.recommended ? 'text-indigo-700 bg-indigo-50/40 rounded-t-xl' : ''
                      }`}
                    >
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {/* Monthly Premium */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Monthly Premium</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center font-bold ${
                        p.recommended ? 'text-indigo-900 bg-indigo-50/20' : 'text-slate-800'
                      }`}
                    >
                      {formatINR(p.monthlyPremium)} / mo
                    </td>
                  ))}
                </tr>

                {/* Monthly Guaranteed Payout */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Monthly Payout Benefit</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center font-bold text-emerald-600 ${
                        p.recommended ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      {formatINR(p.monthlyIncomeBenefit || p.maxMonthlyBenefit)} / mo
                    </td>
                  ))}
                </tr>

                {/* Coverage Duration */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Maximum Duration</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center font-medium ${
                        p.recommended ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      {p.coverageDurationMonths || p.durationMonths || 3} Months
                    </td>
                  ))}
                </tr>

                {/* Total Protection Value */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Total Protection Cap</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center font-bold text-slate-900 ${
                        p.recommended ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      {formatINR(p.maxTotalBenefit)}
                    </td>
                  ))}
                </tr>

                {/* Waiting Period */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Waiting Period</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center ${
                        p.recommended ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      {p.waitingPeriod || '30 Days'}
                    </td>
                  ))}
                </tr>

                {/* Eligibility Criteria */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Eligibility Scope</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center text-[11px] leading-tight text-slate-600 ${
                        p.recommended ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      {p.eligibilityCriteria}
                    </td>
                  ))}
                </tr>

                {/* Layoff & Restructuring Cover */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Layoff & Downsizing Cover</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center ${
                        p.recommended ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                    </td>
                  ))}
                </tr>

                {/* Automated Claims Desk */}
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-medium text-slate-900">Digital Claims Verification</td>
                  {plans.map((p) => (
                    <td
                      key={p.id}
                      className={`py-3.5 px-4 text-center ${
                        p.recommended ? 'bg-indigo-50/20' : ''
                      }`}
                    >
                      <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                    </td>
                  ))}
                </tr>

                {/* Action Row */}
                <tr>
                  <td className="py-4 px-4 font-medium text-slate-900">Enrollment Action</td>
                  {plans.map((p) => {
                    const targetLink = user?.roles?.includes('ROLE_ADMIN')
                      ? '/admin/policies'
                      : user
                      ? '/user/plans'
                      : '/register';

                    return (
                      <td
                        key={p.id}
                        className={`py-4 px-4 text-center ${
                          p.recommended ? 'bg-indigo-50/20 rounded-b-xl' : ''
                        }`}
                      >
                        <Link
                          to={targetLink}
                          className={`inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                            p.recommended
                              ? 'bg-indigo-600 hover:bg-indigo-500 text-white'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          Select
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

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
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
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
