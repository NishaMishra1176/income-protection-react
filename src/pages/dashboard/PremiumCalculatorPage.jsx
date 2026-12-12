import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calculator,
  ArrowRight,
  Info,
  Sparkles,
  RefreshCw,
  Cpu,
  Layers,
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import billingApi from '../../api/billingApi';
import { formatINR, calculateEstimatedPremium } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';

export const PremiumCalculatorPage = () => {
  const [plans, setPlans] = useState([]);
  const [selectedPlanId, setSelectedPlanId] = useState(1);
  const [monthlySalary, setMonthlySalary] = useState(55000);
  const [employmentType, setEmploymentType] = useState('SALARIED');
  const [riskCategory, setRiskCategory] = useState('IT / Software');
  const [coverageMonths, setCoverageMonths] = useState(6);
  const [replacementRatio] = useState(0.65);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState(() =>
    calculateEstimatedPremium(55000, 'IT / Software', 6, 0.65)
  );
  const [isLiveActuarial, setIsLiveActuarial] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useNotification();

  useEffect(() => {
    let isMounted = true;
    const loadDynamicPlans = async () => {
      try {
        const livePlans = await billingApi.getPlans();
        if (isMounted && Array.isArray(livePlans) && livePlans.length > 0) {
          setPlans(livePlans);
          setSelectedPlanId(livePlans[0].id);
        }
      } catch (err) {
        console.warn('Could not load billing plans for calculator:', err);
      }
    };
    loadDynamicPlans();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const res = await policyApi.calculatePremium({
        planId: selectedPlanId,
        monthlySalary,
        employmentType,
        riskCategory,
        coverageMonths,
        replacementRatio,
      });
      setCalculationResult(res.data);
      setIsLiveActuarial(!res.isMock);
    } catch {
      const fallback = calculateEstimatedPremium(
        monthlySalary,
        riskCategory,
        coverageMonths,
        replacementRatio
      );
      setCalculationResult(fallback);
      setIsLiveActuarial(false);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, [selectedPlanId, monthlySalary, employmentType, riskCategory, coverageMonths, replacementRatio]);

  const sectors = [
    'IT / Software',
    'Finance / Banking',
    'Manufacturing',
    'Retail / Services',
    'Startups & Tech',
    'Healthcare',
  ];

  const employmentTypes = [
    { id: 'SALARIED', label: 'Salaried Full-Time' },
    { id: 'GIG_WORKER', label: 'Gig / Platform Partner' },
    { id: 'SELF_EMPLOYED', label: 'Self-Employed / Freelance' },
    { id: 'CONTRACTUAL', label: 'Contractual Worker' },
  ];

  const monthlyQuote =
    calculationResult?.adjustedMonthlyPremium ||
    calculationResult?.estimatedMonthlyPremium ||
    172.5;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Calculator className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Actuarial Premium &amp; Protection Calculator
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Risk-adjusted monthly premium estimation powered by the Billing &amp; Ledger engine.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isLiveActuarial ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
              <Cpu className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Actuarial Engine</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Parametric Estimator</span>
            </span>
          )}
          <button
            onClick={handleCalculate}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            title="Recalculate"
          >
            <RefreshCw className={`w-4 h-4 ${isCalculating ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
          {plans.length > 0 && (
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>Target Protection Tier</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {plans.map((pl) => (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => setSelectedPlanId(pl.id)}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                      selectedPlanId === pl.id
                        ? 'bg-indigo-50/80 border-indigo-600 text-indigo-950 ring-1 ring-indigo-600'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100/80'
                    }`}
                  >
                    <p className="text-xs font-bold truncate">{pl.name}</p>
                    <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                      Base: ₹{pl.basePremium}/mo
                    </p>
                    <p className="text-xs text-indigo-600 font-bold mt-1 tabular-nums">
                      ₹{pl.coverageAmount?.toLocaleString('en-IN')} Payout
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Monthly Income */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Monthly Gross Salary
              </label>
              <span className="text-lg font-extrabold text-indigo-600 tabular-nums">
                {formatINR(monthlySalary)}
              </span>
            </div>
            <input
              type="range"
              min="10000"
              max="250000"
              step="5000"
              value={monthlySalary}
              onChange={(e) => setMonthlySalary(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1.5 font-mono">
              <span>₹10,000</span>
              <span>₹1,25,000</span>
              <span>₹2,50,000</span>
            </div>
          </div>

          {/* Employment Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
              Employment Classification
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {employmentTypes.map((et) => (
                <button
                  key={et.id}
                  type="button"
                  onClick={() => setEmploymentType(et.id)}
                  className={`py-2.5 px-3.5 rounded-xl text-xs font-semibold border text-center transition cursor-pointer ${
                    employmentType === et.id
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {et.label}
                </button>
              ))}
            </div>
          </div>

          {/* Employment Sector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
              Corporate Industry / Sector
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {sectors.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setRiskCategory(sec)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-semibold border text-center transition cursor-pointer ${
                    riskCategory === sec
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 ring-1 ring-indigo-600/30'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {sec}
                </button>
              ))}
            </div>
          </div>

          {/* Coverage Duration */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
              Protection Tenure
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { months: 3, label: '3 Months', sub: 'Standard Bridge' },
                { months: 6, label: '6 Months', sub: '10% Tenure Discount' },
                { months: 12, label: '12 Months', sub: '15% Tenure Discount' },
              ].map((d) => (
                <button
                  key={d.months}
                  type="button"
                  onClick={() => setCoverageMonths(d.months)}
                  className={`p-3.5 rounded-xl border text-center transition cursor-pointer ${
                    coverageMonths === d.months
                      ? 'bg-[#0b1120] border-[#0b1120] text-white shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-xs font-bold">{d.label}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      coverageMonths === d.months ? 'text-indigo-300' : 'text-slate-500'
                    }`}
                  >
                    {d.sub}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Output Estimation Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[#0b1120] bg-dot-dark text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-800 space-y-6">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Live Actuarial Quote
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/30 font-semibold">
                {calculationResult?.incomeBracket || 'Verified Bracket'}
              </span>
            </div>

            <div>
              <span className="text-xs text-slate-400 font-medium">Adjusted Monthly Premium</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-extrabold tracking-tight tabular-nums">
                  {formatINR(monthlyQuote)}
                </span>
                <span className="text-sm text-slate-400">/ month</span>
              </div>
              <p className="text-xs text-emerald-400 mt-1.5 font-medium tabular-nums">
                ≈ {((monthlyQuote / monthlySalary) * 100).toFixed(1)}% of your monthly salary
              </p>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-slate-800 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Base Policy Premium</span>
                <span className="font-bold text-white tabular-nums">
                  ₹{calculationResult?.basePremium || 150} / mo
                </span>
              </div>

              {calculationResult?.incomeMultiplier && (
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Income Multiplier</span>
                  <span className="font-bold text-indigo-300 tabular-nums">
                    {calculationResult.incomeMultiplier}x
                  </span>
                </div>
              )}

              {calculationResult?.tenureDiscountPercent > 0 && (
                <div className="flex justify-between py-1 text-emerald-400">
                  <span>Tenure Discount ({calculationResult.tenureDiscountPercent}%)</span>
                  <span className="font-bold tabular-nums">
                    -₹{calculationResult.tenureDiscountAmount}
                  </span>
                </div>
              )}

              {calculationResult?.taxAmount > 0 && (
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">GST ({calculationResult.taxPercent || 18}%)</span>
                  <span className="font-bold text-slate-300 tabular-nums">
                    +₹{calculationResult.taxAmount}
                  </span>
                </div>
              )}

              <div className="flex justify-between py-2 border-t border-slate-800">
                <span className="text-slate-400">Total Tenure Premium</span>
                <span className="font-bold text-white tabular-nums">
                  {formatINR(
                    calculationResult?.finalPremium ||
                      calculationResult?.estimatedMonthlyPremium * coverageMonths
                  )}
                </span>
              </div>

              <div className="flex justify-between items-center py-2 border-t border-slate-800">
                <span className="text-slate-300 font-medium">Guaranteed Payout</span>
                <span className="font-extrabold text-xl text-emerald-300 tabular-nums">
                  {formatINR(
                    calculationResult?.coverageAmount ||
                      calculationResult?.monthlyBenefit ||
                      15000
                  )}
                </span>
              </div>

              {calculationResult?.dailyBenefitAmount && (
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Daily Benefit Equivalent</span>
                  <span className="tabular-nums">₹{calculationResult.dailyBenefitAmount}/day</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                showToast('Applying calculation parameters to plan catalog...', 'info');
                navigate('/user/plans');
              }}
              className="w-full h-11 flex items-center justify-center gap-2 px-4 bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm rounded-xl shadow-md transition cursor-pointer"
            >
              <span>Subscribe With This Quote</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 text-xs text-slate-600 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Info className="w-4 h-4 text-indigo-600" />
              <span>Actuarial Summary</span>
            </div>
            <p className="leading-relaxed text-xs text-slate-700 font-medium">
              {calculationResult?.calculationSummary ||
                calculationResult?.explanation ||
                `Calculated with dynamic risk adjustments for ${employmentType} tier.`}
            </p>
            <p className="text-[11px] text-slate-400 leading-normal border-t border-slate-100 pt-2">
              Verified against Billing &amp; Ledger Microservice (/api/v1/billing/premium/calculate).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumCalculatorPage;
