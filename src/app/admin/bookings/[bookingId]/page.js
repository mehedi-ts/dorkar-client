"use client";

import { use } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { formatProviderBooking } from "@/features/bookings/providerBookings";
import { useBookingDetailQuery } from "@/features/bookings/useBookingQueries";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";

export default function AdminBookingDetailPage({ params }) {
  const { bookingId } = use(params);
  const {
    data: rawBooking,
    isLoading,
    isError,
    error,
    refetch,
  } = useBookingDetailQuery(bookingId);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading booking">
        <Skeleton className="h-12 w-48 rounded-md" />
        <Skeleton className="h-72 w-full rounded-md" />
      </div>
    );
  }

  if (isError && error?.status !== 404 && error?.status !== 400) {
    return (
      <ErrorState
        title="Unable to load booking"
        message={error?.message || "Could not fetch this booking record."}
        onRetry={refetch}
      />
    );
  }

  const booking = formatProviderBooking(rawBooking);

  if (!booking) {
    return (
      <EmptyState
        title="Booking not found"
        description="The requested booking record does not exist."
        action={
          <Link href={ROUTES.ADMIN.BOOKINGS}>
            <Button variant="primary" size="sm">
              Back to Bookings
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={ROUTES.ADMIN.BOOKINGS}
          className="text-sm font-medium text-teal hover:underline"
        >
          ← Back to Bookings
        </Link>
        <span className="font-mono text-xs text-charcoal">
          Booking ID: {booking._id}
        </span>
      </div>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-mist">
          <BookingStatusBadge status={booking.bookingStatus} />
          <BookingStatusBadge status={booking.paymentStatus} type="payment" />
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-navy">
          {booking.serviceTitle}
        </h1>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4 text-sm">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Customer
              </h2>
              <p className="mt-1 font-mono text-xs text-navy">
                <Link
                  href={ROUTES.ADMIN.USER_DETAIL(booking.customerId)}
                  className="text-teal hover:underline"
                >
                  {String(booking.customerId)}
                </Link>
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Service Provider
              </h2>
              <p className="mt-1 font-mono text-xs text-navy">
                <Link
                  href={ROUTES.ADMIN.USER_DETAIL(booking.providerId)}
                  className="text-teal hover:underline"
                >
                  {String(booking.providerId)}
                </Link>
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Appointment Schedule
              </h2>
              <p className="mt-1 font-medium text-navy">
                {formatAppointmentDate(booking.appointmentStart)}
              </p>
              <p className="text-xs text-charcoal">
                {formatAppointmentTimeRange(
                  booking.appointmentStart,
                  booking.appointmentEnd
                )}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Service Address
              </h2>
              <p className="mt-1 text-navy">
                {[
                  booking.address?.street,
                  booking.address?.area,
                  booking.address?.city,
                  booking.address?.postalCode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {booking.address?.instructions && (
                <p className="mt-1 text-xs text-charcoal">
                  Instructions: {booking.address.instructions}
                </p>
              )}
            </div>
          </div>

          <div className="bg-warm-white border border-mist rounded-md p-5 space-y-3 text-sm h-fit">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
              Price &amp; Lifecycle Audit
            </h2>
            <div className="flex justify-between">
              <span className="text-charcoal">Price snapshot</span>
              <span className="font-semibold text-navy">
                {formatCurrency(
                  booking.priceSnapshot?.amount,
                  booking.priceSnapshot?.currency
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal">Booking status</span>
              <BookingStatusBadge status={booking.bookingStatus} />
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal">Payment status</span>
              <BookingStatusBadge
                status={booking.paymentStatus}
                type="payment"
              />
            </div>
            {booking.customerNote && (
              <div className="pt-2 border-t border-mist text-xs text-charcoal">
                <p className="font-semibold text-navy">Customer Note</p>
                <p className="mt-0.5">{booking.customerNote}</p>
              </div>
            )}
            {booking.declineReason && (
              <div className="pt-2 border-t border-mist text-xs text-charcoal">
                <p className="font-semibold text-navy">Decline Reason</p>
                <p className="mt-0.5">{booking.declineReason}</p>
              </div>
            )}
            {booking.cancellationReason && (
              <div className="pt-2 border-t border-mist text-xs text-charcoal">
                <p className="font-semibold text-navy">Cancellation Reason</p>
                <p className="mt-0.5">{booking.cancellationReason}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
