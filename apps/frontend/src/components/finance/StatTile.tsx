import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { SPRINGS } from '@config/motion';
import { formatPercent } from '@lib/money';
import { cn } from '@lib/utils';

type Tone = 'income' | 'ember' | 'neutral';

const TONES: Record<Tone, { chip: string; badge: string; stroke: string }> = {
    income: { chip: 'bg-income/15 text-income', badge: 'bg-income/10 text-income', stroke: 'stroke-income' },
    ember: { chip: 'bg-ember-500/15 text-ember-600 dark:text-ember-400', badge: 'bg-ember-500/10 text-ember-600 dark:text-ember-400', stroke: 'stroke-ember-500' },
    neutral: { chip: 'bg-foreground/8 text-foreground', badge: 'bg-foreground/8 text-foreground', stroke: 'stroke-foreground' },
};

type StatTileProps = {
    label: string;
    icon: LucideIcon;
    tone: Tone;
    /** The figure, usually a `Money`. */
    value: ReactNode;
    /** Against last month, in percent. */
    changePercent: number;
    /** A few values for the sparkline, oldest first. */
    trend: readonly number[];
    index?: number;
    className?: string;
};

const sparkline = (values: readonly number[]): string => {
    const max = Math.max(...values);
    const min = Math.min(...values);
    return values.map((value, index) => `${index === 0 ? 'M' : 'L'} ${(index / (values.length - 1)) * 100} ${30 - ((value - min) / Math.max(1, max - min)) * 26}`).join(' ');
};

/** A figure of the month (income, expenses, savings rate, net worth): the value, the change and a sparkline that wipes in. */
export const StatTile = (props: StatTileProps) => {
    const tone = TONES[props.tone];
    return (
        <motion.section
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.smooth, delay: (props.index ?? 0) * 0.05 }}
            whileHover={{ y: -3 }}
            className={cn('flex flex-col gap-4 rounded-[28px] bg-card p-5 shadow-soft', props.className)}
        >
            <div className={'flex items-center justify-between'}>
                <span className={cn('flex size-10 items-center justify-center rounded-full', tone.chip)}>
                    <props.icon className={'size-[18px]'} />
                </span>
                <span className={cn('rounded-full px-2.5 py-1 text-[12px] font-semibold', tone.badge)}>
                    {props.changePercent >= 0 ? '+' : '−'}
                    {formatPercent(Math.abs(props.changePercent))}
                </span>
            </div>
            <div className={'flex flex-col gap-0.5'}>
                <span className={'text-[13px] text-muted-foreground'}>{props.label}</span>
                <span className={'text-[24px] font-semibold tracking-[-0.035em]'}>{props.value}</span>
            </div>
            {/* Stretched to the tile's width (non-scaling stroke), so it is revealed with a clip, not drawn with pathLength. */}
            <motion.svg
                viewBox={'0 0 100 32'}
                preserveAspectRatio={'none'}
                className={'h-8 w-full overflow-visible'}
                aria-hidden={true}
                initial={{ clipPath: 'inset(-10% 100% -10% 0)' }}
                animate={{ clipPath: 'inset(-10% 0% -10% 0)' }}
                transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1], delay: 0.2 + (props.index ?? 0) * 0.05 }}
            >
                <path
                    d={sparkline(props.trend)}
                    fill={'none'}
                    vectorEffect={'non-scaling-stroke'}
                    strokeWidth={2}
                    strokeLinecap={'round'}
                    strokeLinejoin={'round'}
                    className={tone.stroke}
                />
            </motion.svg>
        </motion.section>
    );
};
