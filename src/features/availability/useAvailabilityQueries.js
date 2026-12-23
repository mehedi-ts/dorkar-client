import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMyAvailability, upsertMyAvailability } from "./availabilityApi";
import { SERVICE_QUERY_KEYS } from "@/features/services/useServiceQueries";

export const AVAILABILITY_QUERY_KEYS = {
  all: ["availability"],
  mine: ["availability", "me"],
};

export function useMyAvailabilityQuery(options = {}) {
  return useQuery({
    queryKey: AVAILABILITY_QUERY_KEYS.mine,
    queryFn: () => fetchMyAvailability(),
    ...options,
  });
}

export function useUpsertMyAvailabilityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => upsertMyAvailability(payload),
    onSuccess: (updatedAvailability) => {
      if (updatedAvailability) {
        queryClient.setQueryData(
          AVAILABILITY_QUERY_KEYS.mine,
          updatedAvailability
        );
      }
      queryClient.invalidateQueries({ queryKey: AVAILABILITY_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.all });
    },
  });
}

