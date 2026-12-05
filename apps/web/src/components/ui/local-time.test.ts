import { createElement as h, type ReactElement } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NotificationHistoryItemDTO, OfficialAlertDTO, SafetyCheckinDTO, WeatherDTO } from '@nimbuswatch/shared';
import { LocalTime, RelativeTime } from './local-time';
import { NotificationHistory } from '@/components/notifications/notification-history';
import { WeatherForecast } from '@/components/hazards/weather-forecast';
import { AlertList } from '@/components/hazards/alert-list';

/**
 * React compares the browser's first render with the server HTML (error #418 on a text mismatch).
 * The browser's first render of these components uses the same "server snapshot" as renderToString,
 * so the HTML must not depend on the zone or the clock of the machine doing the rendering.
 */
const ORIGINAL_TZ = process.env.TZ;
afterEach(() => {
  process.env.TZ = ORIGINAL_TZ;
  vi.useRealTimers();
});

function renderIn(zone: string, el: ReactElement): string {
  process.env.TZ = zone;
  return renderToString(el);
}

function sameEverywhere(el: () => ReactElement): string {
  const out = ['UTC', 'America/Los_Angeles', 'Pacific/Honolulu', 'Asia/Kolkata'].map((z) => renderIn(z, el()));
  expect(new Set(out).size).toBe(1);
  return out[0]!;
}

const ISO = '2026-12-05T10:49:00Z';

describe('<LocalTime>', () => {
  it("renders the place's zone identically on any server, with its abbreviation", () => {
    const html = sameEverywhere(() => h(LocalTime, { iso: ISO, timeZone: 'America/Los_Angeles' }));
    expect(html).toContain('Dec 5, 2:49 AM PST');
    expect(html).toContain('dateTime="2026-12-05T10:49:00Z"');
  });

  it('without a known zone renders a UTC placeholder, never an empty element', () => {
    const html = sameEverywhere(() => h(LocalTime, { iso: ISO, timeZone: null }));
    expect(html).toContain('Dec 5, 10:49 AM UTC');
  });

  it('treats an unknown zone like a missing one and a bad timestamp as a dash', () => {
    expect(renderIn('UTC', h(LocalTime, { iso: ISO, timeZone: 'Nope/Nope' }))).toContain('10:49 AM UTC');
    expect(renderIn('UTC', h(LocalTime, { iso: 'garbage' }))).toBe('—');
  });

  it('supports the date-only style', () => {
    expect(sameEverywhere(() => h(LocalTime, { iso: ISO, timeZone: 'America/New_York', style: 'date' }))).toContain('Dec 5, 2026');
  });
});

describe('<RelativeTime>', () => {
  it('renders an absolute time before hydration, so server and browser clocks never have to agree', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T10:49:20Z'));
    const a = sameEverywhere(() => h(RelativeTime, { iso: ISO, timeZone: 'America/Los_Angeles' }));
    vi.setSystemTime(new Date('2026-12-05T10:51:59Z'));
    const b = renderIn('UTC', h(RelativeTime, { iso: ISO, timeZone: 'America/Los_Angeles' }));
    expect(a).toBe(b);
    expect(a).toContain('at Dec 5, 2:49 AM PST');
    expect(a).not.toMatch(/ago/);
  });
});

describe('server HTML of the components that used to mismatch', () => {
  it('notification history groups and times by UTC until hydration', () => {
    const items: NotificationHistoryItemDTO[] = [
      { id: 'n1', watch_location_label: 'Home', layer_type: 'wildfire', summary: 'Fire 11 miles away', channel: 'web_push', sent_at: '2026-12-05T09:04:00Z', condition_type: 'distance_threshold_miles', threshold_value: 25 },
      { id: 'n2', watch_location_label: 'Home', layer_type: 'air_quality', summary: 'AQI 112', channel: 'email', sent_at: '2026-12-05T06:04:00Z', condition_type: 'aqi_threshold', threshold_value: 100 },
    ];
    const html = sameEverywhere(() => h(NotificationHistory, { items }));
    expect(html).toContain('Saturday, December 5');
    expect(html).not.toContain('Friday, December 4');
    expect(html).toContain('6:04 AM UTC');
  });

  it("the hourly forecast labels hours by the place's wall clock", () => {
    const weather: WeatherDTO = {
      current: null,
      hourly: [
        { time: '2026-12-05T02:00:00-08:00', temp_f: 50, conditions: 'Clear', precip_pct: 0, icon: null, wind_mph: 3, wind_dir: 'N' },
        { time: '2026-12-05T15:00:00-08:00', temp_f: 64, conditions: 'Sunny', precip_pct: 10, icon: null, wind_mph: 8, wind_dir: 'W' },
      ],
      daily: [],
      weeks: [],
      outlook: { periods: [], issued_at: '2026-12-04T20:00:00Z' },
      source: 'nws',
      fetched_at: ISO,
      stale: false,
      extended_fetched_at: null,
      extended_stale: false,
      outlook_fetched_at: null,
      uv: null,
      time_zone: 'America/Los_Angeles',
    } as WeatherDTO;
    const html = sameEverywhere(() => h(WeatherForecast, { weather }));
    expect(html).toContain('2 AM');
    expect(html).toContain('3 PM');
  });

  it("official alerts show expiry and check-ins in the place's zone", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-05T11:00:00Z'));
    const alerts = [
      { id: 'al1', event: 'Red Flag Warning', severity: 'Severe', headline: 'Red Flag Warning', instruction: null, sender: 'NWS Los Angeles', expires_at: '2026-12-05T21:00:00Z' },
    ] as unknown as OfficialAlertDTO[];
    const checkins: SafetyCheckinDTO[] = [
      { id: 'c1', watch_location_id: 'l1', hazard_event_id: 'al1', event_type: 'severe_alert', event_title: 'Red Flag Warning', note: null, created_at: '2026-12-05T10:59:40Z' } as SafetyCheckinDTO,
    ];
    const html = sameEverywhere(() => h(AlertList, { alerts, locationId: 'l1', checkins, timeZone: 'America/Los_Angeles' }));
    expect(html).toContain('Dec 5, 1:00 PM PST');
    expect(html).toContain('at Dec 5, 2:59 AM PST');
  });
});
