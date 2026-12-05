'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * True once the element is within `rootMargin` of the viewport (and stays true). Used to hold back
 * the landing-page map teaser, its Leaflet chunk, tiles and data, until it is about to be seen.
 * When `enabled` is false, or IntersectionObserver is unavailable, it is true straight away.
 */
export function useNearViewport(ref: RefObject<Element | null>, enabled = true, rootMargin = '200px'): boolean {
  const [near, setNear] = useState(!enabled);

  useEffect(() => {
    if (!enabled || near) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const t = setTimeout(() => setNear(true), 0);
      return () => clearTimeout(t);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, near, ref, rootMargin]);

  return near;
}
