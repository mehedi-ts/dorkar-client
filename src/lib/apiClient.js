import axios from "axios";
import { env } from "@/config/env";
import { normalizeApiError } from "./errors";

const STATE_CHANGING_METHODS = new Set(["post", "put", "patch", "delete"]);

let cachedCsrfToken = null;
let csrfTokenPromise = null;

/**
 * Centralized Axios instance configured for /api/v1 with HttpOnly cookies
 * and CSRF header support as defined in API-SD.md v1.2.
 */
export const apiClient = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Fetches and caches a CSRF token from GET /api/v1/auth/csrf-token.
 * Concurrent requests share the same in-flight promise.
 */
async function ensureCsrfToken() {
  if (cachedCsrfToken) {
    return cachedCsrfToken;
  }

  if (!csrfTokenPromise) {
    csrfTokenPromise = axios
      .get(`${env.apiUrl}/auth/csrf-token`, {
        withCredentials: true,
      })
      .then((response) => {
        cachedCsrfToken = response?.data?.data?.csrfToken || null;
        return cachedCsrfToken;
      })
      .finally(() => {
        csrfTokenPromise = null;
      });
  }

  return csrfTokenPromise;
}

export function clearCsrfTokenCache() {
  cachedCsrfToken = null;
  csrfTokenPromise = null;
}

apiClient.interceptors.request.use(
  async (config) => {
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      if (typeof config.headers?.delete === "function") {
        config.headers.delete("Content-Type");
      } else if (config.headers) {
        delete config.headers["Content-Type"];
      }
    }

    const method = config.method?.toLowerCase();
    if (method && STATE_CHANGING_METHODS.has(method)) {
      const token = await ensureCsrfToken();
      if (token) {
        config.headers["X-CSRF-Token"] = token;
      }
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error?.response?.status === 403) {
      clearCsrfTokenCache();
    }
    return Promise.reject(normalizeApiError(error));
  }
);

