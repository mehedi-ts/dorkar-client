import { PAYMENT_STATUS } from "@/constants/statuses";

export const mockPayments = [
  {
    _id: "65e000000000000000000001",
    bookingId: "65d000000000000000000001",
    customerId: "65a000000000000000000001",
    amount: 250000,
    currency: "BDT",
    gateway: "stripe",
    checkoutSessionId: "cs_test_mock_001",
    paymentIntentId: "pi_test_mock_001",
    status: PAYMENT_STATUS.PAID,
    paidAt: "2026-12-20T10:05:00.000Z",
    createdAt: "2026-12-20T10:01:00.000Z",
  },
  {
    _id: "65e000000000000000000002",
    bookingId: "65d000000000000000000002",
    customerId: "65a000000000000000000001",
    amount: 150000,
    currency: "BDT",
    gateway: "stripe",
    checkoutSessionId: "cs_test_mock_002",
    paymentIntentId: "pi_test_mock_002",
    status: PAYMENT_STATUS.PAID,
    paidAt: "2026-12-14T09:04:00.000Z",
    createdAt: "2026-12-14T09:01:00.000Z",
  },
];

