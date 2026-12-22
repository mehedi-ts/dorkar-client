"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  Badge,
  BookingStatusBadge,
  Button,
  EmptyState,
  Modal,
  Textarea,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { BOOKING_STATUS } from "@/constants/statuses";
import { useMockAuth } from "@/providers/MockAuthProvider";
import { mockBookings } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import {
  enrichProviderBooking,
  getProviderBookingActions,
} from "@/features/bookings/providerBookings";

export default function ProviderBookingDetailPage({ params }) {
  const { bookingId } = use(params);
  const { user } = useMockAuth();
  const { showToast } = useToast();

  const initialRecord = mockBookings.find(
    (b) => b._id === bookingId && (!user?._id || b.providerId === user._id)
  );
  const [booking, setBooking] = useState(() =>
    initialRecord ? enrichProviderBooking(initialRecord) : null
  );
  const [isDeclineOpen, setIsDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [declineError, setDeclineError] = useState("");

  if (!booking) {
    return (
      <EmptyState
        title="Booking not found"
        description="This booking could not be located or is not assigned to your provider account."
        action={
          <Link href={ROUTES.PROVIDER.BOOKINGS}>
            <Button variant="primary" size="sm">
              Back to Bookings
            </Button>
          </Link>
        }
      />
    );
  }

  const actions = getProviderBookingActions(booking);

  const handleApprove = () => {
    if (!actions.canApprove) return;
    setBooking((prev) => ({
      ...prev,
      bookingStatus: BOOKING_STATUS.APPROVED,
      approvedAt: new Date().toISOString(),
    }));
    showToast({
      title: "Booking approved (Mock)",
      message: "The customer will be notified of your confirmation.",
      tone: "success",
    });
  };

  const handleComplete = () => {
    if (!actions.canComplete) return;
    setBooking((prev) => ({
      ...prev,
      bookingStatus: BOOKING_STATUS.COMPLETED,
      completedAt: new Date().toISOString(),
    }));
    showToast({
      title: "Job marked completed (Mock)",
      message: "This booking is now eligible for customer review.",
      tone: "success",
    });
  };

  const handleConfirmDecline = () => {
    if (!actions.canDecline) return;
    if (!declineReason.trim()) {
      setDeclineError("Please provide a reason for declining.");
      return;
    }

    setBooking((prev) => ({
      ...prev,
      bookingStatus: BOOKING_STATUS.DECLINED,
      declineReason: declineReason.trim(),
      declinedAt: new Date().toISOString(),
    }));
    setIsDeclineOpen(false);
    setDeclineReason("");
    setDeclineError("");

    showToast({
      title: "Booking declined (Mock)",
      message: "Slot released. Refund status updates separately upon Stripe confirmation.",
      tone: "info",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={ROUTES.PROVIDER.BOOKINGS}
          className="text-sm font-medium text-teal hover:underline"
        >
          ← Back to Bookings
        </Link>
        <span className="font-mono text-xs text-charcoal">
          Booking ID: {booking._id}
        </span>
      </div>

      <section className="bg-surface border border-mist rounded-md p-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-mist">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="neutral">{booking.serviceCategory}</Badge>
              <BookingStatusBadge status={booking.bookingStatus} />
              <BookingStatusBadge
                status={booking.paymentStatus}
                type="payment"
              />
            </div>
            <h1 className="mt-2.5 font-display text-2xl font-bold text-navy">
              {booking.serviceTitle}
            </h1>
            <p className="mt-1 text-sm text-charcoal">
              Customer:{" "}
              <span className="font-medium text-navy">
                {booking.customerName}
              </span>
              {booking.customerPhone ? ` · ${booking.customerPhone}` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {actions.canApprove && (
              <Button variant="secondary" onClick={handleApprove}>
                Accept Request
              </Button>
            )}
            {actions.canDecline && (
              <Button variant="danger" onClick={() => setIsDeclineOpen(true)}>
                Decline Request
              </Button>
            )}
            {actions.canComplete && (
              <Button variant="primary" onClick={handleComplete}>
                Mark as Completed
              </Button>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Appointment Schedule
              </h2>
              <p className="mt-1.5 text-sm font-medium text-navy">
                {formatAppointmentDate(booking.appointmentStart)}
              </p>
              <p className="text-sm text-charcoal">
                {formatAppointmentTimeRange(
                  booking.appointmentStart,
                  booking.appointmentEnd
                )}
                {booking.serviceDuration
                  ? ` (${booking.serviceDuration} min)`
                  : ""}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                Customer Service Address
              </h2>
              <p className="mt-1.5 text-sm text-navy">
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
                  Access note: {booking.address.instructions}
                </p>
              )}
            </div>

            {booking.customerNote && (
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                  Customer Note
                </h2>
                <p className="mt-1.5 text-sm text-charcoal bg-warm-white border border-mist rounded-sm p-3">
                  {booking.customerNote}
                </p>
              </div>
            )}
          </div>

          <div className="bg-warm-white border border-mist rounded-md p-5 space-y-4 h-fit">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal">
              Price Snapshot &amp; Status Rules
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal">Locked service price</dt>
                <dd className="font-semibold text-navy">
                  {formatCurrency(
                    booking.priceSnapshot?.amount,
                    booking.priceSnapshot?.currency
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal">Booking status</dt>
                <dd>
                  <BookingStatusBadge status={booking.bookingStatus} />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal">Payment status</dt>
                <dd>
                  <BookingStatusBadge
                    status={booking.paymentStatus}
                    type="payment"
                  />
                </dd>
              </div>
            </dl>

            <p className="text-xs text-charcoal pt-2 border-t border-mist">
              Payment status is managed exclusively via verified Stripe webhooks
              and cannot be edited manually by providers.
            </p>

            {booking.declineReason && (
              <div className="pt-2 border-t border-mist text-xs text-charcoal">
                <p className="font-semibold text-navy">Decline Reason</p>
                <p className="mt-1">{booking.declineReason}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Modal
        isOpen={isDeclineOpen}
        onClose={() => setIsDeclineOpen(false)}
        title="Decline booking request"
        description={`Confirm declining "${booking.serviceTitle}" for ${booking.customerName}.`}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsDeclineOpen(false)}>
              Back
            </Button>
            <Button variant="danger" onClick={handleConfirmDecline}>
              Confirm Decline
            </Button>
          </>
        }
      >
        <Textarea
          label="Reason for declining"
          placeholder="e.g. Provider is unavailable for this slot."
          rows={3}
          required
          value={declineReason}
          onChange={(e) => {
            setDeclineReason(e.target.value);
            if (declineError) setDeclineError("");
          }}
          error={declineError}
        />
      </Modal>
    </div>
  );
}

