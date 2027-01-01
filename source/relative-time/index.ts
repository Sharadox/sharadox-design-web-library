/** Each unit's length in seconds, from the largest down. */
const UNITS: ReadonlyArray<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", 365 * 86_400],
  ["month", 30 * 86_400],
  ["week", 7 * 86_400],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

/**
 * How long ago a time was, in the locale's words ("5 minutes ago", "yesterday"), in the largest unit that fits: the one
 * way every piece writes a time since (the communications', the bell's).
 *
 * @example
 * relativeTime(communication.time, Date.now(), "en"); // "5 minutes ago"
 */
export function relativeTime(time: Date | number, now: number, locale: string): string {
  const seconds = Math.round((Number(time) - now) / 1000);
  const [unit, length] = UNITS.find(([, each]) => Math.abs(seconds) >= each) ?? ["second", 1];
  return new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(Math.round(seconds / length), unit);
}
