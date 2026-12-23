import { apiClient } from "@/lib/apiClient";
import {
  buildManagedServicesParams,
  buildPublicServicesParams,
} from "./servicesParams";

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

/**
 * Fetches authenticated provider's own services from GET /api/v1/services/my-services.
 */
export async function fetchProviderServices(filters = {}, client = apiClient) {
  const params = buildManagedServicesParams(filters);
  const response = await client.get("/services/my-services", { params });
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
 * Fetches a single provider-owned service from GET /api/v1/services/my-services/:id.
 */
export async function fetchProviderServiceById(serviceId, client = apiClient) {
  const response = await client.get(`/services/my-services/${serviceId}`);
  return response?.data?.service || null;
}

/**
 * Uploads a service image to Cloudinary via POST /api/v1/services/upload-image.
 */
export async function uploadProviderServiceImage(file, client = apiClient) {
  const formData = new FormData();
  formData.append("image", file);

  const response = await client.post("/services/upload-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response?.data || null;
}

/**
 * Creates a new provider service via POST /api/v1/services.
 */
export async function createProviderService(payload, client = apiClient) {
  const response = await client.post("/services", payload);
  return response?.data?.service || null;
}

/**
 * Updates an existing provider service via PATCH /api/v1/services/:id.
 */
export async function updateProviderService(
  { serviceId, payload },
  client = apiClient
) {
  const response = await client.patch(`/services/${serviceId}`, payload);
  return response?.data?.service || null;
}

/**
 * Deactivates a provider service via DELETE /api/v1/services/:id.
 */
export async function deactivateProviderService(serviceId, client = apiClient) {
  const response = await client.delete(`/services/${serviceId}`);
  return response?.data?.service || null;
}

