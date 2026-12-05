import type { Metadata } from 'next';
import Link from 'next/link';
import { BellOff } from 'lucide-react';
import { paginationSchema } from '@nimbuswatch/shared';
import { createClient } from '@/lib/supabase/server';
import { listNotifications } from '@/lib/data/notifications';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { NotificationHistory } from '@/components/notifications/notification-history';

export const metadata: Metadata = { title: 'Alerts' };

/** Notification History: reverse-chronological, grouped by day (UI/UX Notes §3 "Alerts"). */
export default async function AlertsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const parsed = paginationSchema.safeParse({ page: params.page, limit: 25 });
  const page = parsed.success ? parsed.data.page : 1;
  const limit = 25;
  const supabase = await createClient();
  const { data, meta } = await listNotifications(supabase, page, limit);
  const totalPages = Math.max(1, Math.ceil(meta.total / limit));

  return (
    <>
      <PageHeader title="Alerts" description="Everything we've notified you about, newest first." />
      {data.length === 0 ? (
        <EmptyState
          icon={<BellOff className="h-8 w-8" aria-hidden />}
          title="No alerts yet"
          description="You'll see them here once one of your notification rules is triggered."
          action={
            <Button variant="outline" asChild>
              <Link href="/settings/notifications">Set up notification rules</Link>
            </Button>
          }
          className="py-16"
        />
      ) : (
        <div className="flex flex-col gap-6">
          <NotificationHistory items={data} />
          {totalPages > 1 ? (
            <nav className="flex items-center justify-between text-sm" aria-label="Pagination">
              {page > 1 ? (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/alerts?page=${page - 1}`}>Newer</Link>
                </Button>
              ) : (
                <span />
              )}
              <span className="text-slate-500">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/alerts?page=${page + 1}`}>Older</Link>
                </Button>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </div>
      )}
    </>
  );
}
