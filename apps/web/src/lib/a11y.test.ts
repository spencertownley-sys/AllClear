import { describe, expect, it } from 'vitest';
import { idSlug, nextIndex } from './a11y';

describe('nextIndex', () => {
  it('moves forward and back with wrapping', () => {
    expect(nextIndex('ArrowRight', 0, 3)).toBe(1);
    expect(nextIndex('ArrowDown', 2, 3)).toBe(0);
    expect(nextIndex('ArrowLeft', 0, 3)).toBe(2);
    expect(nextIndex('ArrowUp', 1, 3)).toBe(0);
  });

  it('jumps to the ends', () => {
    expect(nextIndex('Home', 2, 4)).toBe(0);
    expect(nextIndex('End', 0, 4)).toBe(3);
  });

  it('treats an unfocused group as starting at the first item', () => {
    expect(nextIndex('ArrowRight', -1, 3)).toBe(1);
  });

  it('ignores other keys and empty groups', () => {
    expect(nextIndex('Enter', 0, 3)).toBeNull();
    expect(nextIndex('ArrowRight', 0, 0)).toBeNull();
  });
});

describe('idSlug', () => {
  it('turns a day heading into a single IDREF token', () => {
    expect(idSlug('Thursday, December 3')).toBe('thursday-december-3');
    expect(idSlug('  Mom’s house! ')).toBe('mom-s-house');
  });
});
