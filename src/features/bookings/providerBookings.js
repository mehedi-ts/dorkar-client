import { BOOKING_STATUS } from "@/constants/statuses";
import { mockPayments, mockServices, mockUsers } from "@/mocks";

/**
 * Enriches a booking document with customer, service, and payment metadata
 * for provider booking & earnings management.
 */
export function enrichProviderBooking(booking) {
  const customer = mockUsers.find((u) => u._id === booking.customerId) || null;
  const service = mockServices.find((s) => s._id === booking.serviceId) || null;
  const payment =
    mockPayments.find((p) => p.bookingId === booking._id) || null;

  return {
    ...booking,
    customerName: customer?.name || "Customer",
    customerEmail: customer?.email || "",
    customerPhone: customer?.phone || "",
    serviceTitle:
      booking.priceSnapshot?.serviceTitle || service?.title || "Service",
    serviceCategory: service?.category || "Home Service",
    serviceDuration: service?.duration || null,
    paymentId: payment?._id || null,
    paymentPaidAt: payment?.paidAt || null,
  };
}

/**
 * Validates allowed provider booking status transitions per API-SD.md §12.1:
 * - pending_approval -> approved | declined
 * - approved -> completed
 */
export function getProviderBookingActions(booking) {
  if (!booking) {
    return { canApprove: false, canDecline: false, canComplete: false };
  }

  return {
    canApprove: booking.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL,
    canDecline: booking.bookingStatus === BOOKING_STATUS.PENDING_APPROVAL,
    canComplete: booking.bookingStatus === BOOKING_STATUS.APPROVED,
  };
}

