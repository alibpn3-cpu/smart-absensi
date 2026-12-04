import { describe, expect, it } from 'vitest';
import { isBirthdayEnabled, shouldShowBirthday } from './birthdayVisibility';

describe('Birthday master switch', () => {
  it('OFF hides Birthday globally, including areas that allow it', () => {
    expect(shouldShowBirthday('false', false)).toBe(false);
    expect(shouldShowBirthday('false', true)).toBe(false);
  });
  it('ON still respects the per-area restriction', () => {
    expect(shouldShowBirthday('true', true)).toBe(false);
    expect(shouldShowBirthday('true', false)).toBe(true);
  });
  it('keeps current visibility when the setting has not been created', () => {
    expect(isBirthdayEnabled(undefined)).toBe(true);
    expect(isBirthdayEnabled(null)).toBe(true);
    expect(shouldShowBirthday(undefined, true)).toBe(false);
  });
});