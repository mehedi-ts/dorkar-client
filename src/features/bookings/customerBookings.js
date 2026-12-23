import { BOOKING_STATUS } from "@/constants/statuses";

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

/**
 * Formats a backend booking document for customer UI display
 * using its immutable priceSnapshot and optional populated references.
 */
export function formatCustomerBooking(booking) {
  if (!booking) return null;

  return {
    ...booking,
    serviceTitle:
      booking.priceSnapshot?.serviceTitle ||
      booking.service?.title ||
      "Service",
    amount: booking.priceSnapshot?.amount ?? 0,
    currency: booking.priceSnapshot?.currency || "BDT",
    providerName:
      booking.provider?.providerProfile?.businessName ||
      booking.provider?.name ||
      "Service Provider",
  };
}

/**
 * Checks whether a customer can cancel a booking per Architecture Decision PD-02:
 * - pending_payment: eligible
 * - pending_approval: eligible
 * - approved: eligible up to 24 hours before appointmentStart
 * - completed / declined / cancelled: not eligible
 */
export function getCustomerCancellationInfo(booking, referenceNowMs) {
  if (!booking) {
    return { canCancel: false, reason: "Booking not found." };
  }

  if (
    booking.bookingStatus === BOOKING_STATUS.PENDING_PAYMENT ||
    booking.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL
  ) {
    return {
      canCancel: true,
      refundNote:
        booking.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL
          ? "Eligible for a full refund upon cancellation."
          : "No payment captured; reservation will be released.",
    };
  }

  if (booking.bookingStatus === BOOKING_STATUS.APPROVED) {
    const startMs = new Date(booking.appointmentStart).getTime();
    const nowMs = referenceNowMs ?? Date.now();
    if (startMs - nowMs >= TWENTY_FOUR_HOURS_MS) {
      return {
        canCancel: true,
        refundNote:
          "Cancelled at least 24 hours before appointment — eligible for a full refund.",
      };
    }
    return {
      canCancel: false,
      reason:
        "Approved bookings within 24 hours of appointment require manual admin review.",
    };
  }

  return {
    canCancel: false,
    reason: "This booking can no longer be cancelled.",
  };
}
