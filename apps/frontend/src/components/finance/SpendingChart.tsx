import { motion } from 'motion/react';
import { useId, useState, type PointerEvent } from 'react';
import { SPENDING, type Period } from '@components/finance/mock';
import { Money } from '@components/ui/money';
import { SegmentedControl, type SegmentedOption } from '@components/ui/segmented-control';
import { SPRINGS } from '@config/motion';
import { smoothPath } from '@lib/chart';
import { useElementSize } from '@lib/useElementSize';
import { cn } from '@lib/utils';

const PERIODS: readonly SegmentedOption<Period>[] = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
];

/** Room above the line for the tooltip, and a little below it. */
const PAD = { top: 52, bottom: 10, x: 14 };

type SpendingChartProps = { className?: string };

/**
 * Spending over the picked period as one smooth line. It draws itself in, morphs when the period changes, and a
 * finger or the pointer scrubs along it: the marker and its tooltip follow on springs.
 */
export const SpendingChart = (props: SpendingChartProps) => {
    const gradientId = useId();
    const [period, setPeriod] = useState<Period>('month');
    const series = SPENDING[period];
    const [active, setActive] = useState(series.length - 3);
    const [ref, size] = useElementSize<HTMLDivElement>();

    const max = Math.max(...series.map((point) => point.amountMinor)) * 1.1;
    const innerWidth = Math.max(0, size.width - PAD.x * 2);
    const innerHeight = Math.max(0, size.height - PAD.top - PAD.bottom);
    const points = series.map((point, index) => ({
        x: PAD.x + (index / (series.length - 1)) * innerWidth,
        y: PAD.top + innerHeight - (point.amountMinor / max) * innerHeight,
    }));
    const line = smoothPath(points);
    const area = `${line} L ${PAD.x + innerWidth} ${size.height} L ${PAD.x} ${size.height} Z`;
    const marker = points[active] ?? { x: 0, y: 0 };
    const total = series.reduce((sum, point) => sum + point.amountMinor, 0);

    const scrub = (event: PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const ratio = (event.clientX - rect.left - PAD.x) / Math.max(1, innerWidth);
        setActive(Math.max(0, Math.min(series.length - 1, Math.round(ratio * (series.length - 1)))));
    };

    return (
        <section className={cn('flex flex-col gap-5 rounded-[28px] bg-card p-5 shadow-soft sm:p-6', props.className)}>
            <div className={'flex flex-wrap items-start justify-between gap-4'}>
                <div className={'flex flex-col gap-1'}>
                    <span className={'text-[14px] text-muted-foreground'}>Spent this {period}</span>
                    <Money
                        amountMinor={total}
                        rolling
                        className={'text-[30px] font-semibold tracking-[-0.035em]'}
                    />
                </div>
                <SegmentedControl
                    aria-label={'Period'}
                    options={PERIODS}
                    value={period}
                    onValueChange={(next) => {
                        setPeriod(next);
                        setActive(SPENDING[next].length - 3);
                    }}
                    tone={'compact'}
                />
            </div>
            <div
                ref={ref}
                role={'img'}
                aria-label={`Spending chart, ${period}`}
                className={'relative h-56 touch-pan-y select-none sm:h-64'}
                onPointerMove={scrub}
                onPointerDown={scrub}
            >
                {size.width > 0 && (
                    <>
                        <svg
                            width={size.width}
                            height={size.height}
                            className={'absolute inset-0 overflow-visible'}
                        >
                            <defs>
                                <linearGradient
                                    id={`${gradientId}-area`}
                                    x1={'0'}
                                    x2={'0'}
                                    y1={'0'}
                                    y2={'1'}
                                >
                                    <stop
                                        offset={'0%'}
                                        stopColor={'#f25a14'}
                                        stopOpacity={0.28}
                                    />
                                    <stop
                                        offset={'100%'}
                                        stopColor={'#f25a14'}
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                                <linearGradient
                                    id={`${gradientId}-line`}
                                    x1={'0'}
                                    x2={'1'}
                                    y1={'0'}
                                    y2={'0'}
                                >
                                    <stop
                                        offset={'0%'}
                                        stopColor={'#a8250c'}
                                    />
                                    <stop
                                        offset={'60%'}
                                        stopColor={'#f25a14'}
                                    />
                                    <stop
                                        offset={'100%'}
                                        stopColor={'#ffa35f'}
                                    />
                                </linearGradient>
                            </defs>
                            <motion.path
                                initial={{ opacity: 0 }}
                                animate={{ d: area, opacity: 1 }}
                                transition={SPRINGS.smooth}
                                fill={`url(#${gradientId}-area)`}
                            />
                            <motion.path
                                initial={{ pathLength: 0 }}
                                animate={{ d: line, pathLength: 1 }}
                                transition={{ ...SPRINGS.smooth, pathLength: { duration: 1.1, ease: [0.65, 0, 0.35, 1] } }}
                                fill={'none'}
                                stroke={`url(#${gradientId}-line)`}
                                strokeWidth={3}
                                strokeLinecap={'round'}
                            />
                        </svg>
                        {/* The guide, the marker and the tooltip: HTML over the SVG, moved with transforms only. */}
                        <motion.span
                            aria-hidden={true}
                            className={'absolute top-0 bottom-0 left-0 w-0 border-l border-dashed border-foreground/20'}
                            initial={false}
                            animate={{ x: marker.x }}
                            transition={SPRINGS.snappy}
                        />
                        <motion.span
                            aria-hidden={true}
                            className={'absolute top-0 left-0 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-ember-500 bg-card shadow-[0_0_0_6px_rgb(242_90_20/0.18)]'}
                            initial={false}
                            animate={{ x: marker.x, y: marker.y }}
                            transition={SPRINGS.snappy}
                        />
                        <motion.div
                            className={
                                'absolute top-0 left-0 -translate-x-1/2 -translate-y-[calc(100%+14px)] rounded-full bg-primary px-3 py-1.5 text-[13px] font-semibold text-primary-foreground shadow-lift'
                            }
                            initial={false}
                            animate={{ x: Math.max(48, Math.min(size.width - 48, marker.x)), y: marker.y }}
                            transition={SPRINGS.snappy}
                        >
                            <Money
                                amountMinor={series[active]?.amountMinor ?? 0}
                                rolling
                                showFraction={false}
                            />
                        </motion.div>
                    </>
                )}
            </div>
            <div className={'flex justify-between px-1'}>
                {series.map((point, index) => (
                    <button
                        key={point.label}
                        type={'button'}
                        onClick={() => setActive(index)}
                        className={cn(
                            'w-9 rounded-full py-1 text-center text-[12px] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                            index === active ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {point.label}
                    </button>
                ))}
            </div>
        </section>
    );
};
