import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  cancelCustomerBooking,
  createBooking,
  fetchBookingById,
  fetchCustomerBookings,
} from "./bookingsApi";
import { DASHBOARD_QUERY_KEYS } from "@/features/dashboards/useDashboardQueries";

export const BOOKING_QUERY_KEYS = {
  all: ["bookings"],
  customerList: (filters = {}) => ["bookings", "customer", "list", filters],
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

