import { Badge } from "@/components/common/Badge";
import {
  BOOKING_STATUS,
  BOOKING_STATUS_LABELS,
  PAYMENT_STATUS,
  PAYMENT_STATUS_LABELS,
} from "@/constants/statuses";

const BOOKING_VARIANTS = {
  [BOOKING_STATUS.PENDING_PAYMENT]: "warning",
  [BOOKING_STATUS.PENDING_APPROVAL]: "gold",
  [BOOKING_STATUS.APPROVED]: "navy",
  [BOOKING_STATUS.COMPLETED]: "teal",
  [BOOKING_STATUS.DECLINED]: "danger",
  [BOOKING_STATUS.CANCELLED]: "neutral",
};

const PAYMENT_VARIANTS = {
  [PAYMENT_STATUS.INITIATED]: "neutral",
  [PAYMENT_STATUS.PENDING]: "warning",
  [PAYMENT_STATUS.PAID]: "teal",
  [PAYMENT_STATUS.FAILED]: "danger",
  [PAYMENT_STATUS.CANCELLED]: "neutral",
  [PAYMENT_STATUS.REFUNDED]: "navy",
};

export function BookingStatusBadge({ status, type = "booking", className = "" }) {
  if (type === "payment") {
    return (
      <Badge
        variant={PAYMENT_VARIANTS[status] || "neutral"}
        className={className}
      >
        {PAYMENT_STATUS_LABELS[status] || status}
      </Badge>
    );
  }

  return (
    <Badge
      variant={BOOKING_VARIANTS[status] || "neutral"}
      className={className}
    >
      {BOOKING_STATUS_LABELS[status] || status}
    </Badge>
  );
}

