import test from "node:test";
import assert from "node:assert/strict";

const HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function validateAvailabilityPayload({
  timezone = "Asia/Dhaka",
  weeklySchedule = [],
  unavailableDates = [],
}) {
  if (!timezone || typeof timezone !== "string") {
    return "A valid timezone is required.";
  }
  if (!Array.isArray(weeklySchedule) || weeklySchedule.length === 0) {
    return "Weekly schedule must contain at least one day.";
  }
  const seenDays = new Set();
  for (const entry of weeklySchedule) {
    if (!Number.isInteger(entry.dayOfWeek) || entry.dayOfWeek < 0 || entry.dayOfWeek > 6) {
      return "Each dayOfWeek must be an integer between 0 and 6.";
    }
    if (seenDays.has(entry.dayOfWeek)) {
      return "Duplicate weekday entries are not allowed.";
    }
    seenDays.add(entry.dayOfWeek);
    if (entry.isAvailable) {
      if (!HHMM_REGEX.test(entry.startTime || "") || !HHMM_REGEX.test(entry.endTime || "")) {
        return "Start and end times must be in 24-hour HH:mm format.";
      }
      if (timeToMinutes(entry.endTime) <= timeToMinutes(entry.startTime)) {
        return "End time must be later than start time.";
      }
    }
  }
  const seenDates = new Set();
  for (const d of unavailableDates) {
    if (typeof d !== "string" || !DATE_REGEX.test(d.trim())) {
      return "Each unavailable date must be in YYYY-MM-DD format.";
    }
    if (seenDates.has(d.trim())) {
      return "Duplicate unavailable dates are not allowed.";
    }
    seenDates.add(d.trim());
  }
  return "";
}

function getProviderBookingActions(booking) {
  if (!booking) {
    return { canApprove: false, canDecline: false, canComplete: false };
  }
  return {
    canApprove:
      booking.bookingStatus === "pending_approval" &&
      booking.paymentStatus === "paid",
    canDecline: booking.bookingStatus === "pending_approval",
    canComplete: booking.bookingStatus === "approved",
  };
}

test("validateAvailabilityPayload accepts valid Asia/Dhaka schedule and unavailable dates", () => {
  assert.equal(
    validateAvailabilityPayload({
      timezone: "Asia/Dhaka",
      weeklySchedule: [
        { dayOfWeek: 6, isAvailable: true, startTime: "09:00", endTime: "18:00" },
        { dayOfWeek: 5, isAvailable: false },
      ],
      unavailableDates: ["2027-01-15"],
    }),
    ""
  );
});

test("validateAvailabilityPayload rejects invalid times, duplicate days, and duplicate dates", () => {
  assert.ok(
    validateAvailabilityPayload({
      weeklySchedule: [
        { dayOfWeek: 1, isAvailable: true, startTime: "18:00", endTime: "09:00" },
      ],
    })
  );
  assert.ok(
    validateAvailabilityPayload({
      weeklySchedule: [
        { dayOfWeek: 1, isAvailable: false },
        { dayOfWeek: 1, isAvailable: false },
      ],
    })
  );
  assert.ok(
    validateAvailabilityPayload({
      weeklySchedule: [{ dayOfWeek: 1, isAvailable: false }],
      unavailableDates: ["2027-01-15", "2027-01-15"],
    })
  );
});

test("getProviderBookingActions enforces paid pending_approval for approve and valid transitions", () => {
  assert.deepEqual(
    getProviderBookingActions({
      bookingStatus: "pending_approval",
      paymentStatus: "paid",
    }),
    { canApprove: true, canDecline: true, canComplete: false }
  );

  assert.deepEqual(
    getProviderBookingActions({
      bookingStatus: "pending_approval",
      paymentStatus: "pending",
    }),
    { canApprove: false, canDecline: true, canComplete: false }
  );

  assert.deepEqual(
    getProviderBookingActions({
      bookingStatus: "approved",
      paymentStatus: "paid",
    }),
    { canApprove: false, canDecline: false, canComplete: true }
  );

  assert.deepEqual(
    getProviderBookingActions({
      bookingStatus: "completed",
      paymentStatus: "paid",
    }),
    { canApprove: false, canDecline: false, canComplete: false }
  );
});

