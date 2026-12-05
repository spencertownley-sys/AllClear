import { loadMonitoring, reportRouterTransitionStart } from '@/lib/monitoring';

// Sentry is fetched as its own chunk, and only when NEXT_PUBLIC_SENTRY_DSN is set (see lib/monitoring.ts).
void loadMonitoring();

export const onRouterTransitionStart = reportRouterTransitionStart;
