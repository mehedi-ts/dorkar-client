import { apiClient } from "@/lib/apiClient";

/**
 * Fetches the currently authenticated user from GET /api/v1/auth/me.
 */
export async function fetchCurrentUser() {
  const response = await apiClient.get("/auth/me");
  return response?.data?.user || null;
}

/**
 * Authenticates a user with email and password via POST /api/v1/auth/login.
 */
export async function loginUser({ email, password }) {
  const response = await apiClient.post("/auth/login", {
    email,
    password,
  });
  return response?.data?.user || null;
}

/**
 * Registers a new customer or provider account via POST /api/v1/auth/register.
 */
export async function registerUser({ name, email, password, role }) {
  const response = await apiClient.post("/auth/register", {
    name,
    email,
    password,
    role,
  });
  return response?.data?.user || null;
}

/**
 * Clears the HttpOnly authentication cookie via POST /api/v1/auth/logout.
 */
export async function logoutUser() {
  return apiClient.post("/auth/logout");
}

/**
 * Updates the authenticated user's password via PATCH /api/v1/auth/change-password.
 */
export async function changeUserPassword({ currentPassword, newPassword }) {
  const response = await apiClient.patch("/auth/change-password", {
    currentPassword,
    newPassword,
  });
  return response?.data?.user || null;
}
