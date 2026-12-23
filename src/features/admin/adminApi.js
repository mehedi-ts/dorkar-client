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

