import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Menu, ShieldCheck, ChevronRight, LogOut, Crown } from 'lucide-react';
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
          <Link to="/admin/dashboard" className="text-slate-400 hover:text-slate-600 font-medium hidden sm:inline">
            Admin Console
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />
          <span className="font-bold text-slate-800 text-sm">{currentTitle}</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Microservices Health / Indicator */}
        <DemoModeBadge />

        {/* Admin Badge */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
          <Crown className="w-3.5 h-3.5 text-indigo-600" />
          <span>ROLE_ADMIN</span>
        </div>

        {/* User Identity */}
        <div className="flex items-center gap-2 p-1 pl-2.5 rounded-xl border border-slate-200/80 bg-slate-50">
          <span className="text-xs font-bold text-slate-800 hidden md:inline">
            {user?.username || 'admin'}
          </span>
          <button
            onClick={handleLogout}
            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition"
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
