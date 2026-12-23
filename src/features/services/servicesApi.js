import { apiClient } from "@/lib/apiClient";
import { buildPublicServicesParams } from "./servicesParams";

/**
 * Fetches active public services from GET /api/v1/services.
 */
export async function fetchPublicServices(filters = {}, client = apiClient) {
  const params = buildPublicServicesParams(filters);
  const response = await client.get("/services", { params });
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
 * Fetches a single active service by ID from GET /api/v1/services/:id.
 */
export async function fetchPublicServiceById(serviceId, client = apiClient) {
  const response = await client.get(`/services/${serviceId}`);
  return response?.data?.service || null;
}

/**
 * Fetches a public provider profile from GET /api/v1/providers/:providerId.
 */
export async function fetchPublicProviderProfile(
  providerId,
  client = apiClient
) {
  const response = await client.get(`/providers/${providerId}`);
  return response?.data || null;
}

/**
 * Fetches a provider's public availability from GET /api/v1/availability/:providerId.
 * Returns null when the provider has not published availability yet (404).
 */
export async function fetchPublicProviderAvailability(
  providerId,
  date = "",
  client = apiClient
) {
  try {
    const params = date ? { date } : undefined;
    const response = await client.get(`/availability/${providerId}`, {
      params,
    });
    return response?.data?.availability || null;
  } catch (err) {
    if (err?.status === 404) {
      return null;
    }
    throw err;
  }
}

/**
 * Fetches public reviews for a service from GET /api/v1/reviews/service/:serviceId.
 */
export async function fetchServiceReviews(
  serviceId,
  params = {},
  client = apiClient
) {
  const response = await client.get(`/reviews/service/${serviceId}`, {
    params,
  });
  return {
    items: response?.data?.items || [],
    pagination: response?.data?.pagination || {
      currentPage: 1,
      limit: 10,
      totalItems: 0,
      totalPages: 0,
    },
  };
}

/**
 * Fetches public reviews and rating summary for a provider from GET /api/v1/reviews/provider/:providerId.
 */
export async function fetchProviderReviews(
  providerId,
  params = {},
  client = apiClient
) {
  const response = await client.get(`/reviews/provider/${providerId}`, {
    params,
  });
  return {
    items: response?.data?.items || [],
    pagination: response?.data?.pagination || {
      currentPage: 1,
      limit: 10,
      totalItems: 0,
      totalPages: 0,
    },
    ratingSummary: response?.data?.ratingSummary || {
      averageRating: 0,
      totalReviews: 0,
    },
  };
}

