'use client';

import { relativeTime } from '@nimbuswatch/shared';
import { formatInstant, safeTimeZone, type InstantStyle } from '@/lib/format';
import { useHydrated, useNowSeconds } from '@/lib/use-hydrated';

interface LocalTimeProps {
  iso: string | null | undefined;
  /**
   * The place's own IANA zone (hazard times are about that place). When given, the text is the
   * same on the server and in the browser and carries the zone abbreviation ("2:49 AM PST").
   * When unknown, the server renders UTC ("10:49 AM UTC") and the browser switches to the
   * viewer's own zone right after hydration.
   */
  timeZone?: string | null;
  style?: InstantStyle;
  className?: string;
}

/** Text the server and the hydrating browser agree on: the place's zone if known, else UTC. */
function stableText(iso: string, style: InstantStyle, zone: string | null): string {
  return formatInstant(iso, { style, timeZone: zone ?? 'UTC', zoneName: true });
}

function isValid(iso: string | null | undefined): iso is string {
  return !!iso && !Number.isNaN(Date.parse(iso));
}

export function LocalTime({ iso, timeZone, style = 'datetime', className }: LocalTimeProps) {
  const hydrated = useHydrated();
  if (!isValid(iso)) return <>—</>;
  const zone = safeTimeZone(timeZone);
  const text = zone || !hydrated ? stableText(iso, style, zone) : formatInstant(iso, { style });
  return (
    <time dateTime={iso} className={className} suppressHydrationWarning>
      {text}
    </time>
  );
}

/**
 * "5m ago", kept current while the page is open. Before hydration (and on the server) it shows the
 * absolute time instead, "at Dec 5, 2:49 AM PST", because the server's clock and the browser's
 * never agree to the second.
 */
export function RelativeTime({ iso, timeZone, className }: Omit<LocalTimeProps, 'style'>) {
  const nowSeconds = useNowSeconds();
  if (!isValid(iso)) return <>{relativeTime(iso)}</>;
  const zone = safeTimeZone(timeZone);
  const absolute = stableText(iso, 'datetime', zone);
  return (
    <time dateTime={iso} title={absolute} className={className} suppressHydrationWarning>
      {/* +999: the clock is whole seconds, so round up rather than call a just-made check-in "0s from now". */}
      {nowSeconds === null ? `at ${absolute}` : relativeTime(iso, nowSeconds * 1000 + 999)}
    </time>
  );
}
