import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, CheckCircle2, ArrowUpRight } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#0b1120] text-slate-400 border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Col */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="text-white text-xl font-extrabold tracking-tight">
                coverly
              </span>
              <span className="text-[11px] bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 px-2.5 py-0.5 rounded-full font-semibold">
                InsurTech
              </span>
            </div>
            <p className="text-slate-400 max-w-sm leading-relaxed text-sm">
              Next-generation income protection and salary continuity infrastructure for private-sector professionals facing involuntary restructuring and layoffs.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <Lock className="w-3.5 h-3.5 text-teal-400" />
                <span>256-Bit TLS Encryption</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Escrow Solvency Monitored</span>
              </span>
            </div>
          </div>

          {/* Solutions */}
          <div className="md:col-span-2 space-y-3.5">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Protection</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/plans" className="hover:text-white transition">Starter Shield</Link></li>
              <li><Link to="/plans" className="hover:text-white transition">Plus Guard</Link></li>
              <li><Link to="/plans" className="hover:text-white transition">Executive Safety</Link></li>
              <li><Link to="/calculator" className="hover:text-white transition inline-flex items-center gap-1">Premium Estimator <ArrowUpRight className="w-3 h-3" /></Link></li>
            </ul>
          </div>

          {/* Platform */}
          <div className="md:col-span-2 space-y-3.5">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-white transition">About Coverly</Link></li>
              <li><Link to="/about" className="hover:text-white transition">Architecture</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Claim Center</Link></li>
              <li><Link to="/register" className="hover:text-white transition">Create Account</Link></li>
            </ul>
          </div>

          {/* Legal & Compliance */}
          <div className="md:col-span-3 space-y-3.5">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Trust & Compliance</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link to="/plans" className="hover:text-white transition">Coverage Guidelines</Link></li>
              <li><Link to="/about" className="hover:text-white transition">Segregated Escrow Reserves</Link></li>
              <li><Link to="/about" className="hover:text-white transition">OCR & Claims Adjudication</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Member Portal Access</Link></li>
            </ul>
          </div>
        </div>

        {/* Corporate Legal Note Bar */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Coverly Technologies Inc. All rights reserved.</p>
          <p className="text-slate-500 text-xs text-center sm:text-right max-w-xl leading-relaxed">
            Parametric salary protection products are underwritten in partnership with licensed general insurance carriers. Capital reserves are held in segregated escrow accounts.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
