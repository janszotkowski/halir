import { useSyncExternalStore } from 'react';
import { readStorage, writeStorage } from '@lib/storage';

export const THEME_PREFERENCES = ['system', 'light', 'dark'] as const;

/** What the owner picked; `system` follows the OS. */
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

export const THEME_STORAGE_KEY = 'halir.theme';

/** Anything unknown (nothing stored, an old value, storage blocked) means `system`. */
export const parseThemePreference = (raw: string | null | undefined): ThemePreference => THEME_PREFERENCES.find((theme) => theme === raw) ?? 'system';

/**
 * Runs in `<head>` before the first paint, so a stored dark theme never flashes light. It must stay self-contained:
 * it is serialised into the page, nothing it refers to is in scope there.
 */
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:'system'}catch(e){document.documentElement.dataset.theme='system'}`;

const readStored = (): ThemePreference => parseThemePreference(readStorage(THEME_STORAGE_KEY));

const listeners = new Set<() => void>();
let current: ThemePreference | undefined;

const getSnapshot = (): ThemePreference => {
    current ??= readStored();
    return current;
};

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

/** Stores the preference and applies it as `data-theme` on `<html>`, which the `dark` variant in app.css reads. */
export const setThemePreference = (preference: ThemePreference) => {
    current = preference;
    writeStorage(THEME_STORAGE_KEY, preference);
    document.documentElement.dataset['theme'] = preference;
    for (const listener of listeners) listener();
};

export const useThemePreference = (): ThemePreference => useSyncExternalStore(subscribe, getSnapshot, () => 'system');
