import { BOOKING_STATUS, PAYMENT_STATUS } from "@/constants/statuses";

export const mockBookings = [
  {
    _id: "65d000000000000000000001",
    customerId: "65a000000000000000000001",
    providerId: "65a000000000000000000002",
    serviceId: "65b000000000000000000001",
    appointmentStart: "2027-01-10T03:00:00.000Z",
    appointmentEnd: "2027-01-10T05:00:00.000Z",
    address: {
      street: "House 14, Road 6",
      area: "Dhanmondi",
      city: "Dhaka",
      postalCode: "1209",
      instructions: "Call upon arrival at the gate.",
    },
    customerNote: "Please bring eco-friendly floor cleaner.",
    priceSnapshot: {
      amount: 250000,
      currency: "BDT",
      serviceTitle: "Home Deep Cleaning",
    },
    paymentStatus: PAYMENT_STATUS.PAID,
    bookingStatus: BOOKING_STATUS.PENDING_APPROVAL,
    createdAt: "2026-12-20T10:00:00.000Z",
  },
  {
    _id: "65d000000000000000000002",
    customerId: "65a000000000000000000001",
    providerId: "65a000000000000000000002",
    serviceId: "65b000000000000000000002",
    appointmentStart: "2026-12-15T05:00:00.000Z",
    appointmentEnd: "2026-12-15T06:30:00.000Z",
    address: {
      street: "House 14, Road 6",
      area: "Dhanmondi",
      city: "Dhaka",
      postalCode: "1209",
      instructions: "",
    },
    priceSnapshot: {
      amount: 150000,
      currency: "BDT",
      serviceTitle: "Split AC Servicing & Gas Check",
    },
    paymentStatus: PAYMENT_STATUS.PAID,
    bookingStatus: BOOKING_STATUS.COMPLETED,
    approvedAt: "2026-12-14T12:00:00.000Z",
    completedAt: "2026-12-15T06:40:00.000Z",
    createdAt: "2026-12-14T09:00:00.000Z",
  },
];

