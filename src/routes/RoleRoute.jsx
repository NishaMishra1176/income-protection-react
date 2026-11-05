import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * RoleRoute: Guards routes by checking authentication and specific role requirement.
 * - If not authenticated: redirects to /login.
 * - If user lacks requiredRole: shows a clean unauthorized screen with a button to their rightful dashboard.
 */
export const RoleRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, isAdmin, isUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label="Validating security credentials..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole === 'ROLE_ADMIN' && !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 p-8 text-center shadow-xl space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Access Restricted</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              This section is reserved for platform administrators with <span className="font-bold text-slate-700">ROLE_ADMIN</span> privileges. Your current account does not have access to this module.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/user/dashboard"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition shadow-sm w-full"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Member Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (requiredRole === 'ROLE_USER' && !isUser && !isAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

/**
 * DashboardRedirect: Smart root redirector for /dashboard
 */
export const DashboardRedirect = () => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label="Redirecting to your dashboard..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Priority to ROLE_ADMIN if user possesses both ROLE_USER and ROLE_ADMIN
  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Navigate to="/user/dashboard" replace />;
};

export default RoleRoute;
