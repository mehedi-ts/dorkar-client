import { apiClient } from "@/lib/apiClient";

/**
 * Initiates or reuses a Stripe Checkout session via POST /api/v1/payments/checkout-session.
 */
export async function createCheckoutSession(bookingId, client = apiClient) {
  const response = await client.post("/payments/checkout-session", {
    bookingId,
  });
  return {
    checkoutUrl: response?.data?.checkoutUrl || "",
    payment: response?.data?.payment || null,
  };
}

/**
 * Fetches authenticated customer's payments from GET /api/v1/payments/my-payments.
 */
export async function fetchCustomerPayments(
  { status = "", page = 1, limit = 10 } = {},
  client = apiClient
) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (status) {
    params.status = status;
  }
  const response = await client.get("/payments/my-payments", { params });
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

