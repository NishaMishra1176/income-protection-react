import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Menu, Bell, ShieldCheck, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DemoModeBadge from '../common/DemoModeBadge';

export const DashboardHeader = ({ setMobileOpen }) => {
  const location = useLocation();
  const { user } = useAuth();

  // Route title mapping
  const routeTitles = {
    '/dashboard': 'Dashboard Overview',
    '/dashboard/profile': 'User Profile',
    '/dashboard/eligibility': 'Income & Eligibility Verification',
    '/dashboard/calculator': 'Premium Calculator',
    '/dashboard/plans': 'Available Insurance Plans',
    '/dashboard/policies': 'My Policies & Certificates',
    '/dashboard/submit-claim': 'Submit Income Protection Claim',
    '/dashboard/claims': 'Claim History & Details',
    '/dashboard/payments': 'Payment History & Ledger',
    '/dashboard/notifications': 'Notifications & Alerts',
    '/dashboard/settings': 'Settings & Security',
  };

  const currentTitle = routeTitles[location.pathname] || 'Dashboard';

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
          <Link to="/dashboard" className="text-slate-400 hover:text-slate-600 font-medium hidden sm:inline">
            Workspace
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />
          <span className="font-bold text-slate-800 text-sm">{currentTitle}</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Microservices Health / Demo Indicator */}
        <DemoModeBadge />

        {/* Notifications Icon Link */}
        <Link
          to="/dashboard/notifications"
          className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
          aria-label="View notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-600 ring-2 ring-white" />
        </Link>

        {/* User Avatar */}
        <Link
          to="/dashboard/profile"
          className="flex items-center gap-2 p-1 pl-2 rounded-xl border border-slate-200/80 hover:bg-slate-50 transition"
        >
          <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center">
            {user?.firstName ? user.firstName[0] : user?.username ? user.username[0].toUpperCase() : 'U'}
          </div>
          <span className="text-xs font-semibold text-slate-800 hidden lg:inline max-w-[100px] truncate">
            {user?.firstName || user?.username || 'User'}
          </span>
        </Link>
      </div>
    </header>
  );
};

export default DashboardHeader;
