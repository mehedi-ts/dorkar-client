import { apiClient } from "@/lib/apiClient";

const HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Validates availability payload client-side before PUT /api/v1/availability/me.
 */
export function validateAvailabilityPayload({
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

  if (!Array.isArray(unavailableDates)) {
    return "Unavailable dates must be an array.";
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

/**
 * Fetches authenticated provider's availability from GET /api/v1/availability/me.
 * Returns null if the provider has not saved a schedule yet (404).
 */
export async function fetchMyAvailability(client = apiClient) {
  try {
    const response = await client.get("/availability/me");
    return response?.data?.availability || null;
  } catch (err) {
    if (err?.status === 404) {
      return null;
    }
    throw err;
  }
}

/**
 * Upserts authenticated provider's availability via PUT /api/v1/availability/me.
 */
export async function upsertMyAvailability(
  { timezone = "Asia/Dhaka", weeklySchedule, unavailableDates = [] },
  client = apiClient
) {
  const payload = {
    timezone,
    weeklySchedule: weeklySchedule.map((entry) =>
      entry.isAvailable
        ? {
            dayOfWeek: entry.dayOfWeek,
            isAvailable: true,
            startTime: entry.startTime,
            endTime: entry.endTime,
          }
        : {
            dayOfWeek: entry.dayOfWeek,
            isAvailable: false,
          }
    ),
    unavailableDates,
  };

  const response = await client.put("/availability/me", payload);
  return response?.data?.availability || null;
}

