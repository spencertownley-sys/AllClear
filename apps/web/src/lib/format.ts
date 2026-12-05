export function formatTemp(f: number | null | undefined): string {
  return f === null || f === undefined ? '—' : `${Math.round(f)}°F`;
}

/**
 * Every date/time string in the app goes through `formatInstant` with a fixed locale and, for
 * anything rendered on the server, an explicit time zone. Never format with the runtime's own zone
 * in server-rendered output: Railway runs in UTC, so a viewer in another zone would hydrate a
 * different string (React error #418). Use `<LocalTime>` / `<RelativeTime>` in components.
 */
export const DISPLAY_LOCALE = 'en-US';

export type InstantStyle = 'datetime' | 'time' | 'date' | 'day';

const STYLE_OPTIONS: Record<InstantStyle, Intl.DateTimeFormatOptions> = {
  datetime: { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' },
  time: { hour: 'numeric', minute: '2-digit' },
  date: { month: 'short', day: 'numeric', year: 'numeric' },
  day: { weekday: 'long', month: 'long', day: 'numeric' },
};

/** The IANA zone if the runtime knows it, else null (bad or missing data must not crash a page). */
export function safeTimeZone(zone: string | null | undefined): string | null {
  if (!zone) return null;
  try {
    new Intl.DateTimeFormat(DISPLAY_LOCALE, { timeZone: zone });
    return zone;
  } catch {
    return null;
  }
}

export interface FormatInstantOptions {
  style?: InstantStyle;
  /** IANA zone. `undefined` means the runtime's own zone: only safe in the browser after hydration. */
  timeZone?: string;
  /** Append the zone abbreviation ("PST", "UTC") to datetime/time styles. */
  zoneName?: boolean;
}

/** ICU builds differ on the space before AM/PM (U+202F vs U+0020); keep server and browser text identical. */
function normalizeSpaces(s: string): string {
  return s.replace(/[  ]/g, ' ');
}

export function formatInstant(iso: string | null | undefined, { style = 'datetime', timeZone, zoneName = false }: FormatInstantOptions = {}): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const withZone = zoneName && (style === 'datetime' || style === 'time');
  const opts: Intl.DateTimeFormatOptions = { ...STYLE_OPTIONS[style], ...(withZone ? { timeZoneName: 'short' } : {}) };
  const zone = timeZone === undefined ? undefined : (safeTimeZone(timeZone) ?? 'UTC');
  return normalizeSpaces(new Intl.DateTimeFormat(DISPLAY_LOCALE, { ...opts, timeZone: zone }).format(d));
}

/**
 * Hour label ("3 PM") read from the wall clock written in the timestamp itself. Forecast times carry
 * the place's own UTC offset (NWS and Open-Meteo both do), and the forecast groups hours into days by
 * the same digits, so the label is the location's local hour on server and browser alike.
 */
export function formatWallHour(iso: string): string {
  const m = /^\d{4}-\d{2}-\d{2}T(\d{2}):\d{2}/.exec(iso);
  if (!m) return formatInstant(iso, { style: 'time', timeZone: 'UTC' });
  const h = Number(m[1]);
  return `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`;
}

export function formatNumber(n: number | null | undefined): string {
  return n === null || n === undefined ? '—' : n.toLocaleString(DISPLAY_LOCALE);
}

export function placeLine(location: { city_name: string | null; state: string | null }): string {
  return [location.city_name, location.state].filter(Boolean).join(', ');
}
