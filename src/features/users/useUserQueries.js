import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchMyProfile,
  updateMyProfile,
  uploadMyProfileImage,
} from "./usersApi";
import { AUTH_QUERY_KEY } from "@/providers/AuthProvider";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboards/useDashboardQueries";
import { SERVICE_QUERY_KEYS } from "@/features/services/useServiceQueries";

export const USER_QUERY_KEYS = {
  me: ["users", "me"],
};

export function useMyProfileQuery(options = {}) {
  return useQuery({
    queryKey: USER_QUERY_KEYS.me,
    queryFn: () => fetchMyProfile(),
    ...options,
  });
}

export function useUpdateMyProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => updateMyProfile(payload),
    onSuccess: (updatedUser) => {
      if (updatedUser) {
        queryClient.setQueryData(USER_QUERY_KEYS.me, updatedUser);
        queryClient.setQueryData(AUTH_QUERY_KEY, updatedUser);
      }
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.me });
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
      if (updatedUser?._id) {
        queryClient.invalidateQueries({
          queryKey: SERVICE_QUERY_KEYS.providerProfile(updatedUser._id),
        });
      }
    },
  });
}

export function useUploadMyProfileImageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file) => uploadMyProfileImage(file),
    onSuccess: (updatedUser) => {
      if (updatedUser) {
        queryClient.setQueryData(USER_QUERY_KEYS.me, updatedUser);
        queryClient.setQueryData(AUTH_QUERY_KEY, updatedUser);
      }
      queryClient.invalidateQueries({ queryKey: USER_QUERY_KEYS.me });
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
      if (updatedUser?._id) {
        queryClient.invalidateQueries({
          queryKey: SERVICE_QUERY_KEYS.providerProfile(updatedUser._id),
        });
      }
    },
  });
}

