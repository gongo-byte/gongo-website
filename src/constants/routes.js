export const ROUTES = {
  // Public Landing & Auth
  LANDING: '/',
  LOGIN: '/login',
  VERIFY_2FA: '/verify-2fa',
  AUTH_CALLBACK: '/auth/google/callback',
  AUTH_CALLBACK_ALT: '/auth/callback',

  // Core Operations
  DASHBOARD: '/dashboard',
  CUSTOMERS: '/customers',
  CUSTOMER_DETAIL: '/customers/:id',
  PARTNERS: '/partners',
  PARTNER_DETAIL: '/partners/:id',
  SHOPS: '/shops',
  SHOP_DETAIL: '/shops/:id',
  VEHICLES: '/vehicles',
  VEHICLE_DETAIL: '/vehicles/:id',

  // Verification Hub
  VERIFY_PARTNERS: '/verification/partners',
  VERIFY_VEHICLES: '/verification/vehicles',

  // Booking & Operations
  BOOKINGS: '/bookings',
  BOOKING_DETAIL: '/bookings/:id',

  // Financial Hub
  PAYMENTS: '/payments',
  PAYMENT_DETAIL: '/payments/:id',
  PAYOUT_REQUESTS: '/payout-requests',
  PAYOUT_REQUEST_DETAIL: '/payout-requests/:id',
  COMMISSION: '/commission',
  REFUNDS: '/refunds',
  REFUND_DETAIL: '/refunds/:id',

  // Marketplace & Growth
  BANNERS: '/banners',
  OFFERS: '/offers',
  OFFER_CREATE: '/offers/new',
  OFFER_DETAIL: '/offers/:id',
  FRANCHISE: '/franchise-applications',
  SUPPORT: '/support',
  SUPPORT_DETAIL: '/support/:id',
  DISPUTES: '/disputes',
  DISPUTE_DETAIL: '/disputes/:id',
  REVIEWS: '/reviews',

  // Intelligence & Platform Administration
  ANALYTICS: '/analytics',
  ADMIN_USERS: '/admin-users',
  AUDIT_LOGS: '/audit-logs',
  SETTINGS: '/settings',
};
