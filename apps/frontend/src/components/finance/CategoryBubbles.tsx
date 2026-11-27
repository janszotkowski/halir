import { motion } from 'motion/react';
import { useState } from 'react';
import { CATEGORIES, CATEGORY_SHARES, type CategoryId } from '@components/finance/mock';
import { MorphText } from '@components/ui/morph-text';
import { Money } from '@components/ui/money';
import { SPRINGS } from '@config/motion';
import { formatPercent } from '@lib/money';
import { cn } from '@lib/utils';

/**
 * Where each bubble sits, in units of the box's width (100 wide, 110 tall): centre and radius. Hand-placed so the
 * bubbles nest without touching, largest share largest.
 */
const LAYOUT: readonly { cx: number; cy: number; r: number }[] = [
    { cx: 64, cy: 58, r: 24 },
    { cx: 27, cy: 25, r: 20 },
    { cx: 34, cy: 91, r: 17 },
    { cx: 20, cy: 62, r: 14 },
    { cx: 76, cy: 17, r: 14 },
    { cx: 78, cy: 95, r: 13 },
];

const HEIGHT = 110;

type CategoryBubblesProps = { className?: string };

/**
 * The month's spending by category as glass bubbles on the ember surface, sized by share, each with an arc that draws
 * its share around the edge. They pop in one after another and float gently; picking one shows its amount below.
 */
export const CategoryBubbles = (props: CategoryBubblesProps) => {
    const [selected, setSelected] = useState<CategoryId>(CATEGORY_SHARES[0]?.category ?? 'groceries');
    const current = CATEGORY_SHARES.find((item) => item.category === selected) ?? CATEGORY_SHARES[0];
    const total = CATEGORY_SHARES.reduce((sum, item) => sum + item.amountMinor, 0);

    return (
        <section className={cn('bg-ember flex flex-col overflow-hidden rounded-[32px] p-2 text-white shadow-ember', props.className)}>
            <div className={'flex items-center justify-between px-4 pt-3'}>
                <h2 className={'text-[17px] font-semibold tracking-[-0.01em]'}>Where it went</h2>
                <span className={'glass rounded-full px-3 py-1 text-[12px]'}>November</span>
            </div>
            <div className={'relative mx-3 my-4 aspect-[100/110]'}>
                {CATEGORY_SHARES.map((item, index) => {
                    const spot = LAYOUT[index];
                    if (spot === undefined) return null;
                    const category = CATEGORIES[item.category];
                    const active = item.category === selected;
                    return (
                        <motion.button
                            key={item.category}
                            type={'button'}
                            aria-pressed={active}
                            aria-label={`${category.label}, ${formatPercent(item.share)}`}
                            onClick={() => setSelected(item.category)}
                            className={'@container absolute rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white'}
                            style={{ left: `${spot.cx - spot.r}%`, top: `${((spot.cy - spot.r) / HEIGHT) * 100}%`, width: `${spot.r * 2}%`, aspectRatio: '1' }}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: active ? 1.06 : 1, opacity: 1, y: [0, -3, 0] }}
                            transition={{
                                scale: { ...SPRINGS.bouncy, delay: 0.05 + index * 0.06 },
                                opacity: { duration: 0.2, delay: 0.05 + index * 0.06 },
                                y: { duration: 4 + index * 0.7, repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 },
                            }}
                            whileHover={{ scale: active ? 1.08 : 1.04 }}
                            whileTap={{ scale: 0.96 }}
                        >
                            <span
                                className={cn(
                                    'absolute inset-0 rounded-full border transition-colors duration-300',
                                    active
                                        ? 'border-white/40 bg-[radial-gradient(circle_at_30%_25%,rgb(255_200_150/0.75),rgb(255_122_46/0.55)_55%,rgb(214_61_14/0.5))]'
                                        : 'border-white/15 bg-[radial-gradient(circle_at_30%_25%,rgb(255_255_255/0.26),rgb(255_255_255/0.06)_65%)] backdrop-blur-md',
                                )}
                            />
                            <svg
                                viewBox={'0 0 100 100'}
                                className={'absolute inset-0 -rotate-90'}
                                aria-hidden={true}
                            >
                                <motion.circle
                                    cx={50}
                                    cy={50}
                                    r={48.5}
                                    fill={'none'}
                                    stroke={'white'}
                                    strokeOpacity={active ? 0.95 : 0.7}
                                    strokeWidth={1.6}
                                    strokeLinecap={'round'}
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: item.share / 100 }}
                                    transition={{ duration: 1, delay: 0.3 + index * 0.06, ease: [0.65, 0, 0.35, 1] }}
                                />
                            </svg>
                            <span className={'relative flex h-full flex-col items-center justify-center gap-[3cqw] px-[10cqw] text-center'}>
                                <category.icon
                                    aria-hidden={true}
                                    className={'size-[18cqw] max-h-6 max-w-6'}
                                />
                                <span className={'line-clamp-2 text-[max(9px,10cqw)] leading-tight text-white/85'}>{category.label}</span>
                                <span className={'text-[max(11px,14cqw)] font-semibold tracking-[-0.02em]'}>{formatPercent(item.share)}</span>
                            </span>
                        </motion.button>
                    );
                })}
            </div>
            <div className={'flex flex-col gap-4 rounded-[26px] bg-card p-5 text-card-foreground'}>
                <div className={'flex items-baseline justify-between'}>
                    <MorphText className={'text-[15px] font-medium text-muted-foreground'}>{CATEGORIES[selected].label}</MorphText>
                    <span className={'text-[13px] text-muted-foreground'}>{current !== undefined && formatPercent(current.share)}</span>
                </div>
                <Money
                    amountMinor={current?.amountMinor ?? 0}
                    rolling
                    className={'text-[34px] font-semibold tracking-[-0.04em]'}
                />
                <div className={'flex h-2 overflow-hidden rounded-full bg-muted'}>
                    {CATEGORY_SHARES.map((item) => (
                        <motion.span
                            key={item.category}
                            className={cn('h-full origin-left', item.category === selected ? 'bg-ember-500' : 'bg-foreground/15')}
                            style={{ width: `${(item.amountMinor / total) * 100}%` }}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={SPRINGS.smooth}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
};
