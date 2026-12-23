import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  approveProviderBooking,
  cancelCustomerBooking,
  completeProviderBooking,
  createBooking,
  declineProviderBooking,
  fetchBookingById,
  fetchCustomerBookings,
  fetchProviderBookings,
} from "./bookingsApi";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboards/useDashboardQueries";

export const BOOKING_QUERY_KEYS = {
  all: ["bookings"],
  customerList: (filters = {}) => ["bookings", "customer", "list", filters],
  providerList: (filters = {}) => ["bookings", "provider", "list", filters],
  detail: (bookingId) => ["bookings", "detail", bookingId],
};

export function useCustomerBookingsQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: BOOKING_QUERY_KEYS.customerList(filters),
    queryFn: () => fetchCustomerBookings(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useBookingDetailQuery(bookingId, options = {}) {
  return useQuery({
    queryKey: BOOKING_QUERY_KEYS.detail(bookingId),
    queryFn: () => fetchBookingById(bookingId),
    enabled: Boolean(bookingId),
    ...options,
  });
}

export function useCreateBookingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => createBooking(payload),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.customer(),
      });
      if (booking?._id) {
        queryClient.setQueryData(BOOKING_QUERY_KEYS.detail(booking._id), booking);
      }
    },
  });
}

export function useCancelCustomerBookingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, reason }) =>
      cancelCustomerBooking({ bookingId, reason }),
    onSuccess: (updatedBooking, variables) => {
      const targetId = updatedBooking?._id || variables?.bookingId;
      if (targetId && updatedBooking) {
        queryClient.setQueryData(
          BOOKING_QUERY_KEYS.detail(targetId),
          updatedBooking
        );
      }
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.customer(),
      });
    },
  });
}

export function useProviderBookingsQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: BOOKING_QUERY_KEYS.providerList(filters),
    queryFn: () => fetchProviderBookings(filters),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useApproveBookingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId) => approveProviderBooking(bookingId),
    onSuccess: (updatedBooking, bookingId) => {
      const targetId = updatedBooking?._id || bookingId;
      if (targetId && updatedBooking) {
        queryClient.setQueryData(
          BOOKING_QUERY_KEYS.detail(targetId),
          updatedBooking
        );
      }
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
    },
  });
}

export function useDeclineBookingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ bookingId, reason }) =>
      declineProviderBooking({ bookingId, reason }),
    onSuccess: (updatedBooking, variables) => {
      const targetId = updatedBooking?._id || variables?.bookingId;
      if (targetId && updatedBooking) {
        queryClient.setQueryData(
          BOOKING_QUERY_KEYS.detail(targetId),
          updatedBooking
        );
      }
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.providerEarnings(),
      });
    },
  });
}

export function useCompleteBookingMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId) => completeProviderBooking(bookingId),
    onSuccess: (updatedBooking, bookingId) => {
      const targetId = updatedBooking?._id || bookingId;
      if (targetId && updatedBooking) {
        queryClient.setQueryData(
          BOOKING_QUERY_KEYS.detail(targetId),
          updatedBooking
        );
      }
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.provider(),
      });
      queryClient.invalidateQueries({
        queryKey: DASHBOARD_QUERY_KEYS.providerEarnings(),
      });
    },
  });
}

