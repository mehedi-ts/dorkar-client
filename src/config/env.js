/**
 * Centralized frontend environment configuration.
 * All public environment variables are accessed through this module
 * instead of reading process.env directly across components.
 */
const isDevelopment = process.env.NODE_ENV === "development";

export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1",
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
  currency: process.env.NEXT_PUBLIC_CURRENCY || "BDT",
  isDevelopment,
  useMockData: isDevelopment && process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false",
  enableMockAuth:
    isDevelopment && process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false",
};

