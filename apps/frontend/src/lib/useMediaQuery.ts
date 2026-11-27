import { useSyncExternalStore } from 'react';

/** Whether a CSS media query matches now; re-renders when that changes. For what CSS alone cannot do. */
export const useMediaQuery = (query: string): boolean =>
    useSyncExternalStore(
        (listener) => {
            const media = window.matchMedia(query);
            media.addEventListener('change', listener);
            return () => media.removeEventListener('change', listener);
        },
        () => window.matchMedia(query).matches,
        () => false,
    );

/** Whether the window is phone-narrow: below Tailwind's `sm`. A different element or an animated size. */
export const useNarrow = (): boolean => useMediaQuery('(width < 40rem)');
