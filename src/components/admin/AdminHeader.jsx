import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Menu, ChevronRight, LogOut, Crown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DemoModeBadge from '../common/DemoModeBadge';

export const AdminHeader = ({ setMobileOpen }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const routeTitles = {
    '/admin/dashboard': 'Executive Overview',
    '/admin/policies': 'Manage Insurance Policies',
    '/admin/users': 'Registered User Accounts',
    '/admin/claims': 'Claims Adjudication & Review',
    '/admin/billing': 'Billing, Premium & Solvency Ledger',
  };

  const currentTitle = routeTitles[location.pathname] || 'Administration';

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
            to="/admin/dashboard"
            className="text-slate-400 hover:text-slate-700 font-medium hidden sm:inline transition"
          >
            Admin Console
          </Link>
          <ChevronRight className="w-4 h-4 text-slate-300 hidden sm:inline shrink-0" />
          <span className="font-bold text-slate-900 truncate">{currentTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <DemoModeBadge />

        <div className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs font-semibold">
          <Crown className="w-3.5 h-3.5 text-indigo-600" />
          <span>ROLE_ADMIN</span>
        </div>

        <div className="flex items-center gap-2 p-1 pl-3 rounded-xl border border-slate-200/80 bg-slate-50/80">
          <span className="text-xs font-bold text-slate-800 hidden md:inline">
            {user?.username || 'admin'}
          </span>
          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
