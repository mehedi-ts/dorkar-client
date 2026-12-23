import test from "node:test";
import assert from "node:assert/strict";

function buildAdminBookingsParams({
  status = "",
  customerId = "",
  providerId = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (status) params.status = String(status).trim().toLowerCase();
  if (customerId) params.customerId = String(customerId).trim();
  if (providerId) params.providerId = String(providerId).trim();
  return params;
}

function buildAdminPaymentsParams({ status = "", page = 1, limit = 10 } = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (status) params.status = String(status).trim().toLowerCase();
  return params;
}

function validateAdminRefundPayload({
  amountMinor,
  remainingMinor,
  reason = "",
}) {
  if (!Number.isInteger(amountMinor) || amountMinor < 1) {
    return "Refund amount must be a positive amount.";
  }
  if (Number.isInteger(remainingMinor) && amountMinor > remainingMinor) {
    return "Refund amount exceeds the remaining refundable balance.";
  }
  const trimmedReason = String(reason || "").trim();
  if (!trimmedReason) {
    return "Refund reason is required.";
  }
  if (trimmedReason.length > 500) {
    return "Refund reason cannot exceed 500 characters.";
  }
  return "";
}

function buildAdminReviewsParams({
  rating = "",
  providerId = "",
  serviceId = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (rating) {
    const num = Number(rating);
    if (Number.isInteger(num) && num >= 1 && num <= 5) {
      params.rating = num;
    }
  }
  if (providerId) params.providerId = String(providerId).trim();
  if (serviceId) params.serviceId = String(serviceId).trim();
  return params;
}

test("buildAdminBookingsParams and buildAdminPaymentsParams normalize filters and pagination", () => {
  assert.deepEqual(
    buildAdminBookingsParams({
      status: "APPROVED",
      customerId: " 507f1f77bcf86cd799439011 ",
      page: 2,
      limit: 20,
    }),
    {
      status: "approved",
      customerId: "507f1f77bcf86cd799439011",
      page: 2,
      limit: 20,
    }
  );

  assert.deepEqual(
    buildAdminPaymentsParams({ status: "PAID", page: 0, limit: 200 }),
    { status: "paid", page: 1, limit: 100 }
  );
});

test("validateAdminRefundPayload enforces positive integer minor units, remaining cap, and reason", () => {
  assert.equal(
    validateAdminRefundPayload({
      amountMinor: 50000,
      remainingMinor: 100000,
      reason: "Partial refund approved",
    }),
    ""
  );
  assert.ok(
    validateAdminRefundPayload({
      amountMinor: 150000,
      remainingMinor: 100000,
      reason: "Too much",
    })
  );
  assert.ok(
    validateAdminRefundPayload({
      amountMinor: 0,
      remainingMinor: 100000,
      reason: "Zero",
    })
  );
  assert.ok(
    validateAdminRefundPayload({
      amountMinor: 50000,
      remainingMinor: 100000,
      reason: "   ",
    })
  );
});

test("buildAdminReviewsParams validates rating filter 1-5", () => {
  assert.deepEqual(buildAdminReviewsParams({ rating: "5", page: 1, limit: 10 }), {
    rating: 5,
    page: 1,
    limit: 10,
  });
  assert.deepEqual(buildAdminReviewsParams({ rating: "9", page: 1, limit: 10 }), {
    page: 1,
    limit: 10,
  });
});

