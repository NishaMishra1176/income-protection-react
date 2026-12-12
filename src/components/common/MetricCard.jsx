import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export const MetricCard = ({
  title,
  value,
  subtext,
  subtitle,
  icon: Icon,
  accentColor,
  color,
  badge,
  change,
  trend,
}) => {
  const resolvedColor = accentColor || color || 'indigo';
  const resolvedSubtitle = subtext || subtitle;
  const resolvedBadge = badge || change;

  const iconBgMap = {
    navy: 'bg-slate-900 text-white ring-slate-900/10',
    slate: 'bg-slate-100 text-slate-700 ring-slate-200/80',
    teal: 'bg-teal-50 text-teal-600 ring-teal-200/80',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80',
    amber: 'bg-amber-50 text-amber-600 ring-amber-200/80',
    indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-200/80',
    rose: 'bg-rose-50 text-rose-600 ring-rose-200/80',
  };

  const badgeTone =
    trend === 'up'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
      : trend === 'down'
      ? 'bg-rose-50 text-rose-700 border-rose-200/80'
      : 'bg-slate-100 text-slate-700 border-slate-200/80';

  return (
    <div className="group bg-white rounded-2xl p-5 border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_10px_28px_-10px_rgba(15,23,42,0.1)] hover:border-slate-300/80 transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider leading-tight">
          {title}
        </span>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl ring-1 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${
              iconBgMap[resolvedColor] || iconBgMap.indigo
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="flex items-baseline flex-wrap gap-2">
          <span className="text-2xl lg:text-[1.75rem] font-extrabold text-slate-900 tracking-tight tabular-nums leading-none">
            {value}
          </span>
          {resolvedBadge && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeTone}`}
            >
              {trend === 'up' && <TrendingUp className="w-3 h-3" />}
              {trend === 'down' && <TrendingDown className="w-3 h-3" />}
              <span>{resolvedBadge}</span>
            </span>
          )}
        </div>
        {resolvedSubtitle && (
          <p className="text-xs text-slate-500 mt-2 font-medium leading-snug">
            {resolvedSubtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export default MetricCard;
