import { apiClient } from "@/lib/apiClient";

function cleanParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export async function fetchCustomerDashboard(params = {}) {
  const response = await apiClient.get("/customer/dashboard", {
    params: cleanParams(params),
  });
  return response?.data;
}

export async function fetchProviderDashboard(params = {}) {
  const response = await apiClient.get("/provider/dashboard", {
    params: cleanParams(params),
  });
  return response?.data;
}

export async function fetchProviderEarnings(params = {}) {
  const response = await apiClient.get("/provider/earnings", {
    params: cleanParams(params),
  });
  return response?.data;
}

export async function fetchAdminDashboard(params = {}) {
  const response = await apiClient.get("/admin/dashboard", {
    params: cleanParams(params),
  });
  return response?.data;
}

