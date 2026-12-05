import { afterEach, describe, expect, it } from 'vitest';
import { formatInstant, formatNumber, formatWallHour, safeTimeZone } from './format';
import { groupByDay } from './group-by-day';

const ORIGINAL_TZ = process.env.TZ;
afterEach(() => {
  process.env.TZ = ORIGINAL_TZ;
});

/** Runs `fn` with the process in each zone and returns the results (Node re-reads TZ on change). */
function inZones<T>(fn: () => T, zones = ['UTC', 'America/Los_Angeles', 'Asia/Tokyo']): T[] {
  return zones.map((z) => {
    process.env.TZ = z;
    return fn();
  });
}

const ISO = '2026-12-05T10:49:00Z';

describe('formatInstant', () => {
  it('formats in the given zone, whatever zone the server runs in', () => {
    const out = inZones(() => formatInstant(ISO, { timeZone: 'America/Los_Angeles', zoneName: true }));
    expect(new Set(out).size).toBe(1);
    expect(out[0]).toBe('Dec 5, 2:49 AM PST');
  });

  it('adds the zone abbreviation only to styles that show a clock time', () => {
    expect(formatInstant(ISO, { style: 'time', timeZone: 'UTC', zoneName: true })).toBe('10:49 AM UTC');
    expect(formatInstant(ISO, { style: 'date', timeZone: 'UTC', zoneName: true })).toBe('Dec 5, 2026');
    expect(formatInstant(ISO, { style: 'day', timeZone: 'America/Los_Angeles', zoneName: true })).toBe('Saturday, December 5');
  });

  it('uses ASCII spaces only, so Node and browser ICU builds agree', () => {
    expect(formatInstant(ISO, { timeZone: 'UTC' })).not.toMatch(/[  ]/);
  });

  it('falls back to UTC for an unknown zone and to a dash for missing or bad input', () => {
    expect(formatInstant(ISO, { timeZone: 'Not/AZone', zoneName: true })).toBe('Dec 5, 10:49 AM UTC');
    expect(formatInstant(null)).toBe('—');
    expect(formatInstant('not a date', { timeZone: 'UTC' })).toBe('—');
  });

  it('without a zone follows the runtime (browser-only after hydration)', () => {
    const [utc, la] = inZones(() => formatInstant(ISO), ['UTC', 'America/Los_Angeles']);
    expect(utc).toBe('Dec 5, 10:49 AM');
    expect(la).toBe('Dec 5, 2:49 AM');
  });
});

describe('safeTimeZone', () => {
  it('keeps real IANA zones and drops junk', () => {
    expect(safeTimeZone('America/Denver')).toBe('America/Denver');
    expect(safeTimeZone('Mars/Olympus')).toBeNull();
    expect(safeTimeZone('')).toBeNull();
    expect(safeTimeZone(null)).toBeNull();
  });
});

describe('formatWallHour', () => {
  it("reads the place's own hour from the timestamp, independent of the server zone", () => {
    const out = inZones(() => [
      formatWallHour('2026-12-05T15:00:00-08:00'),
      formatWallHour('2026-12-05T00:00:00-05:00'),
      formatWallHour('2026-12-05T12:00:00+00:00'),
      formatWallHour('2026-12-05T09:00:00Z'),
    ]);
    for (const o of out) expect(o).toEqual(['3 PM', '12 AM', '12 PM', '9 AM']);
  });

  it('falls back to a UTC clock time for a timestamp without a wall clock', () => {
    expect(formatWallHour('nope')).toBe('—');
  });
});

describe('formatNumber', () => {
  it('always uses US digit grouping', () => {
    expect(inZones(() => formatNumber(1250000))).toEqual(['1,250,000', '1,250,000', '1,250,000']);
    expect(formatNumber(null)).toBe('—');
  });
});

describe('groupByDay', () => {
  const items = [
    { id: 'a', sent_at: '2026-12-05T09:04:00Z' },
    { id: 'b', sent_at: '2026-12-05T06:04:00Z' },
    { id: 'c', sent_at: '2026-12-04T23:00:00Z' },
  ];

  it('groups by calendar day in the requested zone, keeping order', () => {
    expect(groupByDay(items, 'UTC').map((g) => [g.day, g.items.map((i) => i.id)])).toEqual([
      ['Saturday, December 5', ['a', 'b']],
      ['Friday, December 4', ['c']],
    ]);
    expect(groupByDay(items, 'America/Los_Angeles').map((g) => [g.day, g.items.map((i) => i.id)])).toEqual([
      ['Saturday, December 5', ['a']],
      ['Friday, December 4', ['b', 'c']],
    ]);
  });

  it('with an explicit zone gives the same groups on any server', () => {
    const out = inZones(() => JSON.stringify(groupByDay(items, 'UTC')));
    expect(new Set(out).size).toBe(1);
  });
});
