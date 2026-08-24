export const DASHBOARD_TIME_ZONE = "America/New_York";

interface DateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

function dateTimeParts(value: Date): DateTimeParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DASHBOARD_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((item) => item.type === type)?.value);
  return {
    year: part("year"),
    month: part("month"),
    day: part("day"),
    hour: part("hour"),
    minute: part("minute"),
    second: part("second"),
  };
}

export function easternInputParts(value?: string | null): { date: string; time: string } {
  if (!value) return { date: "", time: "" };
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime())) return { date: "", time: "" };
  const parts = dateTimeParts(parsed);
  const pad = (number: number) => String(number).padStart(2, "0");
  return {
    date: `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`,
    time: `${pad(parts.hour)}:${pad(parts.minute)}`,
  };
}

export function formatEasternDateTime(value: string | Date): string {
  const parsed = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(parsed.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: DASHBOARD_TIME_ZONE,
    timeZoneName: "short",
  }).format(parsed);
}

function easternOffsetMilliseconds(instant: number): number {
  const parts = dateTimeParts(new Date(instant));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - instant;
}

export function parseEasternDateTime(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) throw new Error("Publication date is invalid.");

  const expected: DateTimeParts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: Number(match[6] ?? 0),
  };
  const wallTime = Date.UTC(expected.year, expected.month - 1, expected.day, expected.hour, expected.minute, expected.second);
  const wallDate = new Date(wallTime);
  if (
    wallDate.getUTCFullYear() !== expected.year
    || wallDate.getUTCMonth() + 1 !== expected.month
    || wallDate.getUTCDate() !== expected.day
    || wallDate.getUTCHours() !== expected.hour
    || wallDate.getUTCMinutes() !== expected.minute
    || wallDate.getUTCSeconds() !== expected.second
  ) {
    throw new Error("Publication date is invalid.");
  }

  let instant = wallTime - easternOffsetMilliseconds(wallTime);
  instant = wallTime - easternOffsetMilliseconds(instant);
  const actual = dateTimeParts(new Date(instant));
  if (Object.keys(expected).some((key) => actual[key as keyof DateTimeParts] !== expected[key as keyof DateTimeParts])) {
    throw new Error("That time does not exist in Eastern Time.");
  }
  return new Date(instant).toISOString();
}
