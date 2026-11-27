import { describe, expect, it } from 'vitest';
import { parseThemePreference, THEME_BOOT_SCRIPT, THEME_STORAGE_KEY } from '@lib/theme';

describe('parseThemePreference', () => {
    it('keeps a known preference', () => {
        expect(parseThemePreference('light')).toBe('light');
        expect(parseThemePreference('dark')).toBe('dark');
        expect(parseThemePreference('system')).toBe('system');
    });

    it('falls back to system for anything else', () => {
        expect(parseThemePreference(null)).toBe('system');
        expect(parseThemePreference(undefined)).toBe('system');
        expect(parseThemePreference('DARK')).toBe('system');
        expect(parseThemePreference('')).toBe('system');
    });
});

/** Runs the boot script against a fake `localStorage` and `<html>`, and returns the `data-theme` it set. */
const boot = (getItem: (key: string) => string | null): string | undefined => {
    const documentElement = { dataset: {} as Record<string, string> };
    new Function('localStorage', 'document', THEME_BOOT_SCRIPT)({ getItem }, { documentElement });
    return documentElement.dataset['theme'];
};

describe('THEME_BOOT_SCRIPT', () => {
    it('applies the stored preference before React starts, like parseThemePreference', () => {
        for (const stored of ['light', 'dark', 'system', 'nonsense', null]) {
            expect(boot((key) => (key === THEME_STORAGE_KEY ? stored : null))).toBe(parseThemePreference(stored));
        }
    });

    it('falls back to system when storage throws', () => {
        expect(
            boot(() => {
                throw new Error('blocked');
            }),
        ).toBe('system');
    });
});
