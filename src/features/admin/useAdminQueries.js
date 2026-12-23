import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  deleteAdminReview,
  fetchAdminBookings,
  fetchAdminPaymentById,
  fetchAdminPayments,
  fetchAdminReviews,
  fetchAdminServiceById,
  fetchAdminServices,
  fetchAdminUserById,
  fetchAdminUsers,
  initiateAdminRefund,
  updateAdminServiceStatus,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "./adminApi";
import { BOOKING_QUERY_KEYS } from "@/features/bookings/useBookingQueries";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboards/useDashboardQueries";
import { REVIEW_QUERY_KEYS } from "@/features/reviews/useReviewQueries";
import { SERVICE_QUERY_KEYS } from "@/features/services/useServiceQueries";

export const ADMIN_QUERY_KEYS = {
  usersAll: ["admin", "users"],
  usersList: (filters = {}) => ["admin", "users", "list", filters],
  userDetail: (userId) => ["admin", "users", "detail", userId],
  servicesAll: ["admin", "services"],
  servicesList: (filters = {}) => ["admin", "services", "list", filters],
  serviceDetail: (serviceId) => ["admin", "services", "detail", serviceId],
  bookingsAll: ["admin", "bookings"],
  bookingsList: (filters = {}) => ["admin", "bookings", "list", filters],
  paymentsAll: ["admin", "payments"],
  paymentsList: (filters = {}) => ["admin", "payments", "list", filters],
  paymentDetail: (paymentId) => ["admin", "payments", "detail", paymentId],
  reviewsAll: ["admin", "reviews"],
  reviewsList: (filters = {}) => ["admin", "reviews", "list", filters],
};

export function useAdminUsersQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.usersList(filters),
    queryFn: () => fetchAdminUsers(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useAdminUserDetailQuery(userId, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.userDetail(userId),
    queryFn: () => fetchAdminUserById(userId),
    enabled: Boolean(userId),
    ...options,
  });
}

export function useUpdateAdminUserRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }) => updateAdminUserRole({ userId, role }),
    onSuccess: (updatedUser, variables) => {
      const targetId = updatedUser?._id || variables?.userId;
      if (targetId && updatedUser) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.userDetail(targetId),
          updatedUser
        );
      }
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.usersAll });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

export function useUpdateAdminUserStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, status }) => updateAdminUserStatus({ userId, status }),
    onSuccess: (updatedUser, variables) => {
      const targetId = updatedUser?._id || variables?.userId;
      if (targetId && updatedUser) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.userDetail(targetId),
          updatedUser
        );
      }
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.usersAll });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

export function useAdminServicesQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.servicesList(filters),
    queryFn: () => fetchAdminServices(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useAdminServiceDetailQuery(serviceId, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.serviceDetail(serviceId),
    queryFn: () => fetchAdminServiceById(serviceId),
    enabled: Boolean(serviceId),
    ...options,
  });
}

export function useUpdateAdminServiceStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ serviceId, status }) =>
      updateAdminServiceStatus({ serviceId, status }),
    onSuccess: (updatedService, variables) => {
      const targetId = updatedService?._id || variables?.serviceId;
      if (targetId && updatedService) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.serviceDetail(targetId),
          updatedService
        );
      }
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.servicesAll,
      });
      queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

export function useAdminBookingsQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.bookingsList(filters),
    queryFn: () => fetchAdminBookings(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useAdminPaymentsQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.paymentsList(filters),
    queryFn: () => fetchAdminPayments(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useAdminPaymentDetailQuery(paymentId, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.paymentDetail(paymentId),
    queryFn: () => fetchAdminPaymentById(paymentId),
    enabled: Boolean(paymentId),
    ...options,
  });
}

export function useInitiateAdminRefundMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ paymentId, amount, reason }) =>
      initiateAdminRefund({ paymentId, amount, reason }),
    onSuccess: (updatedPayment, variables) => {
      const targetId = updatedPayment?._id || variables?.paymentId;
      if (targetId && updatedPayment) {
        queryClient.setQueryData(
          ADMIN_QUERY_KEYS.paymentDetail(targetId),
          updatedPayment
        );
      }
      queryClient.invalidateQueries({
        queryKey: ADMIN_QUERY_KEYS.paymentsAll,
      });
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

export function useAdminReviewsQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: ADMIN_QUERY_KEYS.reviewsList(filters),
    queryFn: () => fetchAdminReviews(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useDeleteAdminReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reviewId) => deleteAdminReview(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_QUERY_KEYS.reviewsAll });
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: SERVICE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEYS.admin() });
    },
  });
}

