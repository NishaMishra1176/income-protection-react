import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Menu, ChevronRight, LogOut, UserCheck } from 'lucide-react';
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
    '/user/profile': 'Member Profile & Security',
  };

  const currentTitle = routeTitles[location.pathname] || 'Member Portal';

  return (
    <header className="sticky top-0 z-20 h-[72px] bg-white/85 backdrop-blur-xl border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 md:hidden transition"
          aria-label="Open Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <Link
            to="/user/dashboard"
            className="text-slate-400 hover:text-slate-700 font-medium hidden sm:inline transition"
          >
            Member Area
          </Link>
          <ChevronRight className="w-4 h-4 text-slate-300 hidden sm:inline shrink-0" />
          <span className="font-bold text-slate-900 truncate">{currentTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <DemoModeBadge />

        <div className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Active Member</span>
        </div>

        <div className="flex items-center gap-2 p-1 pl-3 rounded-xl border border-slate-200/80 bg-slate-50/80">
          <Link
            to="/user/profile"
            className="text-xs font-bold text-slate-800 hover:text-indigo-600 transition truncate max-w-[120px]"
          >
            {user?.firstName || user?.username || 'Member'}
          </Link>
          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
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
