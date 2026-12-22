/**
 * Derives consistent UI state flags from a TanStack Query result
 * so every data-driven page handles loading, error, and empty states uniformly.
 */
export function useAsyncState(queryResult, itemsSelector) {
  const { data, isLoading, isError, error, refetch } = queryResult;
  const resolved = itemsSelector ? itemsSelector(data) : data;

  const isEmpty =
    !isLoading &&
    !isError &&
    (resolved == null || (Array.isArray(resolved) && resolved.length === 0));

  return {
    data: resolved,
    isLoading,
    isError,
    isEmpty,
    errorMessage: error?.message || "Something went wrong.",
    refetch,
  };
}

