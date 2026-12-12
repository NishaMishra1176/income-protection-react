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
    { label: 'Overview', path: '/user/dashboard', icon: LayoutDashboard },
    { label: 'Browse Policies', path: '/user/plans', icon: Layers, badge: 'Plans' },
    { label: 'My Policies', path: '/user/policies', icon: FileText },
    { label: 'My Claims', path: '/user/claims', icon: Clock },
    { label: 'Premium Calculator', path: '/user/calculator', icon: Calculator },
    { label: 'Billing & Ledger', path: '/user/billing', icon: CreditCard },
    { label: 'Support Center', path: '/user/support', icon: Headset },
    { label: 'Profile & Security', path: '/user/profile', icon: User },
  ];

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80">
      {/* Brand Header */}
      <div className="h-[72px] px-5 border-b border-slate-100 flex items-center justify-between">
        <Link to="/user/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-[#0b1120] flex items-center justify-center text-white shadow-xs group-hover:bg-indigo-600 transition-colors">
            <ShieldCheck className="w-5 h-5 text-indigo-300 group-hover:text-white transition-colors" />
          </div>
          <div className="leading-none">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-slate-900">
                coverly
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold border border-indigo-200/70 uppercase tracking-wide">
                Member
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-400 block mt-1">
              Income Protection
            </span>
          </div>
        </Link>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 md:hidden transition"
            aria-label="Close Sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav Items */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Member Workspace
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
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#0b1120] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-indigo-300' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        isActive
                          ? 'bg-indigo-500/30 text-indigo-200'
                          : 'bg-indigo-50 text-indigo-700 border border-indigo-200/70'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        {isAdmin && (
          <>
            <div className="pt-6 px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Admin Switcher
            </div>
            <div className="space-y-1.5">
              <Link
                to="/admin/policies"
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200/70 transition"
              >
                <span className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span>Manage Policies</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-indigo-500" />
              </Link>
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileOpen && setMobileOpen(false)}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <span className="flex items-center gap-2.5">
                  <Crown className="w-4 h-4 text-slate-400" />
                  <span>Admin Console</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Bottom Profile and Sign Out */}
      <div className="p-3.5 border-t border-slate-100 bg-slate-50/60">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-200/70 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
              {user?.firstName
                ? user.firstName[0].toUpperCase()
                : user?.username
                ? user.username[0].toUpperCase()
                : 'M'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user?.firstName
                  ? `${user.firstName} ${user.lastName || ''}`
                  : user?.username || 'Member Account'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {user?.email || 'Verified Member'}
              </p>
            </div>
          </div>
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
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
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
