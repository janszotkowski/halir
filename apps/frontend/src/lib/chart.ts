export type Point = { x: number; y: number };

/**
 * A smooth line through the points (Catmull–Rom as cubic Béziers). The same number of points always gives the same
 * commands, so motion can morph one line into another.
 */
export const smoothPath = (points: readonly Point[]): string => {
    if (points.length === 0) return '';
    const at = (index: number): Point => points[Math.max(0, Math.min(points.length - 1, index))] ?? { x: 0, y: 0 };
    let d = `M ${at(0).x} ${at(0).y}`;
    for (let index = 0; index < points.length - 1; index++) {
        const [p0, p1, p2, p3] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
        const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
        const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
        d += ` C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`;
    }
    return d;
};
