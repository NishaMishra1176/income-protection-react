import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RoleRoute, DashboardRedirect } from './RoleRoute';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import UserLayout from '../layouts/UserLayout';

// Public Pages
import LandingPage from '../pages/public/LandingPage';
import AboutPage from '../pages/public/AboutPage';
import PlansOverviewPage from '../pages/public/PlansOverviewPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import ForgotPasswordPage from '../pages/public/ForgotPasswordPage';
import ResetPasswordPage from '../pages/public/ResetPasswordPage';
import PremiumCalculatorPage from '../pages/dashboard/PremiumCalculatorPage';

// Admin Dashboard Pages
import AdminDashboardOverview from '../pages/admin/AdminDashboardOverview';
import AdminManagePoliciesPage from '../pages/admin/AdminManagePoliciesPage';
import AdminManageUsersPage from '../pages/admin/AdminManageUsersPage';
import AdminManageClaimsPage from '../pages/admin/AdminManageClaimsPage';
import AdminBillingReportsPage from '../pages/admin/AdminBillingReportsPage';

// User Dashboard Pages
import UserDashboardOverview from '../pages/user/UserDashboardOverview';
import UserBrowsePoliciesPage from '../pages/user/UserBrowsePoliciesPage';
import UserMyPoliciesPage from '../pages/user/UserMyPoliciesPage';
import UserClaimsPage from '../pages/user/UserClaimsPage';
import UserSubmitClaimPage from '../pages/user/UserSubmitClaimPage';
import UserBillingPage from '../pages/user/UserBillingPage';
import UserProfilePage from '../pages/user/UserProfilePage';
import UserSupportPage from '../pages/user/UserSupportPage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* ========================================================
          PUBLIC ROUTES
         ======================================================== */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/plans" element={<PlansOverviewPage />} />
        <Route path="/calculator" element={<PremiumCalculatorPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* ========================================================
          INTELLIGENT DASHBOARD REDIRECTOR (/dashboard)
          Role Priority: ROLE_ADMIN -> /admin/dashboard, ROLE_USER -> /user/dashboard
         ======================================================== */}
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/dashboard/profile" element={<Navigate to="/user/profile" replace />} />
      <Route path="/dashboard/plans" element={<Navigate to="/user/plans" replace />} />
      <Route path="/dashboard/policies" element={<Navigate to="/user/policies" replace />} />
      <Route path="/dashboard/claims" element={<Navigate to="/user/claims" replace />} />
      <Route path="/dashboard/submit-claim" element={<Navigate to="/user/submit-claim" replace />} />
      <Route path="/dashboard/payments" element={<Navigate to="/user/billing" replace />} />
      <Route path="/dashboard/calculator" element={<Navigate to="/user/calculator" replace />} />
      <Route path="/dashboard/support" element={<Navigate to="/user/support" replace />} />
      <Route path="/dashboard/settings" element={<Navigate to="/user/profile" replace />} />

      {/* ========================================================
          ADMIN DASHBOARD ROUTES (Guarded by ROLE_ADMIN)
         ======================================================== */}
      <Route
        path="/admin"
        element={
          <RoleRoute requiredRole="ROLE_ADMIN">
            <AdminLayout />
          </RoleRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardOverview />} />
        <Route path="policies" element={<AdminManagePoliciesPage />} />
        <Route path="users" element={<AdminManageUsersPage />} />
        <Route path="claims" element={<AdminManageClaimsPage />} />
        <Route path="billing" element={<AdminBillingReportsPage />} />
      </Route>

      {/* ========================================================
          USER DASHBOARD ROUTES (Guarded by ROLE_USER)
         ======================================================== */}
      <Route
        path="/user"
        element={
          <RoleRoute requiredRole="ROLE_USER">
            <UserLayout />
          </RoleRoute>
        }
      >
        <Route index element={<Navigate to="/user/dashboard" replace />} />
        <Route path="dashboard" element={<UserDashboardOverview />} />
        <Route path="plans" element={<UserBrowsePoliciesPage />} />
        <Route path="policies" element={<UserMyPoliciesPage />} />
        <Route path="claims" element={<UserClaimsPage />} />
        <Route path="submit-claim" element={<UserSubmitClaimPage />} />
        <Route path="calculator" element={<PremiumCalculatorPage />} />
        <Route path="billing" element={<UserBillingPage />} />
        <Route path="support" element={<UserSupportPage />} />
        <Route path="profile" element={<UserProfilePage />} />
      </Route>

      {/* ========================================================
          CATCH-ALL FALLBACK
         ======================================================== */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
