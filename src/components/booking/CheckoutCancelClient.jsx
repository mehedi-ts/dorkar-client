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
import { useBookingDetailQuery } from "@/features/bookings/useBookingQueries";
import { useAuth } from "@/providers/AuthProvider";

export function CheckoutCancelClient() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") || "";
  const { isAuthenticated } = useAuth();

  const { data: booking, isLoading } = useBookingDetailQuery(bookingId, {
    enabled: Boolean(isAuthenticated && bookingId),
  });

  return (
    <div className="max-w-lg w-full bg-surface border border-mist rounded-md p-6 sm:p-8 text-center space-y-4">
      <Badge variant="warning">Payment Cancelled</Badge>
      <h1 className="font-display text-2xl font-bold text-navy">
        Checkout was not completed
      </h1>
      <p className="text-sm text-charcoal leading-relaxed">
        No payment was captured. Unpaid reservations remain active for 15
        minutes before releasing the slot automatically (PD-01).
      </p>

      {isLoading ? (
        <Skeleton className="h-10 w-48 mx-auto" />
      ) : (
        booking && (
          <div className="bg-warm-white border border-mist rounded-sm p-3 flex flex-wrap items-center justify-center gap-2">
            <BookingStatusBadge status={booking.bookingStatus} />
            <BookingStatusBadge status={booking.paymentStatus} type="payment" />
          </div>
        )
      )}

      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link
          href={
            bookingId
              ? ROUTES.CUSTOMER.BOOKING_DETAIL(bookingId)
              : ROUTES.CUSTOMER.BOOKINGS
          }
        >
          <Button variant="primary">
            {bookingId ? "Return to Booking" : "Go to My Bookings"}
          </Button>
        </Link>
        <Link href={ROUTES.SERVICES}>
          <Button variant="outline">Return to Services</Button>
        </Link>
      </div>
    </div>
  );
}

