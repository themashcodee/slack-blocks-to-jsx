// Slack's date tokens, worded as Slack's own client words them (observed 2026-12-22).

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const DAY_MS = 86_400_000;
/** Slack leaves the year out for dates closer to now than this, whatever the calendar year. */
const YEAR_HIDDEN_WITHIN_MS = 182 * DAY_MS;

const pad = (n: number) => String(n).padStart(2, "0");

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const ordinal = (n: number) => {
  const suffix = n >= 11 && n <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10];
  return `${n}${suffix ?? "th"}`;
};

/** The same instant shifted so that the UTC getters read the viewer's wall clock. */
const toWallClock = (date: Date) => new Date(date.getTime() - date.getTimezoneOffset() * 60_000);

const relativeDay = (wall: Date, wall_now: Date) => {
  const days = Math.floor(wall.getTime() / DAY_MS) - Math.floor(wall_now.getTime() / DAY_MS);
  return ({ "-1": "yesterday", "0": "today", "1": "tomorrow" } as Record<string, string>)[days];
};

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;

const distance = (ms: number) => {
  const seconds = ms / 1000;
  const minutes = seconds / 60;
  const hours = minutes / 60;
  const days = hours / 24;

  if (seconds < 45) return "< 1 minute";
  if (seconds < 90) return "1 minute";
  if (minutes < 45) return count(Math.round(minutes), "minute");
  if (minutes < 90) return "1 hour";
  if (hours < 24) return count(Math.round(hours), "hour");
  if (hours < 48) return "1 day";
  if (days < 30) return count(Math.round(days), "day");
  if (days < 45) return "1 month";
  if (days < 365) return count(Math.round(days / 30), "month");
  if (days < 547.5) return "1 year";
  return count(Math.round(days / 365), "year");
};

/**
 * Formats a Slack date string such as `{date_short} at {time}`.
 *
 * With `viewer_now`, in the viewer's time zone and relative to that moment. With `null` (on the
 * server, or before hydration has finished), in UTC with nothing that depends on the clock.
 */
export const formatSlackDate = (
  date: Date,
  format: string,
  fallback: string,
  viewer_now: Date | null,
): string => {
  if (!format || isNaN(date.getTime())) return fallback;

  const wall = viewer_now ? toWallClock(date) : date;
  const year = wall.getUTCFullYear();
  const month = wall.getUTCMonth();
  const day = wall.getUTCDate();
  const hours = wall.getUTCHours();

  const distance_ms = viewer_now ? date.getTime() - viewer_now.getTime() : 0;
  const near = viewer_now !== null && Math.abs(distance_ms) < YEAR_HIDDEN_WITHIN_MS;
  const relative = viewer_now ? relativeDay(wall, toWallClock(viewer_now)) : undefined;

  const month_name = MONTHS[month] ?? "";
  const weekday = WEEKDAYS[wall.getUTCDay()] ?? "";
  const year_suffix = near ? "" : `, ${year}`;
  const minutes = pad(wall.getUTCMinutes());
  const seconds = pad(wall.getUTCSeconds());
  const hour = hours % 12 || 12;
  const meridiem = hours < 12 ? "AM" : "PM";

  const month_day = `${month_name} ${ordinal(day)}`;
  const long_full = `${month_day}, ${year}`;
  const plain = `${month_day}${year_suffix}`;
  const long = `${weekday}, ${plain}`;
  const short = `${month_name.slice(0, 3)} ${day}${year_suffix}`;

  const divider = () => {
    if (relative) return capitalize(relative);
    const same_year = viewer_now && toWallClock(viewer_now).getUTCFullYear() === year;
    return same_year ? `${weekday}, ${month_day}` : long_full;
  };

  const ago = () => {
    if (!viewer_now) return long_full;
    const text = distance(Math.abs(distance_ms));
    return distance_ms > 0 ? `in ${text}` : `${text} ago`;
  };

  const tokens = new Map<string, string>([
    ["date_num", `${year}-${pad(month + 1)}-${pad(day)}`],
    ["date_slash", `${pad(month + 1)}/${pad(day)}/${year}`],
    ["date_long", long],
    ["date_long_full", long_full],
    ["date_long_pretty", relative ?? long],
    ["date", plain],
    ["date_pretty", relative ?? plain],
    ["date_short", short],
    ["date_short_pretty", relative ?? short],
    ["day_divider_pretty", divider()],
    ["time", `${hour}:${minutes} ${meridiem}`],
    ["time_secs", `${hour}:${minutes}:${seconds} ${meridiem}`],
    ["ago", ago()],
  ]);

  let unknown = false;
  const text = format.replace(/\{(\w+)\}/g, (token, name: string) => {
    const value = tokens.get(name);
    if (value === undefined) unknown = true;
    return value ?? token;
  });

  // Slack gives up on the whole string when it meets a token it doesn't know
  if (unknown && fallback) return fallback;
  // "Today at 4:40 PM", but "on today"
  return format.startsWith("{") ? capitalize(text) : text;
};
