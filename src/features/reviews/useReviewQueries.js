import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createReview,
  deleteReview,
  fetchReviewById,
  updateReview,
} from "./reviewsApi";
import { BOOKING_QUERY_KEYS } from "@/features/bookings/useBookingQueries";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboards/useDashboardQueries";

export const REVIEW_QUERY_KEYS = {
  all: ["reviews"],
  detail: (reviewId) => ["reviews", "detail", reviewId],
};

export function useReviewDetailQuery(reviewId, options = {}) {
  return useQuery({
    queryKey: REVIEW_QUERY_KEYS.detail(reviewId),
    queryFn: () => fetchReviewById(reviewId),
    enabled: Boolean(reviewId),
    ...options,
  });
}

export function useCreateReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => createReview(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.customer(),
      });
    },
  });
}

export function useUpdateReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => updateReview(payload),
    onSuccess: (updatedReview, variables) => {
      const targetId = updatedReview?._id || variables?.reviewId;
      if (targetId && updatedReview) {
        queryClient.setQueryData(
          REVIEW_QUERY_KEYS.detail(targetId),
          updatedReview
        );
      }
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEYS.all });
    },
  });
}

export function useDeleteReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId) => deleteReview(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
    },
  });
}

