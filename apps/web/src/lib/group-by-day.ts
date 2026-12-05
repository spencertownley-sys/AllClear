import { formatInstant } from './format';

/**
 * Groups items (already newest first) under day headings like "Saturday, December 5", in order.
 * `timeZone` undefined means the runtime's zone: only call it that way in the browser after hydration.
 */
export function groupByDay<T extends { sent_at: string }>(items: T[], timeZone?: string): Array<{ day: string; items: T[] }> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const day = formatInstant(item.sent_at, { style: 'day', timeZone });
    const list = groups.get(day) ?? [];
    list.push(item);
    groups.set(day, list);
  }
  return Array.from(groups, ([day, list]) => ({ day, items: list }));
}
