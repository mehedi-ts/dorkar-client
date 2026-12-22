export const BOOKING_STATUS = {
  PENDING_PAYMENT: "pending_payment",
  PENDING_APPROVAL: "pending_approval",
  APPROVED: "approved",
  DECLINED: "declined",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

export const BOOKING_STATUS_LABELS = {
  [BOOKING_STATUS.PENDING_PAYMENT]: "Pending Payment",
  [BOOKING_STATUS.PENDING_APPROVAL]: "Pending Approval",
  [BOOKING_STATUS.APPROVED]: "Approved",
  [BOOKING_STATUS.DECLINED]: "Declined",
  [BOOKING_STATUS.COMPLETED]: "Completed",
  [BOOKING_STATUS.CANCELLED]: "Cancelled",
};

export const PAYMENT_STATUS = {
  INITIATED: "initiated",
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  CANCELLED: "cancelled",
  REFUNDED: "refunded",
};

export const PAYMENT_STATUS_LABELS = {
  [PAYMENT_STATUS.INITIATED]: "Initiated",
  [PAYMENT_STATUS.PENDING]: "Pending",
  [PAYMENT_STATUS.PAID]: "Paid",
  [PAYMENT_STATUS.FAILED]: "Failed",
  [PAYMENT_STATUS.CANCELLED]: "Cancelled",
  [PAYMENT_STATUS.REFUNDED]: "Refunded",
};

export const SERVICE_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

export const USER_STATUS = {
  ACTIVE: "active",
  BLOCKED: "blocked",
};

