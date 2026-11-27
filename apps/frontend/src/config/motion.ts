import { spring, type Transition } from 'motion/react';
import { toast } from '@yusufceng1z/ding-react';

type SpringPhysics = { stiffness: number; damping: number; mass: number };

/**
 * The three springs of the app (see "Motion" in docs/SPEC.md). Every animation uses one of them, and the toasts get
 * the same physics, so the whole app moves alike.
 */
const PHYSICS = {
    /** Stiff, almost no overshoot: popovers, menus, hover, indicators. */
    snappy: { stiffness: 520, damping: 38, mass: 0.8 },
    /** Clear overshoot: completion, kanban drop, adding a label, counts. */
    bouncy: { stiffness: 420, damping: 17, mass: 0.9 },
    /** Soft: panels, peek, page transitions, collapsing. */
    smooth: { stiffness: 230, damping: 30, mass: 1 },
} as const satisfies Record<string, SpringPhysics>;

export type SpringName = keyof typeof PHYSICS;

export const SPRINGS: Record<SpringName, Transition> = {
    snappy: { type: 'spring', ...PHYSICS.snappy },
    bouncy: { type: 'spring', ...PHYSICS.bouncy },
    smooth: { type: 'spring', ...PHYSICS.smooth },
};

/**
 * The few timed tweens, for what a spring does not suit: things leaving (an exit should not bounce), dims and
 * backdrops, a row folding away, a glow fading, and the completion burst. Everything that arrives or moves uses a spring.
 */
export const TWEENS = {
    /** A leaving element fades and shrinks quickly; also every animation under reduced motion. */
    exit: { duration: 0.12 },
    /** A dim or backdrop behind a panel or dialog. */
    fade: { duration: 0.2 },
    /** A deleted row folding away; the rest close the gap. */
    fold: { duration: 0.18, ease: 'easeIn' },
    /** The glow of a new row fading out. */
    glow: { duration: 1.4, delay: 0.25, ease: 'easeOut' },
    /** The particles of a completion (~400 ms). */
    burst: { duration: 0.42, ease: [0.2, 0.7, 0.3, 1] },
    /** A sheet or drawer leaving: quick, no bounce, the iOS curve. */
    slide: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
    /** The check mark drawing itself into a completed status circle. */
    draw: { duration: 0.28, delay: 0.1, ease: 'easeOut' },
} as const satisfies Record<string, Transition>;

/**
 * A spring as a CSS easing (`linear(…)`) and its duration in ms, for animations that are not motion's, such as dnd-kit
 * moving the cards that make room.
 */
export const cssSpring = (name: SpringName): { duration: number; easing: string } => {
    const css = spring({ ...PHYSICS[name], keyframes: [0, 1] }).toString();
    const split = css.indexOf('ms ');
    return { duration: Number(css.slice(0, split)), easing: css.slice(split + 3) };
};

/** Ding toasts move on the same springs: they arrive bouncy, the pill morphs smoothly, the stack shuffles snappily. */
export const configureToastSprings = () => {
    toast.configure({ springs: { enter: PHYSICS.bouncy, morph: PHYSICS.smooth, stack: PHYSICS.snappy } });
};
