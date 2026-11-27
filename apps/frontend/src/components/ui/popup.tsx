import { motion, type HTMLMotionProps } from 'motion/react';
import type { HTMLAttributes, ReactElement } from 'react';
import { SPRINGS, TWEENS } from '@config/motion';
import { cn } from '@lib/utils';

/** The look of every floating surface: popovers, menus, the command palette. Shadows only here. */
export const POPUP_SURFACE = 'rounded-[28px] border border-border bg-popover text-popover-foreground shadow-lift outline-none';

/** One row of a menu or list: 32 px, 13 px text, highlighted by keyboard or pointer. */
const POPUP_ITEM_BASE = 'relative flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-[13px] outline-none select-none data-highlighted:text-accent-foreground data-disabled:opacity-50';

export const POPUP_ITEM = `${POPUP_ITEM_BASE} data-highlighted:bg-accent`;

/** A popup item whose highlight slides from item to item instead of jumping: give it `render={slidingItem(id)}`. */
export const POPUP_ITEM_SLIDING = `${POPUP_ITEM_BASE} isolate`;

/**
 * Renders a menu item with the menu's one highlight element (`layoutId`), so it slides to the highlighted item like the
 * sidebar's indicator. `id` is one per menu (`useId`).
 */
export const slidingItem =
    (id: string) =>
    (itemProps: HTMLAttributes<HTMLDivElement>, state: { highlighted: boolean }): ReactElement => (
        <div {...itemProps}>
            {state.highlighted && (
                <motion.span
                    aria-hidden={true}
                    layoutId={id}
                    transition={SPRINGS.snappy}
                    className={'absolute inset-0 -z-10 rounded-md bg-accent'}
                />
            )}
            {itemProps.children}
        </div>
    );

type PopupMotionProps = HTMLMotionProps<'div'>;

/**
 * The popup element handed to a Base UI `render` prop: it scales in from its trigger (`--transform-origin`, set by the
 * positioner) on the snappy spring and fades out. Base UI waits for the opacity animation before it unmounts.
 */
export const PopupMotion = (props: PopupMotionProps) => {
    const { className, ...rest } = props;
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: TWEENS.exit }}
            transition={SPRINGS.snappy}
            className={cn('origin-(--transform-origin)', POPUP_SURFACE, className)}
            {...rest}
        />
    );
};
