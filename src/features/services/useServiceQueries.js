import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchProviderReviews,
  fetchPublicProviderAvailability,
  fetchPublicProviderProfile,
  fetchPublicServiceById,
  fetchPublicServices,
  fetchServiceReviews,
} from "./servicesApi";

export const SERVICE_QUERY_KEYS = {
  all: ["services"],
  publicList: (filters = {}) => ["services", "public", "list", filters],
  publicDetail: (serviceId) => ["services", "public", "detail", serviceId],
  providerProfile: (providerId) => [
    "providers",
    "public",
    "profile",
    providerId,
  ],
  providerAvailability: (providerId, date = "") => [
    "availability",
    "public",
    providerId,
    date,
  ],
  serviceReviews: (serviceId, params = {}) => [
    "reviews",
    "service",
    serviceId,
    params,
  ],
  providerReviews: (providerId, params = {}) => [
    "reviews",
    "provider",
    providerId,
    params,
  ],
};

export function usePublicServicesQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.publicList(filters),
    queryFn: () => fetchPublicServices(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function usePublicServiceDetailQuery(serviceId, options = {}) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.publicDetail(serviceId),
    queryFn: () => fetchPublicServiceById(serviceId),
    enabled: Boolean(serviceId),
    ...options,
  });
}

export function usePublicProviderProfileQuery(providerId, options = {}) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.providerProfile(providerId),
    queryFn: () => fetchPublicProviderProfile(providerId),
    enabled: Boolean(providerId),
    ...options,
  });
}

export function usePublicProviderAvailabilityQuery(
  providerId,
  date = "",
  options = {}
) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.providerAvailability(providerId, date),
    queryFn: () => fetchPublicProviderAvailability(providerId, date),
    enabled: Boolean(providerId),
    ...options,
  });
}

export function useServiceReviewsQuery(serviceId, params = {}, options = {}) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.serviceReviews(serviceId, params),
    queryFn: () => fetchServiceReviews(serviceId, params),
    enabled: Boolean(serviceId),
    ...options,
  });
}

export function useProviderReviewsQuery(
  providerId,
  params = {},
  options = {}
) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.providerReviews(providerId, params),
    queryFn: () => fetchProviderReviews(providerId, params),
    enabled: Boolean(providerId),
    ...options,
  });
}

