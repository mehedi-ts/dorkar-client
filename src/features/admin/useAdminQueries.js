import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  fetchAdminServiceById,
  fetchAdminServices,
  fetchAdminUserById,
  fetchAdminUsers,
  updateAdminServiceStatus,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "./adminApi";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboards/useDashboardQueries";
import { SERVICE_QUERY_KEYS } from "@/features/services/useServiceQueries";

export const ADMIN_QUERY_KEYS = {
  usersAll: ["admin", "users"],
  usersList: (filters = {}) => ["admin", "users", "list", filters],
  userDetail: (userId) => ["admin", "users", "detail", userId],
  servicesAll: ["admin", "services"],
  servicesList: (filters = {}) => ["admin", "services", "list", filters],
  serviceDetail: (serviceId) => ["admin", "services", "detail", serviceId],
};

export function useAdminUsersQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.usersList(filters),
    queryFn: () => fetchAdminUsers(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useAdminUserDetailQuery(userId, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.userDetail(userId),
    queryFn: () => fetchAdminUserById(userId),
    enabled: Boolean(userId),
    ...options,
  });
}

export function useUpdateAdminUserRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }) => updateAdminUserRole({ userId, role }),
    onSuccess: (updatedUser, variables) => {
      const targetId = updatedUser?._id || variables?.userId;
      if (targetId && updatedUser) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.userDetail(targetId),
          updatedUser
        );
      }
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.usersAll });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

export function useUpdateAdminUserStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, status }) => updateAdminUserStatus({ userId, status }),
    onSuccess: (updatedUser, variables) => {
      const targetId = updatedUser?._id || variables?.userId;
      if (targetId && updatedUser) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.userDetail(targetId),
          updatedUser
        );
      }
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.usersAll });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

export function useAdminServicesQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.servicesList(filters),
    queryFn: () => fetchAdminServices(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useAdminServiceDetailQuery(serviceId, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.serviceDetail(serviceId),
    queryFn: () => fetchAdminServiceById(serviceId),
    enabled: Boolean(serviceId),
    ...options,
  });
}

export function useUpdateAdminServiceStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, status }) =>
      updateAdminServiceStatus({ serviceId, status }),
    onSuccess: (updatedService, variables) => {
      const targetId = updatedService?._id || variables?.serviceId;
      if (targetId && updatedService) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.serviceDetail(targetId),
          updatedService
        );
      }
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.servicesAll,
      });
      queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

