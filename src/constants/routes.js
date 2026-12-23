import { ROLES } from "./roles";

/**
 * Approved frontend route map aligned with SAD.md Section 3.3.
 */
export const ROUTES = {
  HOME: "/",
  SERVICES: "/services",
  SERVICE_DETAIL: (serviceId) => `/services/${serviceId}`,
  PROVIDER_PROFILE: (providerId) => `/providers/${providerId}`,
  LOGIN: "/login",
  REGISTER: "/register",
  CHECKOUT_SUCCESS: "/checkout/success",
  CHECKOUT_CANCEL: "/checkout/cancel",

  CUSTOMER: {
    DASHBOARD: "/customer/dashboard",
    BOOKINGS: "/customer/bookings",
    BOOKING_DETAIL: (bookingId) => `/customer/bookings/${bookingId}`,
    PAYMENTS: "/customer/payments",
    REVIEWS: "/customer/reviews",
    FAVOURITES: "/customer/favourites",
    PROFILE: "/customer/profile",
  },

  PROVIDER: {
    DASHBOARD: "/provider/dashboard",
    SERVICES: "/provider/services",
    NEW_SERVICE: "/provider/services/new",
    EDIT_SERVICE: (serviceId) => `/provider/services/${serviceId}/edit`,
    BOOKINGS: "/provider/bookings",
    BOOKING_DETAIL: (bookingId) => `/provider/bookings/${bookingId}`,
    AVAILABILITY: "/provider/availability",
    EARNINGS: "/provider/earnings",
    PROFILE: "/provider/profile",
  },

  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    USERS: "/admin/users",
    USER_DETAIL: (userId) => `/admin/users/${userId}`,
    SERVICES: "/admin/services",
    BOOKINGS: "/admin/bookings",
    BOOKING_DETAIL: (bookingId) => `/admin/bookings/${bookingId}`,
    PAYMENTS: "/admin/payments",
    REVIEWS: "/admin/reviews",
    PROFILE: "/admin/profile",
  },
};

export const ROLE_HOME_ROUTES = {
  [ROLES.CUSTOMER]: ROUTES.CUSTOMER.DASHBOARD,
  [ROLES.PROVIDER]: ROUTES.PROVIDER.DASHBOARD,
  [ROLES.ADMIN]: ROUTES.ADMIN.DASHBOARD,
};

export const ROLE_ROUTE_PREFIXES = {
  [ROLES.CUSTOMER]: "/customer",
  [ROLES.PROVIDER]: "/provider",
  [ROLES.ADMIN]: "/admin",
};

