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

// True when a date is later than anyone's calendar could say today. It allows
// one day of slack, because your calendar can be ahead of the server's.
export function isFutureDate(date: string, now = Date.now()) {
  return date > new Date(now + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
