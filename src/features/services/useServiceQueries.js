import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createProviderService,
  deactivateProviderService,
  fetchProviderReviews,
  fetchProviderServiceById,
  fetchProviderServices,
  fetchPublicProviderAvailability,
  fetchPublicProviderProfile,
  fetchPublicServiceById,
  fetchPublicServices,
  fetchServiceReviews,
  updateProviderService,
  uploadProviderServiceImage,
} from "./servicesApi";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboards/useDashboardQueries";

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
  providerList: (filters = {}) => ["services", "provider", "list", filters],
  providerDetail: (serviceId) => ["services", "provider", "detail", serviceId],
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

export function useProviderServicesQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.providerList(filters),
    queryFn: () => fetchProviderServices(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useProviderServiceDetailQuery(serviceId, options = {}) {
  return useQuery({
    queryKey: SERVICE_QUERY_KEYS.providerDetail(serviceId),
    queryFn: () => fetchProviderServiceById(serviceId),
    enabled: Boolean(serviceId),
    ...options,
  });
}

export function useUploadProviderServiceImageMutation() {
  return useMutation({
    mutationFn: (file) => uploadProviderServiceImage(file),
  });
}

export function useCreateProviderServiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => createProviderService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
    },
  });
}

export function useUpdateProviderServiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, payload }) =>
      updateProviderService({ serviceId, payload }),
    onSuccess: (updatedService, variables) => {
      const targetId = updatedService?._id || variables?.serviceId;
      if (targetId && updatedService) {
        queryClient.setQueryData(
          SERVICE_QUERY_KEYS.providerDetail(targetId),
          updatedService
        );
      }
      queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
    },
  });
}

export function useDeactivateProviderServiceMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (serviceId) => deactivateProviderService(serviceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
    },
  });
}

