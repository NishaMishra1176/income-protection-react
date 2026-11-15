import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Menu, ShieldCheck, ChevronRight, LogOut, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DemoModeBadge from '../common/DemoModeBadge';

export const UserHeader = ({ setMobileOpen }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const routeTitles = {
    '/user/dashboard': 'Member Dashboard',
    '/user/plans': 'Browse Insurance Plans',
    '/user/policies': 'My Subscribed Policies',
    '/user/claims': 'My Claims',
    '/user/submit-claim': 'File Income Loss Claim',
    '/user/calculator': 'Premium Calculator',
    '/user/billing': 'Billing & Payment Ledger',
    '/user/support': 'Customer Support',
    '/user/profile': 'Member Profile & Settings',
  };

  const currentTitle = routeTitles[location.pathname] || 'Member Portal';

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile hamburger & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs">
          <Link to="/user/dashboard" className="text-slate-400 hover:text-slate-600 font-medium hidden sm:inline">
            Member Area
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />
          <span className="font-bold text-slate-800 text-sm">{currentTitle}</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* System Telemetry */}
        <DemoModeBadge />

        {/* Member Status Badge */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Active Member</span>
        </div>

        {/* User Identity & Logout */}
        <div className="flex items-center gap-2 p-1 pl-2.5 rounded-xl border border-slate-200/80 bg-slate-50">
          <Link to="/user/profile" className="text-xs font-bold text-slate-800 hover:text-indigo-600 transition truncate max-w-[120px]">
            {user?.firstName || user?.username || 'Member'}
          </Link>
          <button
            onClick={handleLogout}
            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default UserHeader;
