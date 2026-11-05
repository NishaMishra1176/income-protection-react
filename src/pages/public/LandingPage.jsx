import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  TrendingUp,
  FileCheck2,
  Briefcase,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import policyApi from '../../api/policyApi';
import { useAuth } from '../../context/AuthContext';

export const LandingPage = () => {
  const { demoLogin, user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [loadingPlans, setLoadingPlans] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchDynamicPlans = async () => {
      setLoadingPlans(true);
      try {
        const res = await policyApi.getActivePolicies();
        if (isMounted) {
          setPlans(res.data || []);
        }
      } catch (err) {
        console.warn('Could not load dynamic landing plans', err);
      } finally {
        if (isMounted) setLoadingPlans(false);
      }
    };
    fetchDynamicPlans();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-16 sm:space-y-24 py-8 sm:py-12">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Next-Gen InsurTech for Salaried Professionals</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Guaranteed salary continuity when corporate changes happen.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Protect your family, EMIs, and monthly financial commitments against involuntary job loss, corporate downsizing, and restructuring. Receive up to <strong>₹80,000/month</strong> for up to 6 months while transitioning to your next opportunity.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition"
              >
                <span>Protect Your Income</span>
                <ArrowRight className="w-4 h-4 text-indigo-300" />
              </Link>
              <Link
                to="/calculator"
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm rounded-xl border border-slate-300 shadow-xs transition"
              >
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Estimate Coverage & Premium</span>
              </Link>
            </div>

            {/* Micro stats */}
            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80">
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">₹299<span className="text-xs text-slate-500 font-normal">/mo</span></p>
                <p className="text-xs text-slate-500 mt-0.5">Starting micro-premium</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">Up to 6 mos</p>
                <p className="text-xs text-slate-500 mt-0.5">Benefit payout duration</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-emerald-600">30 Days</p>
                <p className="text-xs text-slate-500 mt-0.5">Low waiting period</p>
              </div>
            </div>
          </div>

          {/* Right Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-200/90">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                    <ShieldCheck className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Active Safety Net</p>
                    <p className="text-[10px] text-slate-500">Policy Certificate #POL-2026-8812</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ● ACTIVE
                </span>
              </div>

              <div className="my-6 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium">Monthly Guaranteed Payout</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-0.5">₹50,000</p>
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 rounded-md bg-indigo-100 text-indigo-700">
                    65% Salary
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Max Coverage</span>
                    <strong className="text-slate-800 text-sm">₹1,50,000</strong>
                    <span className="text-[10px] text-slate-500 block">Over 3 Months</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Monthly Premium</span>
                    <strong className="text-slate-800 text-sm">₹699 / mo</strong>
                    <span className="text-[10px] text-emerald-600 block">Tax Deductible</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Covered for involuntary downsizing, layoffs & restructuring</span>
                </div>
              </div>

              <Link
                to="/calculator"
                className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition shadow-sm"
              >
                <span>Calculate Your Exact Premium</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Income Protection */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Why Salaried Cover</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">
              Health insurance protects your medical bills. Who protects your salary?
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Standard group insurance stops the day your employment ends. Income protection bridges the gap until you secure your next role.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Briefcase,
                title: 'Involuntary Job Loss Protection',
                desc: 'Safeguards against corporate downsizing, mergers, redundancies, and cost-cutting initiatives.',
              },
              {
                icon: TrendingUp,
                title: 'Maintain Living Standards',
                desc: 'Keep paying home loans, EMIs, children’s tuition, and household expenses without liquidating retirement funds.',
              },
              {
                icon: FileCheck2,
                title: 'Digital Fast-Track Claims',
                desc: 'Upload your relieving letter and salary slips for automated AI parsing and rapid escrow disbursement.',
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Simple Process</span>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2">How Coverly Works in 3 Steps</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: '01',
              title: 'Verify & Calculate',
              desc: 'Enter your monthly salary and employer details in the premium calculator to preview tailored plan tiers.',
            },
            {
              step: '02',
              title: 'Enroll Micro-Policy',
              desc: 'Activate affordable monthly auto-pay with no heavy annual lock-in and a minimal 30-day waiting period.',
            },
            {
              step: '03',
              title: 'Claim & Transition',
              desc: 'In case of company restructuring, submit proof digitally to receive monthly replacement income directly into your bank account.',
            },
          ].map((s) => (
            <div key={s.step} className="relative p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
              <span className="text-4xl font-extrabold text-indigo-100 font-mono block mb-2">{s.step}</span>
              <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Plan Overview Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Protection Tiers</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">Tailored for Every Career Stage</h2>
          </div>
          <Link
            to="/plans"
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Compare all features</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Dynamic Plan Grid */}
        {loadingPlans ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="rounded-2xl p-6 bg-white border border-slate-200 animate-pulse space-y-4"
              >
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-6 bg-slate-200 rounded w-3/4" />
                <div className="h-10 bg-slate-100 rounded" />
                <div className="h-16 bg-slate-100 rounded" />
                <div className="h-8 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${
              plans.length === 4
                ? 'sm:grid-cols-2 lg:grid-cols-4'
                : plans.length === 2
                ? 'sm:grid-cols-2'
                : 'sm:grid-cols-2 lg:grid-cols-3'
            } gap-6`}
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
                  className={`rounded-2xl p-6 bg-white border flex flex-col justify-between transition-all relative overflow-hidden ${
                    plan.recommended
                      ? 'border-indigo-600 ring-2 ring-indigo-600/20 shadow-lg'
                      : 'border-slate-200/90 shadow-xs hover:border-slate-300'
                  }`}
                >
                  {plan.recommended && (
                    <span className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                      Recommended
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                        {plan.badge || `Policy #${plan.id}`}
                      </span>
                      <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-medium">
                        Wait: {plan.waitingPeriod || '30 Days'}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mt-1">{plan.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {plan.description}
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-slate-900">
                          {formatINR(plan.monthlyPremium)}
                        </span>
                        <span className="text-xs text-slate-500">/ month</span>
                      </div>
                      <p className="text-xs text-emerald-600 font-semibold mt-1">
                        Payout: {formatINR(plan.monthlyIncomeBenefit || plan.maxMonthlyBenefit)}/mo for{' '}
                        {plan.coverageDurationMonths || plan.durationMonths || 3} months
                      </p>
                    </div>

                    <ul className="mt-5 space-y-2 text-xs text-slate-600">
                      {(plan.features || []).slice(0, 3).map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="leading-tight text-[11px]">{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <Link
                      to={targetLink}
                      className={`w-full flex items-center justify-center py-2.5 rounded-xl text-xs font-semibold transition ${
                        plan.recommended
                          ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      }`}
                    >
                      {user ? 'Subscribe in Dashboard' : `Choose ${plan.name.split(' ')[0]}`}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* CTA Box */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white text-center relative overflow-hidden shadow-xl">
          <div className="max-w-2xl mx-auto relative z-10 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to secure your financial continuity?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Activate peace of mind with tailored monthly micro-premiums, automated underwriting, and guaranteed salary continuity.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/register"
                className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs rounded-xl shadow-md transition"
              >
                Enroll Now
              </Link>
              <Link
                to="/plans"
                className="px-6 py-3 bg-indigo-600/80 hover:bg-indigo-600 text-white font-semibold text-xs rounded-xl transition border border-indigo-400/40"
              >
                Compare All Plans
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
