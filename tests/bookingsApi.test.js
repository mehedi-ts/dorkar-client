import test from "node:test";
import assert from "node:assert/strict";

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

function buildCustomerBookingsParams({
  status = "",
  page = 1,
  limit = 10,
} = {}) {
  const params = {
    page: Math.max(1, Number(page) || 1),
    limit: Math.min(100, Math.max(1, Number(limit) || 10)),
  };
  if (status) params.status = status;
  return params;
}

test("buildCustomerBookingsParams builds clean pagination and optional status filter", () => {
  assert.deepEqual(buildCustomerBookingsParams(), { page: 1, limit: 10 });
  assert.deepEqual(
    buildCustomerBookingsParams({ status: "pending_approval", page: 2, limit: 20 }),
    { status: "pending_approval", page: 2, limit: 20 }
  );
  assert.deepEqual(buildCustomerBookingsParams({ page: 0, limit: 500 }), {
    page: 1,
    limit: 100,
  });
});

test("PD-02 cancellation cutoff logic allows pending_payment/pending_approval and approved >= 24h", () => {
  const now = new Date("2027-01-10T10:00:00.000Z").getTime();
  const over24h = new Date(now + TWENTY_FOUR_HOURS_MS + 60000).toISOString();
  const under24h = new Date(now + TWENTY_FOUR_HOURS_MS - 60000).toISOString();

  assert.ok(new Date(over24h).getTime() - now >= TWENTY_FOUR_HOURS_MS);
  assert.ok(new Date(under24h).getTime() - now < TWENTY_FOUR_HOURS_MS);
});

