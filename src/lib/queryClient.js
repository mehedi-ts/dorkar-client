import { QueryClient } from "@tanstack/react-query";

const NO_RETRY_STATUSES = new Set([400, 401, 403, 404, 409, 422]);

/**
 * Creates a configured TanStack QueryClient with consistent
 * caching and error-handling conventions.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 5 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (error?.status && NO_RETRY_STATUSES.has(error.status)) {
            return false;
          }
          return failureCount < 2;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

