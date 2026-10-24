import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, ArrowRight, Info, ShieldCheck, Sparkles, RefreshCw } from 'lucide-react';
import policyApi from '../../api/policyApi';
import { formatINR, calculateEstimatedPremium } from '../../utils/formatters';
import { useNotification } from '../../context/NotificationContext';

export const PremiumCalculatorPage = () => {
  const [monthlySalary, setMonthlySalary] = useState(65000);
  const [riskCategory, setRiskCategory] = useState('IT / Software');
  const [coverageMonths, setCoverageMonths] = useState(3);
  const [replacementRatio, setReplacementRatio] = useState(0.65);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState(null);
  const [isMockCalculation, setIsMockCalculation] = useState(true);

  const navigate = useNavigate();
  const { showToast } = useNotification();

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const res = await policyApi.calculatePremium({
        monthlySalary,
        riskCategory,
        coverageMonths,
        replacementRatio,
      });
      setCalculationResult(res.data);
      setIsMockCalculation(res.isMock);
    } catch {
      const fallback = calculateEstimatedPremium(monthlySalary, riskCategory, coverageMonths, replacementRatio);
      setCalculationResult(fallback);
      setIsMockCalculation(true);
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, [monthlySalary, riskCategory, coverageMonths, replacementRatio]);

  const sectors = [
    'IT / Software',
    'Finance / Banking',
    'Manufacturing',
    'Retail / Services',
    'Startups & Tech',
    'Healthcare',
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">Estimator Engine</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Premium & Protection Calculator</h1>
        <p className="text-xs text-slate-500 mt-1">
          Simulate monthly contributions and guaranteed payout benefits tailored to your salary and sector.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            Income Protection Parameters
          </h2>

          {/* Monthly Income */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700">Monthly Gross Salary</label>
              <span className="text-base font-extrabold text-indigo-600">{formatINR(monthlySalary)}</span>
            </div>
            <input
              type="range"
              min="20000"
              max="250000"
              step="5000"
              value={monthlySalary}
              onChange={(e) => setMonthlySalary(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>₹20,000</span>
              <span>₹1,25,000</span>
              <span>₹2,50,000</span>
            </div>
          </div>

          {/* Employment Sector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">Corporate Industry / Sector</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {sectors.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setRiskCategory(sec)}
                  className={`p-2.5 rounded-xl text-xs font-medium border text-center transition ${
                    riskCategory === sec
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 font-bold shadow-xs'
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
            <label className="block text-xs font-bold text-slate-700 mb-2">Desired Payout Duration</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { months: 3, label: '3 Months', sub: 'Standard Bridge' },
                { months: 6, label: '6 Months', sub: 'Extended Buffer' },
                { months: 9, label: '9 Months', sub: 'Comprehensive' },
              ].map((d) => (
                <button
                  key={d.months}
                  type="button"
                  onClick={() => setCoverageMonths(d.months)}
                  className={`p-3 rounded-xl border text-center transition ${
                    coverageMonths === d.months
                      ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <p className="text-xs font-bold">{d.label}</p>
                  <p className={`text-[10px] mt-0.5 ${coverageMonths === d.months ? 'text-indigo-300' : 'text-slate-400'}`}>
                    {d.sub}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Replacement Ratio */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Salary Replacement Percentage: <strong className="text-slate-900">{Math.round(replacementRatio * 100)}%</strong>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { ratio: 0.5, label: '50% of Salary' },
                { ratio: 0.65, label: '65% of Salary' },
                { ratio: 0.75, label: '75% of Salary' },
              ].map((r) => (
                <button
                  key={r.ratio}
                  type="button"
                  onClick={() => setReplacementRatio(r.ratio)}
                  className={`p-2 rounded-xl text-xs font-semibold border transition ${
                    replacementRatio === r.ratio
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Output Estimation Column */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-indigo-900/60">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Estimated Safety Net
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-900/80 text-indigo-300 border border-indigo-700/80 font-medium">
                Parametric Risk Model
              </span>
            </div>

            {/* Estimated Premium */}
            <div>
              <span className="text-xs text-slate-300">Estimated Monthly Premium</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-extrabold tracking-tight">
                  {formatINR(calculationResult?.estimatedMonthlyPremium || 599)}
                </span>
                <span className="text-xs text-slate-400">/ month</span>
              </div>
              <p className="text-[11px] text-emerald-400 mt-1">
                ≈ {(( (calculationResult?.estimatedMonthlyPremium || 599) / monthlySalary ) * 100).toFixed(1)}% of your monthly gross income
              </p>
            </div>

            {/* Benefit Details */}
            <div className="space-y-3 pt-2 border-t border-indigo-900/60 text-xs">
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Monthly Payout Benefit</span>
                <span className="font-bold text-white">
                  {formatINR(calculationResult?.monthlyBenefit || Math.round(monthlySalary * replacementRatio))} / mo
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Benefit Duration</span>
                <span className="font-bold text-white">{coverageMonths} Months</span>
              </div>
              <div className="flex justify-between py-1 border-t border-indigo-900/60 pt-2">
                <span className="text-slate-400">Total Guaranteed Pool</span>
                <span className="font-extrabold text-lg text-emerald-300">
                  {formatINR(calculationResult?.totalCoverage || Math.round(monthlySalary * replacementRatio * coverageMonths))}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                showToast('Plan selection applied! Select your desired plan tier below.', 'info');
                navigate('/dashboard/plans');
              }}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs rounded-xl shadow-md transition"
            >
              <span>Enroll With These Coverage Settings</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Explanation Box */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 text-xs text-slate-600 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Info className="w-4 h-4 text-indigo-600" />
              <span>Calculation Logic & Transparency</span>
            </div>
            <p className="leading-relaxed text-[11px]">
              {calculationResult?.explanation ||
                `Calculated with a ${Math.round(replacementRatio * 100)}% monthly income replacement for ${coverageMonths} months across ${riskCategory} sector risk weight.`}
            </p>
            <p className="text-[10px] text-slate-400 leading-normal border-t border-slate-100 pt-2">
              Actuarial Estimation Standard: This calculator projects monthly premiums based on declared sector volatility index, coverage period, and income replacement ratios. Actual issued policy premiums reflect verified salary documentation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumCalculatorPage;
