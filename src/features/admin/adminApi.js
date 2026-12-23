import { apiClient } from "@/lib/apiClient";

/**
 * Builds query parameters for GET /api/v1/admin/users.
 */
export function buildAdminUsersParams({
  search = "",
  role = "",
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };

  const trimmedSearch = String(search || "").trim();
  if (trimmedSearch) params.search = trimmedSearch;

  const trimmedRole = String(role || "").trim().toLowerCase();
  if (trimmedRole) params.role = trimmedRole;

  const trimmedStatus = String(status || "").trim().toLowerCase();
  if (trimmedStatus) params.status = trimmedStatus;

  return params;
}

/**
 * Builds query parameters for GET /api/v1/admin/services.
 */
export function buildAdminServicesParams({
  search = "",
  category = "",
  providerId = "",
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };

  const trimmedSearch = String(search || "").trim();
  if (trimmedSearch) params.search = trimmedSearch;

  const trimmedCategory = String(category || "").trim();
  if (trimmedCategory) params.category = trimmedCategory;

  const trimmedProviderId = String(providerId || "").trim();
  if (trimmedProviderId) params.providerId = trimmedProviderId;

  const trimmedStatus = String(status || "").trim().toLowerCase();
  if (trimmedStatus) params.status = trimmedStatus;

  return params;
}

/**
 * Fetches users for admin management via GET /api/v1/admin/users.
 */
export async function fetchAdminUsers(filters = {}, client = apiClient) {
  const params = buildAdminUsersParams(filters);
  const response = await client.get("/admin/users", { params });
  return {
    items: response?.data?.items || [],
    pagination: response?.data?.pagination || {
      currentPage: params.page,
      limit: params.limit,
      totalItems: 0,
      totalPages: 0,
    },
  };
}

/**
 * Fetches a single user by ID via GET /api/v1/admin/users/:id.
 */
export async function fetchAdminUserById(userId, client = apiClient) {
  const response = await client.get(`/admin/users/${userId}`);
  return response?.data?.user || null;
}

/**
 * Updates a target user's role via PATCH /api/v1/admin/users/:id/role.
 */
export async function updateAdminUserRole(
  { userId, role },
  client = apiClient
) {
  const response = await client.patch(`/admin/users/${userId}/role`, { role });
  return response?.data?.user || null;
}

/**
 * Updates a target user's account status via PATCH /api/v1/admin/users/:id/status.
 */
export async function updateAdminUserStatus(
  { userId, status },
  client = apiClient
) {
  const response = await client.patch(`/admin/users/${userId}/status`, {
    status,
  });
  return response?.data?.user || null;
}

/**
 * Fetches platform services for admin management via GET /api/v1/admin/services.
 */
export async function fetchAdminServices(filters = {}, client = apiClient) {
  const params = buildAdminServicesParams(filters);
  const response = await client.get("/admin/services", { params });
  return {
    items: response?.data?.items || [],
    pagination: response?.data?.pagination || {
      currentPage: params.page,
      limit: params.limit,
      totalItems: 0,
      totalPages: 0,
    },
  };
}

/**
 * Fetches a single service by ID via GET /api/v1/admin/services/:id.
 */
export async function fetchAdminServiceById(serviceId, client = apiClient) {
  const response = await client.get(`/admin/services/${serviceId}`);
  return response?.data?.service || null;
}

/**
 * Updates a service's status via PATCH /api/v1/admin/services/:id/status.
 */
export async function updateAdminServiceStatus(
  { serviceId, status },
  client = apiClient
) {
  const response = await client.patch(`/admin/services/${serviceId}/status`, {
    status,
  });
  return response?.data?.service || null;
}

/**
 * Builds query parameters for GET /api/v1/admin/bookings.
 */
export function buildAdminBookingsParams({
  status = "",
  customerId = "",
  providerId = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (status) params.status = String(status).trim().toLowerCase();
  if (customerId) params.customerId = String(customerId).trim();
  if (providerId) params.providerId = String(providerId).trim();
  return params;
}

/**
 * Fetches platform bookings via GET /api/v1/admin/bookings.
 */
export async function fetchAdminBookings(filters = {}, client = apiClient) {
  const params = buildAdminBookingsParams(filters);
  const response = await client.get("/admin/bookings", { params });
  return {
    items: response?.data?.items || [],
    pagination: response?.data?.pagination || {
      currentPage: params.page,
      limit: params.limit,
      totalItems: 0,
      totalPages: 0,
    },
  };
}

/**
 * Builds query parameters for GET /api/v1/admin/payments.
 */
export function buildAdminPaymentsParams({
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (status) params.status = String(status).trim().toLowerCase();
  return params;
}

/**
 * Validates admin refund request payload against remaining refundable minor units.
 */
export function validateAdminRefundPayload({
  amountMinor,
  remainingMinor,
  reason = "",
}) {
  if (!Number.isInteger(amountMinor) || amountMinor < 1) {
    return "Refund amount must be a positive amount.";
  }
  if (
    Number.isInteger(remainingMinor) &&
    amountMinor > remainingMinor
  ) {
    return "Refund amount exceeds the remaining refundable balance.";
  }
  const trimmedReason = String(reason || "").trim();
  if (!trimmedReason) {
    return "Refund reason is required.";
  }
  if (trimmedReason.length > 500) {
    return "Refund reason cannot exceed 500 characters.";
  }
  return "";
}

/**
 * Fetches platform payments via GET /api/v1/admin/payments.
 */
export async function fetchAdminPayments(filters = {}, client = apiClient) {
  const params = buildAdminPaymentsParams(filters);
  const response = await client.get("/admin/payments", { params });
  return {
    items: response?.data?.items || [],
    pagination: response?.data?.pagination || {
      currentPage: params.page,
      limit: params.limit,
      totalItems: 0,
      totalPages: 0,
    },
  };
}

/**
 * Fetches payment details via GET /api/v1/payments/:id.
 */
export async function fetchAdminPaymentById(paymentId, client = apiClient) {
  const response = await client.get(`/payments/${paymentId}`);
  return response?.data?.payment || null;
}

/**
 * Initiates an admin refund via POST /api/v1/admin/payments/:paymentId/refund.
 */
export async function initiateAdminRefund(
  { paymentId, amount, reason },
  client = apiClient
) {
  const response = await client.post(`/admin/payments/${paymentId}/refund`, {
    amount,
    reason: String(reason || "").trim(),
  });
  return response?.data?.payment || null;
}

/**
 * Builds query parameters for GET /api/v1/admin/reviews.
 */
export function buildAdminReviewsParams({
  rating = "",
  providerId = "",
  serviceId = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (rating) {
    const num = Number(rating);
    if (Number.isInteger(num) && num >= 1 && num <= 5) {
      params.rating = num;
    }
  }
  if (providerId) params.providerId = String(providerId).trim();
  if (serviceId) params.serviceId = String(serviceId).trim();
  return params;
}

/**
 * Fetches platform reviews via GET /api/v1/admin/reviews.
 */
export async function fetchAdminReviews(filters = {}, client = apiClient) {
  const params = buildAdminReviewsParams(filters);
  const response = await client.get("/admin/reviews", { params });
  return {
    items: response?.data?.items || [],
    pagination: response?.data?.pagination || {
      currentPage: params.page,
      limit: params.limit,
      totalItems: 0,
      totalPages: 0,
    },
  };
}

/**
 * Deletes a review via DELETE /api/v1/reviews/:id.
 */
export async function deleteAdminReview(reviewId, client = apiClient) {
  await client.delete(`/reviews/${reviewId}`);
  return reviewId;
}

