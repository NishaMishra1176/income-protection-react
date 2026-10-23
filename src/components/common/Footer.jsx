import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Server, Lock, Award } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <span className="text-white text-base font-bold font-sans tracking-tight">
                coverly
              </span>
              <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-800 px-2 py-0.5 rounded-full font-mono">
                MCA Academic Project
              </span>
            </div>
            <p className="text-slate-400 max-w-md leading-relaxed text-xs">
              A modern micro-insurance and income protection platform architecture designed to provide temporary salary continuity to private-sector salaried employees during involuntary corporate restructuring, downsizing, and layoffs.
            </p>
            <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-2">
              <span className="flex items-center gap-1">
                <Server className="w-3.5 h-3.5 text-indigo-400" /> Spring Boot Microservices
              </span>
              <span className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-teal-400" /> Gateway & JWT Auth
              </span>
              <span className="flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-400" /> MCA Capstone
              </span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="hover:text-white transition">Platform Overview</Link></li>
              <li><Link to="/about" className="hover:text-white transition">Project Architecture</Link></li>
              <li><Link to="/plans" className="hover:text-white transition">Insurance Plans</Link></li>
              <li><Link to="/calculator" className="hover:text-white transition">Premium Calculator</Link></li>
            </ul>
          </div>

          {/* Account & Services */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">Services Integration</h4>
            <ul className="space-y-2">
              <li><span className="text-slate-300">API Gateway</span> (Port 8080)</li>
              <li><span className="text-slate-300">User & Policy Service</span> (Port 8081)</li>
              <li><span className="text-slate-300">Billing & Ledger Service</span> (Port 8082)</li>
              <li><span className="text-slate-300">Claims & AI Service</span> (Port 8083)</li>
              <li><span className="text-slate-300">Notification Service</span> (Port 8084)</li>
            </ul>
          </div>
        </div>

        {/* Academic Prototype Notice Bar */}
        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} Coverly Income Protection Platform. MCA Academic Project Demonstration.</p>
          <p className="text-slate-400 font-mono text-[10px]">
            Notice: Not a registered insurance company. Simulated micro-insurance workflow.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
