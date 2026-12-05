'use client';

import { Mail, Smartphone } from 'lucide-react';
import { LAYER_LABELS, describeRuleCondition, type NotificationHistoryItemDTO } from '@nimbuswatch/shared';
import { formatInstant } from '@/lib/format';
import { groupByDay } from '@/lib/group-by-day';
import { idSlug } from '@/lib/a11y';
import { useHydrated } from '@/lib/use-hydrated';

/**
 * Notification history grouped by day. Notifications span every watched place, so days and times
 * are in the viewer's own zone. The server (Railway, UTC) can't know that zone, so the server
 * render and the hydrating render group by UTC and label times "UTC"; right after hydration the
 * list regroups in the viewer's zone. Same rows either way, so there's never an empty flash.
 */
export function NotificationHistory({ items }: { items: NotificationHistoryItemDTO[] }) {
  const hydrated = useHydrated();
  const zone = hydrated ? undefined : 'UTC';
  return (
    <>
      {groupByDay(items, zone).map((group) => (
        <section key={group.day} aria-labelledby={`day-${idSlug(group.day)}`}>
          <h2 id={`day-${idSlug(group.day)}`} className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {group.day}
          </h2>
          <ul className="divide-y divide-slate-200 rounded-card border border-slate-200 bg-white">
            {group.items.map((item) => (
              <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                <span className="mt-0.5 text-slate-400">
                  {item.channel === 'email' ? <Mail className="h-4 w-4" aria-hidden /> : <Smartphone className="h-4 w-4" aria-hidden />}
                  <span className="sr-only">{item.channel === 'email' ? 'Sent by email' : 'Sent by push'}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-900">{item.summary}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.watch_location_label}
                    {item.layer_type ? ` · ${LAYER_LABELS[item.layer_type]}` : ''} ·{' '}
                    <time dateTime={item.sent_at} suppressHydrationWarning>
                      {formatInstant(item.sent_at, { timeZone: zone, zoneName: !hydrated })}
                    </time>
                  </p>
                  <details className="mt-1 text-xs">
                    <summary className="inline-block cursor-pointer select-none text-primary underline-offset-2 hover:underline">
                      Why am I seeing this?
                    </summary>
                    <p className="mt-1 text-slate-600">
                      {item.layer_type && item.condition_type
                        ? describeRuleCondition(item.layer_type, item.condition_type, item.threshold_value)
                        : 'The rule that triggered this notification has since been removed or changed.'}
                    </p>
                  </details>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
