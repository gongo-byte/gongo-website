import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AdminLayout } from '../../layouts/AdminLayout/AdminLayout';
import { AuthLayout } from '../../layouts/AuthLayout/AuthLayout';
import { useAuth } from '../providers/AuthProvider';
import { ROUTES } from '../../constants/routes';

// Code-split page components
const LandingPage = lazy(() => import('../../pages/Landing/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginPage = lazy(() => import('../../pages/Auth/LoginPage').then(m => ({ default: m.LoginPage })));
const Verify2FAPage = lazy(() => import('../../pages/Auth/Verify2FAPage').then(m => ({ default: m.Verify2FAPage })));
const OAuthCallbackPage = lazy(() => import('../../pages/Auth/OAuthCallbackPage').then(m => ({ default: m.OAuthCallbackPage })));
const DashboardPage = lazy(() => import('../../pages/Dashboard/DashboardPage').then(m => ({ default: m.DashboardPage })));
const CustomersPage = lazy(() => import('../../pages/Customers/CustomersPage').then(m => ({ default: m.CustomersPage })));
const PartnersPage = lazy(() => import('../../pages/Partners/PartnersPage').then(m => ({ default: m.PartnersPage })));
const PartnerDetailPage = lazy(() => import('../../pages/Partners/PartnerDetailPage').then(m => ({ default: m.PartnerDetailPage })));
const ShopsPage = lazy(() => import('../../pages/Shops/ShopsPage').then(m => ({ default: m.ShopsPage })));
const ShopDetailPage = lazy(() => import('../../pages/Shops/ShopDetailPage').then(m => ({ default: m.ShopDetailPage })));
const VehiclesPage = lazy(() => import('../../pages/Vehicles/VehiclesPage').then(m => ({ default: m.VehiclesPage })));
const VehicleDetailPage = lazy(() => import('../../pages/Vehicles/VehicleDetailPage').then(m => ({ default: m.VehicleDetailPage })));
const PartnerVerificationPage = lazy(() => import('../../pages/Verification/PartnerVerificationPage').then(m => ({ default: m.PartnerVerificationPage })));
const VehicleVerificationPage = lazy(() => import('../../pages/Verification/VehicleVerificationPage').then(m => ({ default: m.VehicleVerificationPage })));
const BookingsPage = lazy(() => import('../../pages/Bookings/BookingsPage').then(m => ({ default: m.BookingsPage })));
const PaymentsPage = lazy(() => import('../../pages/Finance/PaymentsPage').then(m => ({ default: m.PaymentsPage })));
const PayoutRequestsPage = lazy(() => import('../../pages/Finance/PayoutRequestsPage').then(m => ({ default: m.PayoutRequestsPage })));
const PayoutRequestDetailPage = lazy(() => import('../../pages/Finance/PayoutRequestDetailPage').then(m => ({ default: m.PayoutRequestDetailPage })));
const CommissionPage = lazy(() => import('../../pages/Finance/CommissionPage').then(m => ({ default: m.CommissionPage })));
const RefundsPage = lazy(() => import('../../pages/Finance/RefundsPage').then(m => ({ default: m.RefundsPage })));
const BannersPage = lazy(() => import('../../pages/Marketplace/BannersPage').then(m => ({ default: m.BannersPage })));
const OffersPage = lazy(() => import('../../pages/Marketplace/OffersPage').then(m => ({ default: m.OffersPage })));
const FranchiseApplicationsPage = lazy(() => import('../../pages/Marketplace/FranchiseApplicationsPage').then(m => ({ default: m.FranchiseApplicationsPage })));
const SupportPage = lazy(() => import('../../pages/Marketplace/SupportPage').then(m => ({ default: m.SupportPage })));
const DisputesPage = lazy(() => import('../../pages/Marketplace/DisputesPage').then(m => ({ default: m.DisputesPage })));
const ReviewsPage = lazy(() => import('../../pages/Marketplace/ReviewsPage').then(m => ({ default: m.ReviewsPage })));
const AnalyticsPage = lazy(() => import('../../pages/System/AnalyticsPage').then(m => ({ default: m.AnalyticsPage })));
const AdminUsersPage = lazy(() => import('../../pages/System/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AuditLogsPage = lazy(() => import('../../pages/System/AuditLogsPage').then(m => ({ default: m.AuditLogsPage })));
const SettingsPage = lazy(() => import('../../pages/System/SettingsPage').then(m => ({ default: m.SettingsPage })));

function LazyLoad({ children }) {
  return (
    <Suspense
      fallback={
        <div className="w-full h-64 flex items-center justify-center">
          <div className="w-7 h-7 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

function RootRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070A10]">
        <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <LandingPage />;
}

function AccessDenied() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Access Denied (403)</h2>
      <p className="text-sm text-gray-500 max-w-md mb-6">
        You do not have the required administrative role or privileges to access this operational module. Please contact your system administrator.
      </p>
      <a
        href={ROUTES.DASHBOARD}
        className="px-4 py-2 text-xs font-semibold rounded-lg bg-brand-500 text-white hover:bg-brand-600 transition-colors"
      >
        Return to Dashboard
      </a>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, loading, admin } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg">
        <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = String(admin?.role || '').toLowerCase();
    const isAllowed = allowedRoles.some((r) => r.toLowerCase() === userRole);
    if (!isAllowed) {
      return <AccessDenied />;
    }
  }

  return children;
}

export const router = createBrowserRouter([
  // Public Root: Shows Landing Page before login session, or redirects to Dashboard if authenticated
  {
    path: '/',
    element: <LazyLoad><RootRoute /></LazyLoad>,
  },
  // Dedicated Landing Page Route
  {
    path: '/landing',
    element: <LazyLoad><LandingPage /></LazyLoad>,
  },

  // Public Auth
  {
    element: <AuthLayout />,
    children: [
      {
        path: ROUTES.LOGIN,
        element: <LazyLoad><LoginPage /></LazyLoad>,
      },
      {
        path: ROUTES.VERIFY_2FA,
        element: <LazyLoad><Verify2FAPage /></LazyLoad>,
      },
      {
        path: ROUTES.AUTH_CALLBACK,
        element: <LazyLoad><OAuthCallbackPage /></LazyLoad>,
      },
      {
        path: ROUTES.AUTH_CALLBACK_ALT,
        element: <LazyLoad><OAuthCallbackPage /></LazyLoad>,
      },
    ],
  },

  // Protected Admin Portal
  {
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: ROUTES.DASHBOARD,
        element: <LazyLoad><DashboardPage /></LazyLoad>,
      },
      {
        path: ROUTES.CUSTOMERS,
        element: <LazyLoad><CustomersPage /></LazyLoad>,
      },
      {
        path: ROUTES.PARTNERS,
        element: <LazyLoad><PartnersPage /></LazyLoad>,
      },
      {
        path: ROUTES.PARTNER_DETAIL,
        element: <LazyLoad><PartnerDetailPage /></LazyLoad>,
      },
      {
        path: ROUTES.SHOPS,
        element: <LazyLoad><ShopsPage /></LazyLoad>,
      },
      {
        path: ROUTES.SHOP_DETAIL,
        element: <LazyLoad><ShopDetailPage /></LazyLoad>,
      },
      {
        path: ROUTES.VEHICLES,
        element: <LazyLoad><VehiclesPage /></LazyLoad>,
      },
      {
        path: ROUTES.VEHICLE_DETAIL,
        element: <LazyLoad><VehicleDetailPage /></LazyLoad>,
      },
      {
        path: ROUTES.VERIFY_PARTNERS,
        element: <LazyLoad><PartnerVerificationPage /></LazyLoad>,
      },
      {
        path: ROUTES.VERIFY_VEHICLES,
        element: <LazyLoad><VehicleVerificationPage /></LazyLoad>,
      },
      {
        path: ROUTES.BOOKINGS,
        element: <LazyLoad><BookingsPage /></LazyLoad>,
      },
      {
        path: ROUTES.PAYMENTS,
        element: <LazyLoad><PaymentsPage /></LazyLoad>,
      },
      {
        path: ROUTES.PAYOUT_REQUESTS,
        element: <LazyLoad><PayoutRequestsPage /></LazyLoad>,
      },
      {
        path: ROUTES.PAYOUT_REQUEST_DETAIL,
        element: <LazyLoad><PayoutRequestDetailPage /></LazyLoad>,
      },
      {
        path: ROUTES.COMMISSION,
        element: <LazyLoad><CommissionPage /></LazyLoad>,
      },
      {
        path: ROUTES.REFUNDS,
        element: <LazyLoad><RefundsPage /></LazyLoad>,
      },
      {
        path: ROUTES.BANNERS,
        element: <LazyLoad><BannersPage /></LazyLoad>,
      },
      {
        path: ROUTES.OFFERS,
        element: <LazyLoad><OffersPage /></LazyLoad>,
      },
      {
        path: ROUTES.FRANCHISE,
        element: <LazyLoad><FranchiseApplicationsPage /></LazyLoad>,
      },
      {
        path: ROUTES.SUPPORT,
        element: <LazyLoad><SupportPage /></LazyLoad>,
      },
      {
        path: ROUTES.DISPUTES,
        element: <LazyLoad><DisputesPage /></LazyLoad>,
      },
      {
        path: ROUTES.REVIEWS,
        element: <LazyLoad><ReviewsPage /></LazyLoad>,
      },
      {
        path: ROUTES.ANALYTICS,
        element: <LazyLoad><AnalyticsPage /></LazyLoad>,
      },
      {
        path: ROUTES.ADMIN_USERS,
        element: (
          <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
            <LazyLoad><AdminUsersPage /></LazyLoad>
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.AUDIT_LOGS,
        element: (
          <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
            <LazyLoad><AuditLogsPage /></LazyLoad>
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.SETTINGS,
        element: (
          <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
            <LazyLoad><SettingsPage /></LazyLoad>
          </ProtectedRoute>
        ),
      },
    ],
  },

  // Fallback
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
