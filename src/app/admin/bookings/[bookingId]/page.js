"use client";

import { use } from "react";
import Link from "next/link";
import {
  Badge,
  BookingStatusBadge,
  Button,
  EmptyState,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { mockBookings, mockUsers } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import { enrichProviderBooking } from "@/features/bookings/providerBookings";

export default function AdminBookingDetailPage({ params }) {
  const { bookingId } = use(params);
  const rawBooking = mockBookings.find((b) => b._id === bookingId);

  if (!rawBooking) {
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

  const booking = enrichProviderBooking(rawBooking);
  const provider = mockUsers.find((u) => u._id === booking.providerId);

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
          <Badge variant="neutral">{booking.serviceCategory}</Badge>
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
              <p className="mt-1 font-medium text-navy">
                <Link
                  href={ROUTES.ADMIN.USER_DETAIL(booking.customerId)}
                  className="text-teal hover:underline"
                >
                  {booking.customerName}
                </Link>
              </p>
              {booking.customerEmail && (
                <p className="text-xs text-charcoal">{booking.customerEmail}</p>
              )}
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Service Provider
              </h2>
              <p className="mt-1 font-medium text-navy">
                <Link
                  href={ROUTES.ADMIN.USER_DETAIL(booking.providerId)}
                  className="text-teal hover:underline"
                >
                  {provider?.providerProfile?.businessName ||
                    provider?.name ||
                    "Provider"}
                </Link>
              </p>
              {provider?.email && (
                <p className="text-xs text-charcoal">{provider.email}</p>
              )}
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Appointment &amp; Address
              </h2>
              <p className="mt-1 font-medium text-navy">
                {formatAppointmentDate(booking.appointmentStart)} ·{" "}
                {formatAppointmentTimeRange(
                  booking.appointmentStart,
                  booking.appointmentEnd
                )}
              </p>
              <p className="mt-1 text-charcoal">
                {[
                  booking.address?.street,
                  booking.address?.area,
                  booking.address?.city,
                  booking.address?.postalCode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          </div>

          <div className="bg-warm-white border border-mist rounded-md p-5 space-y-4 h-fit text-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
              Price Snapshot &amp; Audit History
            </h2>
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-charcoal">Locked amount</dt>
                <dd className="font-semibold text-navy">
                  {formatCurrency(
                    booking.priceSnapshot?.amount,
                    booking.priceSnapshot?.currency
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal">Created</dt>
                <dd className="text-navy">
                  {formatAppointmentDate(booking.createdAt)}
                </dd>
              </div>
              {booking.approvedAt && (
                <div className="flex justify-between">
                  <dt className="text-charcoal">Approved</dt>
                  <dd className="text-navy">
                    {formatAppointmentDate(booking.approvedAt)}
                  </dd>
                </div>
              )}
              {booking.completedAt && (
                <div className="flex justify-between">
                  <dt className="text-charcoal">Completed</dt>
                  <dd className="text-navy">
                    {formatAppointmentDate(booking.completedAt)}
                  </dd>
                </div>
              )}
              {booking.cancelledAt && (
                <div className="flex justify-between">
                  <dt className="text-charcoal">Cancelled</dt>
                  <dd className="text-navy">
                    {formatAppointmentDate(booking.cancelledAt)} (
                    {booking.cancelledBy || "user"})
                  </dd>
                </div>
              )}
              {booking.declinedAt && (
                <div className="flex justify-between">
                  <dt className="text-charcoal">Declined</dt>
                  <dd className="text-navy">
                    {formatAppointmentDate(booking.declinedAt)}
                  </dd>
                </div>
              )}
            </dl>

            {(booking.cancellationReason || booking.declineReason) && (
              <p className="text-xs text-charcoal pt-2 border-t border-mist">
                Reason: {booking.cancellationReason || booking.declineReason}
              </p>
            )}

            <p className="text-xs text-charcoal pt-2 border-t border-mist">
              Read-only audit view. Booking and payment state transitions are
              enforced strictly by backend workflows.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

