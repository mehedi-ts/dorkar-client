import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createCheckoutSession, fetchCustomerPayments } from "./paymentsApi";
import { BOOKING_QUERY_KEYS } from "@/features/bookings/useBookingQueries";

export const PAYMENT_QUERY_KEYS = {
  all: ["payments"],
  customerList: (filters = {}) => ["payments", "customer", "list", filters],
};

export function useCustomerPaymentsQuery(filters = {}, options = {}) {
  return useQuery({
    queryKey: PAYMENT_QUERY_KEYS.customerList(filters),
    queryFn: () => fetchCustomerPayments(filters),
    ...options,
  });
}

export function useCreateCheckoutSessionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId) => createCheckoutSession(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAYMENT_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: BOOKING_QUERY_KEYS.all });
    },
  });
}

