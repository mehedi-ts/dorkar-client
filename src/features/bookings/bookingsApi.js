import { apiClient } from "@/lib/apiClient";

/**
 * Builds query parameters for GET /api/v1/bookings/my-bookings.
 */
export function buildCustomerBookingsParams({
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };

  if (status) {
    params.status = status;
  }

  return params;
}

/**
 * Creates a new booking via POST /api/v1/bookings.
 */
export async function createBooking(payload, client = apiClient) {
  const response = await client.post("/bookings", payload);
  return response?.data?.booking || null;
}

/**
 * Fetches authenticated customer's bookings from GET /api/v1/bookings/my-bookings.
 */
export async function fetchCustomerBookings(filters = {}, client = apiClient) {
  const params = buildCustomerBookingsParams(filters);
  const response = await client.get("/bookings/my-bookings", { params });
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
 * Fetches booking details from GET /api/v1/bookings/:id.
 */
export async function fetchBookingById(bookingId, client = apiClient) {
  const response = await client.get(`/bookings/${bookingId}`);
  return response?.data?.booking || null;
}

/**
 * Cancels an eligible customer booking via PATCH /api/v1/bookings/:id/cancel.
 */
export async function cancelCustomerBooking(
  { bookingId, reason },
  client = apiClient
) {
  const response = await client.patch(`/bookings/${bookingId}/cancel`, {
    reason,
  });
  return response?.data?.booking || null;
}

