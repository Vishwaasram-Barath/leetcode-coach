// Today's date, such as "2027-01-05", on the calendar of a time zone such as
// "Europe/London". Returns null when the time zone doesn't exist.
export function todayIn(timeZone: string, now = new Date()) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return null;
  }
}
