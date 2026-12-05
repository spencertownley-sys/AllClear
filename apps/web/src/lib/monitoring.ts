/**
 * Browser error monitoring (Sentry), loaded only when it is configured.
 *
 * `@sentry/nextjs` is ~50 KB gzipped in the browser. Importing it statically from the client
 * instrumentation and the error boundaries put it in every page's initial JavaScript even when
 * NEXT_PUBLIC_SENTRY_DSN is unset (and an uninitialised SDK does nothing). Here the SDK is a
 * separate chunk that is requested only when a DSN is present; the client instrumentation
 * starts that request as soon as the app boots, so error reporting still begins right away.
 */
type SentryModule = typeof import('./sentry-client');

let loading: Promise<SentryModule | null> | null = null;

/** Loads and initialises Sentry once; resolves to null (and loads nothing) when no DSN is configured. */
export function loadMonitoring(dsn: string | undefined = process.env.NEXT_PUBLIC_SENTRY_DSN): Promise<SentryModule | null> {
  if (!dsn) return Promise.resolve(null);
  loading ??= import('./sentry-client')
    .then((Sentry) => {
      Sentry.init({
        dsn,
        environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
        tracesSampleRate: 0.1,
        sendDefaultPii: false,
      });
      return Sentry;
    })
    .catch(() => null);
  return loading;
}

/** Reports an error caught by an error boundary. A no-op when monitoring is not configured. */
export function reportError(error: unknown): void {
  void loadMonitoring().then((Sentry) => Sentry?.captureException(error));
}

/** Starts a Sentry navigation span for App Router transitions (client instrumentation hook). */
export function reportRouterTransitionStart(href: string, navigationType: string): void {
  void loadMonitoring().then((Sentry) => Sentry?.captureRouterTransitionStart(href, navigationType));
}

/** Test hook: forget the cached SDK promise. */
export function resetMonitoringForTests(): void {
  loading = null;
}
