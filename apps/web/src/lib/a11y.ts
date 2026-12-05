/** Keyboard helpers for ARIA composite widgets (tabs, radio groups). */

/** Index to move to for an arrow, Home or End key in a one-row group, wrapping at the ends. `null` for any other key. */
export function nextIndex(key: string, current: number, count: number): number | null {
  if (count <= 0) return null;
  const i = current < 0 ? 0 : current;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (i + 1) % count;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (i - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/**
 * onKeyDown for a tablist or radiogroup container: arrow keys, Home and End move focus to the next
 * item with the given role and select it (selection follows focus), as the ARIA patterns expect.
 * Pair with `tabIndex={selected ? 0 : -1}` on the items so the group is a single Tab stop.
 */
export function rovingKeyDown(role: 'tab' | 'radio') {
  return (e: React.KeyboardEvent<HTMLElement>) => {
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(`[role="${role}"]:not([disabled])`));
    const n = nextIndex(e.key, items.indexOf(document.activeElement as HTMLElement), items.length);
    if (n === null) return;
    e.preventDefault();
    items[n]!.focus();
    items[n]!.click();
  };
}

/** A string that is safe to use as an HTML id / IDREF (no spaces or punctuation). */
export function idSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
