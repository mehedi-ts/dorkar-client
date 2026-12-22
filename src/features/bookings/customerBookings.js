import { BOOKING_STATUS } from "@/constants/statuses";
import { mockServices, mockUsers } from "@/mocks";

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

/**
 * Enriches a booking document with its service and provider summary
 * for frontend-first display.
 */
export function enrichCustomerBooking(booking) {
  const service = mockServices.find((s) => s._id === booking.serviceId) || null;
  const provider = mockUsers.find((u) => u._id === booking.providerId) || null;

  return {
    ...booking,
    serviceTitle: booking.priceSnapshot?.serviceTitle || service?.title || "Service",
    serviceCategory: service?.category || "Home Service",
    serviceDuration: service?.duration || null,
    providerName: provider?.providerProfile?.businessName || provider?.name || "Service Provider",
    providerPersonName: provider?.name || "",
    providerImage: provider?.image || null,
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

