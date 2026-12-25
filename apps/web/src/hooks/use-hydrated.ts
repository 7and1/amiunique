'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * False in the prerendered HTML and the hydration pass, true right after.
 * Gate text that depends on the visitor's clock or time zone with it, so the
 * first client render matches the static export.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
