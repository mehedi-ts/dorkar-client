"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  BookingStatusBadge,
  Button,
  EmptyState,
  ErrorState,
  Modal,
  Skeleton,
  Textarea,
  useToast,
} from "@/components";
import { ROUTES } from "@/constants/routes";
import { formatCurrency } from "@/utils/formatCurrency";
import {
  formatAppointmentDate,
  formatAppointmentTimeRange,
} from "@/utils/formatDate";
import {
  formatProviderBooking,
  getProviderBookingActions,
} from "@/features/bookings/providerBookings";
import {
  useApproveBookingMutation,
  useBookingDetailQuery,
  useCompleteBookingMutation,
  useDeclineBookingMutation,
} from "@/features/bookings/useBookingQueries";

export default function ProviderBookingDetailPage({ params }) {
  const { bookingId } = use(params);
  const { showToast } = useToast();

  const [isDeclineOpen, setIsDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [declineError, setDeclineError] = useState("");

  const {
    data: rawBooking,
    isLoading,
    isError,
    error,
    refetch,
  } = useBookingDetailQuery(bookingId);

  const approveMutation = useApproveBookingMutation();
  const declineMutation = useDeclineBookingMutation();
  const completeMutation = useCompleteBookingMutation();

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading booking">
        <Skeleton className="h-12 w-48 rounded-md" />
        <Skeleton className="h-80 w-full rounded-md" />
      </div>
    );
  }

  if (isError && error?.status !== 404 && error?.status !== 400) {
    return (
      <ErrorState
        title={
          error?.status === 403
            ? "Access denied"
            : "Unable to load booking details"
        }
        description={
          error?.message || "We could not load this booking right now."
        }
        onRetry={error?.status === 403 ? undefined : refetch}
      />
    );
  }

  const booking = formatProviderBooking(rawBooking);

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
  const isMutating =
    approveMutation.isPending ||
    declineMutation.isPending ||
    completeMutation.isPending;

  const handleApprove = async () => {
    if (!actions.canApprove || isMutating) return;
    try {
      await approveMutation.mutateAsync(booking._id);
      showToast({
        title: "Booking approved",
        message: "The booking is now confirmed.",
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Approval failed",
        message: err?.message || "Unable to approve this booking.",
        tone: "danger",
      });
    }
  };

  const handleComplete = async () => {
    if (!actions.canComplete || isMutating) return;
    try {
      await completeMutation.mutateAsync(booking._id);
      showToast({
        title: "Job marked completed",
        message: "This booking is now eligible for customer review.",
        tone: "success",
      });
    } catch (err) {
      showToast({
        title: "Completion failed",
        message: err?.message || "Unable to mark booking completed.",
        tone: "danger",
      });
    }
  };

  const handleConfirmDecline = async () => {
    if (!actions.canDecline || isMutating) return;
    const trimmed = declineReason.trim();
    if (trimmed.length > 500) {
      setDeclineError("Reason cannot exceed 500 characters.");
      return;
    }

    try {
      await declineMutation.mutateAsync({
        bookingId: booking._id,
        reason: trimmed || undefined,
      });
      setIsDeclineOpen(false);
      setDeclineReason("");
      setDeclineError("");
      showToast({
        title: "Booking declined",
        message: "The booking has been declined.",
        tone: "info",
      });
    } catch (err) {
      setDeclineError(err?.message || "Unable to decline this booking.");
    }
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
              Customer ID:{" "}
              <span className="font-mono text-navy">
                {String(booking.customerId)}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {actions.canApprove && (
              <Button
                variant="secondary"
                size="md"
                isLoading={approveMutation.isPending}
                disabled={isMutating}
                onClick={handleApprove}
              >
                Approve Booking
              </Button>
            )}
            {actions.canDecline && (
              <Button
                variant="danger"
                size="md"
                disabled={isMutating}
                onClick={() => setIsDeclineOpen(true)}
              >
                Decline
              </Button>
            )}
            {actions.canComplete && (
              <Button
                variant="primary"
                size="md"
                isLoading={completeMutation.isPending}
                disabled={isMutating}
                onClick={handleComplete}
              >
                Mark Completed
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
              Booking Amount &amp; Status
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

            {booking.declineReason && (
              <div className="pt-3 border-t border-mist text-xs text-charcoal">
                <p className="font-semibold text-navy">Decline Reason</p>
                <p className="mt-1">{booking.declineReason}</p>
              </div>
            )}

            {booking.cancellationReason && (
              <div className="pt-3 border-t border-mist text-xs text-charcoal">
                <p className="font-semibold text-navy">Cancellation Reason</p>
                <p className="mt-1">{booking.cancellationReason}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Modal
        isOpen={isDeclineOpen}
        onClose={() => !declineMutation.isPending && setIsDeclineOpen(false)}
        title="Decline booking"
        description={`Decline "${booking.serviceTitle}"?`}
        footer={
          <>
            <Button
              variant="outline"
              disabled={declineMutation.isPending}
              onClick={() => setIsDeclineOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={declineMutation.isPending}
              disabled={declineMutation.isPending}
              onClick={handleConfirmDecline}
            >
              Confirm Decline
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-xs text-charcoal bg-warm-white border border-mist rounded-sm px-3 py-2">
            Paid declined bookings trigger automatic refund initiation; refund
            status updates once confirmed by Stripe.
          </p>
          <Textarea
            label="Reason for declining (optional)"
            placeholder="e.g. Unavailable during that time window."
            rows={3}
            value={declineReason}
            onChange={(e) => {
              setDeclineReason(e.target.value);
              if (declineError) setDeclineError("");
            }}
            error={declineError}
          />
        </div>
      </Modal>
    </div>
  );
}
