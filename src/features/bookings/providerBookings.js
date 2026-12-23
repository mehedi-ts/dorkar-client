import { BOOKING_STATUS, PAYMENT_STATUS } from "@/constants/statuses";

/**
 * Formats a backend booking document for provider UI display
 * using its immutable priceSnapshot and address.
 */
export function formatProviderBooking(booking) {
  if (!booking) return null;

  return {
    ...booking,
    serviceTitle:
      booking.priceSnapshot?.serviceTitle ||
      booking.service?.title ||
      "Service",
    customerName: booking.customer?.name || "Customer",
  };
}

/**
 * Validates allowed provider booking status transitions:
 * - pending_approval + paid -> approved
 * - pending_approval -> declined
 * - approved -> completed
 */
export function getProviderBookingActions(booking) {
  if (!booking) {
    return { canApprove: false, canDecline: false, canComplete: false };
  }

  return {
    canApprove:
      booking.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL &&
      booking.paymentStatus === PAYMENT_STATUS.PAID,
    canDecline: booking.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL,
    canComplete: booking.bookingStatus === BOOKING_STATUS.APPROVED,
  };
}

export { formatProviderBooking as enrichProviderBooking };
