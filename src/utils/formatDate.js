/**
 * Formats ISO UTC timestamps into readable local date and time strings
 * for the Bangladesh marketplace (Asia/Dhaka).
 */
export function formatAppointmentDate(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatAppointmentTimeRange(startIso, endIso) {
  if (!startIso) return "—";
  const start = new Date(startIso);
  if (Number.isNaN(start.getTime())) return "—";

  const opts = {
    timeZone: "Asia/Dhaka",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  };

  const startStr = start.toLocaleTimeString("en-US", opts);
  if (!endIso) return startStr;

  const end = new Date(endIso);
  if (Number.isNaN(end.getTime())) return startStr;
  return `${startStr} – ${end.toLocaleTimeString("en-US", opts)}`;
}

