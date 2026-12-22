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
import { mockBookings } from "@/mocks";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import {
  enrichCustomerBooking,
  getCustomerCancellationInfo,
} from "@/features/bookings/customerBookings";

export default function CustomerBookingDetailPage({ params }) {
  const { bookingId } = use(params);
  const { showToast } = useToast();

  const initialRecord = mockBookings.find((b) => b._id === bookingId);
  const [booking, setBooking] = useState(() =>
    initialRecord ? enrichCustomerBooking(initialRecord) : null
  );
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");

  if (!booking) {
    return (
      <EmptyState
        title="Booking not found"
        description="The requested booking could not be located in your history."
        action={
          <Link href={ROUTES.CUSTOMER.BOOKINGS}>
            <Button variant="primary" size="sm">
              Back to My Bookings
            </Button>
          </Link>
        }
      />
    );
  }

  const cancellation = getCustomerCancellationInfo(booking);

  const handleConfirmCancel = () => {
    if (!cancelReason.trim()) {
      setCancelError("Please provide a reason for cancelling this booking.");
      return;
    }

    setBooking((prev) => ({
      ...prev,
      bookingStatus: BOOKING_STATUS.CANCELLED,
      cancellationReason: cancelReason.trim(),
      cancelledBy: "customer",
      cancelledAt: new Date().toISOString(),
    }));
    setIsCancelOpen(false);
    setCancelReason("");
    setCancelError("");

    showToast({
      title: "Booking cancelled (Mock)",
      message: "Your appointment slot has been released.",
      tone: "info",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={ROUTES.CUSTOMER.BOOKINGS}
          className="text-sm font-medium text-teal hover:underline"
        >
          ← Back to My Bookings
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
              Provided by{" "}
              <Link
                href={ROUTES.PROVIDER_PROFILE(booking.providerId)}
                className="font-medium text-teal hover:underline"
              >
                {booking.providerName}
              </Link>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {booking.bookingStatus === BOOKING_STATUS.PENDING_PAYMENT && (
              <Button
                variant="secondary"
                size="md"
                onClick={() =>
                  showToast({
                    title: "Stripe Checkout (Mock)",
                    message:
                      "Payment session creation will connect in Phase 9/11.",
                    tone: "info",
                  })
                }
              >
                Complete Payment
              </Button>
            )}

            {booking.bookingStatus === BOOKING_STATUS.COMPLETED && (
              <Button
                variant="secondary"
                size="md"
                onClick={() =>
                  showToast({
                    title: "Review Eligibility",
                    message:
                      "Completed bookings are eligible for customer reviews.",
                    tone: "success",
                  })
                }
              >
                Leave a Review
              </Button>
            )}

            {cancellation.canCancel && (
              <Button
                variant="danger"
                size="md"
                onClick={() => setIsCancelOpen(true)}
              >
                Cancel Booking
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
                Service Address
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
              Price Breakdown (Locked Snapshot)
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal">Service rate</dt>
                <dd className="font-medium text-navy">
                  {formatCurrency(
                    booking.priceSnapshot?.amount,
                    booking.priceSnapshot?.currency
                  )}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-mist text-base font-semibold">
                <dt className="text-navy">Total</dt>
                <dd className="text-navy">
                  {formatCurrency(
                    booking.priceSnapshot?.amount,
                    booking.priceSnapshot?.currency
                  )}
                </dd>
              </div>
            </dl>

            {booking.cancellationReason && (
              <div className="pt-3 border-t border-mist text-xs text-charcoal">
                <p className="font-semibold text-navy">Cancellation Record</p>
                <p className="mt-1">Reason: {booking.cancellationReason}</p>
                {booking.cancelledBy && (
                  <p className="mt-0.5">Cancelled by: {booking.cancelledBy}</p>
                )}
              </div>
            )}

            {!cancellation.canCancel && cancellation.reason && (
              <p className="text-xs text-charcoal pt-2 border-t border-mist">
                {cancellation.reason}
              </p>
            )}
          </div>
        </div>
      </section>

      <Modal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        title="Cancel booking"
        description={`Confirm cancellation for "${booking.serviceTitle}".`}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsCancelOpen(false)}>
              Keep Booking
            </Button>
            <Button variant="danger" onClick={handleConfirmCancel}>
              Confirm Cancellation
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {cancellation.refundNote && (
            <p className="text-xs text-charcoal bg-warm-white border border-mist rounded-sm px-3 py-2">
              {cancellation.refundNote}
            </p>
          )}
          <Textarea
            label="Reason for cancellation"
            placeholder="e.g. My schedule has changed."
            rows={3}
            required
            value={cancelReason}
            onChange={(e) => {
              setCancelReason(e.target.value);
              if (cancelError) setCancelError("");
            }}
            error={cancelError}
          />
        </div>
      </Modal>
    </div>
  );
}

