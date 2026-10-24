import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <span className="text-white text-base font-extrabold font-sans tracking-tight">
                coverly
              </span>
              <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-800/80 px-2 py-0.5 rounded-full font-semibold">
                InsurTech
              </span>
            </div>
            <p className="text-slate-400 max-w-sm leading-relaxed text-xs">
              Next-generation income protection and salary continuity infrastructure for private-sector corporate professionals facing involuntary restructuring and layoffs.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-2">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-teal-400" />
                <span>256-Bit TLS Bank Encryption</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Escrow Solvency Monitored</span>
              </span>
            </div>
          </div>

          {/* Solutions */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Protection Plans</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/plans" className="hover:text-white transition">Starter Shield (₹25k/mo)</Link></li>
              <li><Link to="/plans" className="hover:text-white transition">Plus Guard (₹50k/mo)</Link></li>
              <li><Link to="/plans" className="hover:text-white transition">Executive Safety (₹80k/mo)</Link></li>
              <li><Link to="/calculator" className="hover:text-white transition">Premium Estimator</Link></li>
            </ul>
          </div>

          {/* Platform */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 text-slate-400">
              <li><Link to="/about" className="hover:text-white transition">About Coverly</Link></li>
              <li><Link to="/about" className="hover:text-white transition">Engineering Architecture</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Claim Center</Link></li>
              <li><Link to="/about" className="hover:text-white transition">Trust & Security</Link></li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Compliance</h4>
            <ul className="space-y-2 text-slate-400">
              <li><span className="hover:text-slate-300 cursor-pointer">Terms of Coverage</span></li>
              <li><span className="hover:text-slate-300 cursor-pointer">Privacy Notice</span></li>
              <li><span className="hover:text-slate-300 cursor-pointer">Grievance Redressal</span></li>
              <li><span className="hover:text-slate-300 cursor-pointer">Solvency Disclosures</span></li>
            </ul>
          </div>
        </div>

        {/* Corporate Legal Note Bar */}
        <div className="mt-12 pt-6 border-t border-slate-900/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} Coverly Technologies Inc. All rights reserved.</p>
          <p className="text-slate-500 text-[10px] text-center sm:text-right max-w-lg leading-relaxed">
            Coverly parametric salary protection products are underwritten in partnership with licensed general insurance carriers. Capital reserves held in segregated escrow accounts.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
