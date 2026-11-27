/**
 * Browser storage that can be off (private mode, blocked site data): reading gives `null` and writing does nothing,
 * so a remembered choice simply lasts until the page is left.
 */

export const readStorage = (key: string, storage: () => Storage = () => localStorage): string | null => {
    try {
        return storage().getItem(key);
    } catch {
        return null;
    }
};

export const writeStorage = (key: string, value: string, storage: () => Storage = () => localStorage) => {
    try {
        storage().setItem(key, value);
    } catch {
        // Storage is off: the value lasts until the page is left.
    }
};

/** A stored JSON value, or `undefined` when nothing is stored, storage is off, or it does not parse. */
export const readStoredJson = (key: string, storage?: () => Storage): unknown => {
    const raw = readStorage(key, storage);
    if (raw === null) return undefined;
    try {
        return JSON.parse(raw) as unknown;
    } catch {
        return undefined;
    }
};
