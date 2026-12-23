import { useQuery } from "@tanstack/react-query";
import {
  fetchAdminDashboard,
  fetchCustomerDashboard,
  fetchProviderDashboard,
  fetchProviderEarnings,
} from "./dashboardApi";

export const DASHBOARD_QUERY_KEYS = {
  customer: (params = {}) => ["dashboard", "customer", params],
  provider: (params = {}) => ["dashboard", "provider", params],
  providerEarnings: (params = {}) => [
    "dashboard",
    "provider",
    "earnings",
    params,
  ],
  admin: (params = {}) => ["dashboard", "admin", params],
};

export function useCustomerDashboardQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.customer(params),
    queryFn: () => fetchCustomerDashboard(params),
    ...options,
  });
}

export function useProviderDashboardQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.provider(params),
    queryFn: () => fetchProviderDashboard(params),
    ...options,
  });
}

export function useProviderEarningsQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.providerEarnings(params),
    queryFn: () => fetchProviderEarnings(params),
    ...options,
  });
}

export function useAdminDashboardQuery(params = {}, options = {}) {
  return useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.admin(params),
    queryFn: () => fetchAdminDashboard(params),
    ...options,
  });
}

