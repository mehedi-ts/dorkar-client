"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Badge,
  BookingStatusBadge,
  Button,
  Skeleton,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { PAYMENT_STATUS } from "@/constants/statuses";
import { useBookingDetailQuery } from "@/features/bookings/useBookingQueries";
import { useCustomerPaymentsQuery } from "@/features/payments/usePaymentQueries";
import { useAuth } from "@/providers/AuthProvider";

export function CheckoutSuccessClient() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") || "";
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const {
    data: paymentsData,
    isLoading: isPaymentsLoading,
    isFetching,
    refetch: refetchPayments,
  } = useCustomerPaymentsQuery(
    { limit: 20 },
    { enabled: Boolean(isAuthenticated && sessionId) }
  );

  const matchedPayment = (paymentsData?.items ?? []).find(
    (p) => p.checkoutSessionId === sessionId
  );

  const { data: booking, isLoading: isBookingLoading } = useBookingDetailQuery(
    matchedPayment?.bookingId,
    { enabled: Boolean(isAuthenticated && matchedPayment?.bookingId) }
  );

  const isChecking =
    isAuthLoading ||
    (isAuthenticated && sessionId && (isPaymentsLoading || isBookingLoading));

  const isPaid = matchedPayment?.status === PAYMENT_STATUS.PAID;

  return (
    <div className="max-w-lg w-full bg-surface border border-mist rounded-md p-6 sm:p-8 text-center space-y-4">
      {isChecking ? (
        <div className="space-y-3" aria-busy="true" aria-label="Checking payment status">
          <Skeleton className="h-6 w-40 mx-auto" />
          <Skeleton className="h-8 w-64 mx-auto" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : (
        <>
          <Badge variant={isPaid ? "teal" : "warning"}>
            {isPaid ? "Payment Confirmed" : "Verification Pending"}
          </Badge>

          <h1 className="font-display text-2xl font-bold text-navy">
            {isPaid
              ? "Payment verified"
              : "Payment verification in progress"}
          </h1>

          <p className="text-sm text-charcoal leading-relaxed">
            {isPaid
              ? "Stripe webhook confirmation has been received. Your booking is now awaiting provider approval."
              : "Returning from Stripe Checkout does not by itself confirm payment. We are waiting for backend Stripe webhook confirmation."}
          </p>

          {(booking || matchedPayment) && (
            <div className="bg-warm-white border border-mist rounded-sm p-3 flex flex-wrap items-center justify-center gap-2">
              {booking?.bookingStatus && (
                <BookingStatusBadge status={booking.bookingStatus} />
              )}
              {(booking?.paymentStatus || matchedPayment?.status) && (
                <BookingStatusBadge
                  status={booking?.paymentStatus || matchedPayment?.status}
                  type="payment"
                />
              )}
            </div>
          )}

          <div className="pt-2 flex flex-wrap justify-center gap-3">
            {isAuthenticated && sessionId && !isPaid && (
              <Button
                variant="secondary"
                isLoading={isFetching}
                onClick={() => refetchPayments()}
              >
                Check Status
              </Button>
            )}
            <Link
              href={
                matchedPayment?.bookingId
                  ? ROUTES.CUSTOMER.BOOKING_DETAIL(matchedPayment.bookingId)
                  : ROUTES.CUSTOMER.BOOKINGS
              }
            >
              <Button variant="primary">
                {matchedPayment?.bookingId
                  ? "View Booking Details"
                  : "View My Bookings"}
              </Button>
            </Link>
            <Link href={ROUTES.SERVICES}>
              <Button variant="outline">Browse More Services</Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

