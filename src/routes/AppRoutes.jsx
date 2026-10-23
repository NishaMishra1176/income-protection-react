import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';

// Public Pages
import LandingPage from '../pages/public/LandingPage';
import AboutPage from '../pages/public/AboutPage';
import PlansOverviewPage from '../pages/public/PlansOverviewPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';

// Dashboard Pages
import DashboardOverview from '../pages/dashboard/DashboardOverview';
import UserProfilePage from '../pages/dashboard/UserProfilePage';
import IncomeEligibilityPage from '../pages/dashboard/IncomeEligibilityPage';
import PremiumCalculatorPage from '../pages/dashboard/PremiumCalculatorPage';
import AvailablePlansPage from '../pages/dashboard/AvailablePlansPage';
import MyPoliciesPage from '../pages/dashboard/MyPoliciesPage';
import SubmitClaimPage from '../pages/dashboard/SubmitClaimPage';
import ClaimsHistoryPage from '../pages/dashboard/ClaimsHistoryPage';
import PaymentHistoryPage from '../pages/dashboard/PaymentHistoryPage';
import NotificationsPage from '../pages/dashboard/NotificationsPage';
import SettingsPage from '../pages/dashboard/SettingsPage';

// Components
import LoadingSpinner from '../components/common/LoadingSpinner';

/**
 * Protected Route Wrapper
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner label="Authenticating session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/plans" element={<PlansOverviewPage />} />
        <Route path="/calculator" element={<PremiumCalculatorPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Authenticated Dashboard Pages */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardOverview />} />
        <Route path="profile" element={<UserProfilePage />} />
        <Route path="eligibility" element={<IncomeEligibilityPage />} />
        <Route path="calculator" element={<PremiumCalculatorPage />} />
        <Route path="plans" element={<AvailablePlansPage />} />
        <Route path="policies" element={<MyPoliciesPage />} />
        <Route path="submit-claim" element={<SubmitClaimPage />} />
        <Route path="claims" element={<ClaimsHistoryPage />} />
        <Route path="payments" element={<PaymentHistoryPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
