import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  imported: 0,
  init: vi.fn(),
  captureException: vi.fn(),
  captureRouterTransitionStart: vi.fn(),
}));

vi.mock('./sentry-client', () => {
  sdk.imported += 1;
  return { init: sdk.init, captureException: sdk.captureException, captureRouterTransitionStart: sdk.captureRouterTransitionStart };
});

import { loadMonitoring, reportError, reportRouterTransitionStart, resetMonitoringForTests } from './monitoring';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('monitoring', () => {
  beforeEach(() => {
    resetMonitoringForTests();
    sdk.init.mockClear();
    sdk.captureException.mockClear();
    sdk.captureRouterTransitionStart.mockClear();
  });
  afterEach(() => vi.unstubAllEnvs());

  it('loads nothing and reports nothing without a DSN', async () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', '');
    const before = sdk.imported;
    await expect(loadMonitoring()).resolves.toBeNull();
    reportError(new Error('boom'));
    reportRouterTransitionStart('/map', 'push');
    await flush();
    expect(sdk.imported).toBe(before);
    expect(sdk.init).not.toHaveBeenCalled();
    expect(sdk.captureException).not.toHaveBeenCalled();
    expect(sdk.captureRouterTransitionStart).not.toHaveBeenCalled();
  });

  it('initialises once with a DSN, before forwarding errors and transitions', async () => {
    vi.stubEnv('NEXT_PUBLIC_SENTRY_DSN', 'https://key@example.ingest.sentry.io/1');
    const first = loadMonitoring();
    const err = new Error('boom');
    reportError(err);
    reportRouterTransitionStart('/map', 'push');
    expect(loadMonitoring()).toBe(first);
    await first;
    await flush();
    expect(sdk.init).toHaveBeenCalledTimes(1);
    expect(sdk.init.mock.calls[0]?.[0]).toMatchObject({ dsn: 'https://key@example.ingest.sentry.io/1', tracesSampleRate: 0.1, sendDefaultPii: false });
    expect(sdk.init.mock.invocationCallOrder[0]).toBeLessThan(sdk.captureException.mock.invocationCallOrder[0] ?? 0);
    expect(sdk.captureException).toHaveBeenCalledWith(err);
    expect(sdk.captureRouterTransitionStart).toHaveBeenCalledWith('/map', 'push');
  });
});
