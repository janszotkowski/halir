import { useCallback, useState } from 'react';

export type ElementSize = { width: number; height: number };

/** The element's content size, kept current by a ResizeObserver. Attach the returned callback as its `ref`. */
export const useElementSize = <T extends HTMLElement>(): [(element: T | null) => void, ElementSize] => {
    const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 });
    const ref = useCallback((element: T | null) => {
        if (element === null) return undefined;
        const observer = new ResizeObserver((entries) => {
            const box = entries[0]?.contentRect;
            if (box !== undefined) setSize({ width: Math.round(box.width), height: Math.round(box.height) });
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return [ref, size];
};
