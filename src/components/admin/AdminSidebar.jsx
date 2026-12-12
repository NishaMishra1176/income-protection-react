import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  Layers,
  Users,
  FileCheck2,
  Receipt,
  LogOut,
  X,
  ExternalLink,
  Crown,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminSidebar = ({ mobileOpen, setMobileOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Executive Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Manage Policies', path: '/admin/policies', icon: Layers },
    { label: 'Registered Users', path: '/admin/users', icon: Users },
    { label: 'Claims Adjudication', path: '/admin/claims', icon: FileCheck2 },
    { label: 'Billing & Ledger', path: '/admin/billing', icon: Receipt },
  ];

  const content = (
    <div className="flex flex-col h-full bg-[#0b1120] text-slate-100 border-r border-slate-800/90">
      {/* Brand Header */}
      <div className="h-[72px] px-5 border-b border-slate-800/80 flex items-center justify-between">
        <Link to="/admin/dashboard" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
            <Crown className="w-5 h-5 text-amber-300" />
          </div>
          <div className="leading-none">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-white">
                coverly
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30 uppercase tracking-wide">
                Admin
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-400 block mt-1">
              Executive Console
            </span>
          </div>
        </Link>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 md:hidden transition"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Admin Privilege Banner */}
      <div className="px-3.5 py-2.5 mx-3.5 mt-4 rounded-xl bg-indigo-950/60 border border-indigo-500/25 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs">
          <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="font-semibold text-indigo-200">ROLE_ADMIN Active</span>
        </div>
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Platform Control
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin/dashboard'}
              onClick={() => setMobileOpen && setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}

        <div className="pt-6 px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Role Switcher
        </div>
        <Link
          to="/user/dashboard"
          onClick={() => setMobileOpen && setMobileOpen(false)}
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
        >
          <span className="flex items-center gap-2.5">
            <ExternalLink className="w-4 h-4 text-indigo-400" />
            <span>Switch to Member View</span>
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
        </Link>
      </div>

      {/* Bottom Profile and Sign Out */}
      <div className="p-3.5 border-t border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
              {user?.username ? user.username[0].toUpperCase() : 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {user?.username || 'Administrator'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {user?.email || 'admin@incomeprotection.com'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 rounded-lg transition cursor-pointer"
            title="Log out from Admin Console"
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
      <aside className="hidden md:block w-[264px] h-screen fixed inset-y-0 left-0 z-30">
        {content}
      </aside>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full z-10 shadow-2xl animate-slide-right">
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
