import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Layers,
  FileText,
  Clock,
  Calculator,
  CreditCard,
  User,
  Headset,
  LogOut,
  X,
  ExternalLink,
  Crown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UserSidebar = ({ mobileOpen, setMobileOpen }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard Overview', path: '/user/dashboard', icon: LayoutDashboard },
    { label: 'Browse Policies', path: '/user/plans', icon: Layers, highlight: true },
    { label: 'My Subscribed Policies', path: '/user/policies', icon: FileText },
    { label: 'My Claims', path: '/user/claims', icon: Clock },
    { label: 'Premium Calculator', path: '/user/calculator', icon: Calculator },
    { label: 'Billing & Payments', path: '/user/billing', icon: CreditCard },
    { label: 'Customer Support', path: '/user/support', icon: Headset },
    { label: 'My Profile', path: '/user/profile', icon: User },
  ];

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-slate-100 flex items-center justify-between">
        <Link to="/user/dashboard" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-slate-900 block leading-tight font-sans">
                coverly
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 uppercase">
                Member
              </span>
            </div>
            <span className="text-[9px] font-semibold text-slate-400 block tracking-wide">
              Income Protection Platform
            </span>
          </div>
        </Link>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 md:hidden"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Items */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Member Services
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/user/dashboard'}
              onClick={() => setMobileOpen && setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : item.highlight
                    ? 'text-indigo-600 bg-indigo-50/70 hover:bg-indigo-100/70'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {item.highlight && (
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-md font-bold bg-indigo-200/80 text-indigo-800">
                  PLANS
                </span>
              )}
            </NavLink>
          );
        })}

        {/* If user also has ROLE_ADMIN, show switcher */}
        {isAdmin && (
          <>
            <div className="pt-6 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Admin Access
            </div>
            <div className="space-y-1">
              <Link
                to="/admin/policies"
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition"
              >
                <span className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>Create / Manage Policies</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
              </Link>
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <span className="flex items-center gap-2">
                  <Crown className="w-3.5 h-3.5 text-slate-400" />
                  <span>Admin Dashboard</span>
                </span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Bottom Profile and Sign Out */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
              {user?.firstName ? user.firstName[0] : user?.username ? user.username[0].toUpperCase() : 'M'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : user?.username || 'Member Account'}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {user?.email || 'Verified Member'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-64 h-screen fixed inset-y-0 left-0 z-30">
        {content}
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white z-10 shadow-2xl animate-slide-right">
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export default UserSidebar;
