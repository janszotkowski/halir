import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useId } from 'react';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

export type SegmentedOption<Value extends string> = {
    value: Value;
    label: string;
    icon?: LucideIcon;
    /** Show only the icon; the label becomes the accessible name. */
    iconOnly?: boolean;
};

type SegmentedControlProps<Value extends string> = {
    options: readonly SegmentedOption<Value>[];
    value: Value;
    onValueChange: (value: Value) => void;
    'aria-label': string;
    /** `default` on the page, `glass` over the ember surface, `compact` for the small theme switch. */
    tone?: 'default' | 'glass' | 'compact';
    /** Options share the width equally. */
    stretch?: boolean;
    className?: string;
};

const TRACK = {
    default: 'h-11 gap-1 rounded-full bg-card p-1 shadow-soft',
    glass: 'glass h-11 gap-1 rounded-full p-1',
    compact: 'h-8 gap-0.5 rounded-full bg-muted p-0.5',
} as const;

const OPTION = {
    default: 'h-9 px-4 text-[14px] text-muted-foreground hover:text-foreground data-pressed:text-primary-foreground',
    glass: 'h-9 px-4 text-[14px] text-white/70 hover:text-white data-pressed:text-neutral-950',
    compact: 'h-7 px-2.5 text-[12px] text-muted-foreground hover:text-foreground data-pressed:text-foreground',
} as const;

const INDICATOR = {
    default: 'bg-primary shadow-soft',
    glass: 'bg-white shadow-soft',
    compact: 'bg-card shadow-soft',
} as const;

/**
 * A row of mutually exclusive choices (period, transaction type, theme). The pill is one element shared through
 * `layoutId`, so it slides to the picked option instead of jumping. Arrow keys move between options.
 */
export const SegmentedControl = <Value extends string>(props: SegmentedControlProps<Value>) => {
    const indicatorId = useId();
    const tone = props.tone ?? 'default';
    return (
        <ToggleGroup
            value={[props.value]}
            onValueChange={(next) => {
                // A click on the pressed option would unpress it; a segmented control always has one picked.
                const picked = next[0];
                if (picked !== undefined) props.onValueChange(picked);
            }}
            aria-label={props['aria-label']}
            className={cn('inline-flex items-center', TRACK[tone], props.stretch === true && 'flex w-full', props.className)}
        >
            {props.options.map((option) => {
                const active = option.value === props.value;
                return (
                    <Toggle
                        key={option.value}
                        value={option.value}
                        aria-label={option.iconOnly === true ? option.label : undefined}
                        className={cn(
                            'relative flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            OPTION[tone],
                            option.iconOnly === true && 'aspect-square px-0',
                            props.stretch === true && 'flex-1',
                        )}
                    >
                        {active && (
                            <motion.span
                                layoutId={indicatorId}
                                transition={SPRINGS.snappy}
                                className={cn('absolute inset-0 rounded-full', INDICATOR[tone])}
                            />
                        )}
                        {option.icon !== undefined && (
                            <option.icon
                                aria-hidden={true}
                                className={'relative size-3.5'}
                            />
                        )}
                        {option.iconOnly !== true && <span className={'relative'}>{option.label}</span>}
                    </Toggle>
                );
            })}
        </ToggleGroup>
    );
};
