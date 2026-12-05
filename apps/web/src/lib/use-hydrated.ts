'use client';

import { useSyncExternalStore } from 'react';

const noopSubscribe = () => () => {};

/**
 * False on the server and during hydration, true afterwards (and straight away on client-side
 * navigation). React renders the server snapshot while hydrating, then re-renders with the client
 * one, so anything that depends on the browser (its time zone, the current time) can switch over
 * without a hydration mismatch and without a setState-in-effect.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

const TICK_MS = 10_000;

function subscribeClock(onTick: () => void): () => void {
  const id = setInterval(onTick, TICK_MS);
  return () => clearInterval(id);
}

/** Current time in whole seconds (stable within a second), re-read every 10s; null before hydration. */
export function useNowSeconds(): number | null {
  return useSyncExternalStore(
    subscribeClock,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}
