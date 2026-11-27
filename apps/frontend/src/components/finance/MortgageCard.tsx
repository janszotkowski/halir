import { Slider } from '@base-ui/react/slider';
import { CalendarClock, House } from 'lucide-react';
import { motion } from 'motion/react';
import { useId, useState } from 'react';
import { MORTGAGE, MORTGAGE_BALANCE, MORTGAGE_NEXT_INTEREST, MORTGAGE_PAYMENT } from '@components/finance/mockAccounts';
import { MorphText } from '@components/ui/morph-text';
import { Money } from '@components/ui/money';
import { SPRINGS } from '@config/motion';
import { smoothPath } from '@lib/chart';
import { formatDuration, payoff, schedule } from '@lib/loan';
import { useElementSize } from '@lib/useElementSize';
import { cn } from '@lib/utils';

/** Months are counted from the mock's "today", November 2026. */
const TODAY = { year: 2026, month: 10 };
const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' });

const monthLabel = (monthsFromNow: number): string => MONTH.format(new Date(TODAY.year, TODAY.month + monthsFromNow, 1));

const EXTRA_MAX = 1_000_000;
const EXTRA_STEP = 50_000;
const PAD = { top: 12, bottom: 4, x: 4 };

/** The balance at the end of every year from now, for both plans, so the two lines have the same points and can morph. */
const yearlyBalances = (extraMinor: number, years: number): number[] => {
    const rows = schedule(MORTGAGE_BALANCE, MORTGAGE.rateBp, MORTGAGE_PAYMENT, extraMinor);
    return Array.from({ length: years + 1 }, (_, year) => (year === 0 ? MORTGAGE_BALANCE : (rows[year * 12 - 1]?.balanceMinor ?? 0)));
};

type MortgageCardProps = { className?: string };

/**
 * The mortgage in one card: what is left and how much is repaid, the next payment split into principal (which lowers
 * the debt) and interest (the cost), the refix date, and the balance falling to zero. The slider tries a monthly
 * overpayment: the dashed line morphs, and the payoff date and interest saved roll to the new figures.
 */
export const MortgageCard = (props: MortgageCardProps) => {
    const gradientId = useId();
    const [extra, setExtra] = useState(0);
    const [ref, size] = useElementSize<HTMLDivElement>();

    const base = payoff(MORTGAGE_BALANCE, MORTGAGE.rateBp, MORTGAGE_PAYMENT);
    const plan = payoff(MORTGAGE_BALANCE, MORTGAGE.rateBp, MORTGAGE_PAYMENT, extra);
    const years = Math.ceil(base.months / 12);
    const repaid = 1 - MORTGAGE_BALANCE / MORTGAGE.principalMinor;
    const nextPrincipal = MORTGAGE_PAYMENT - MORTGAGE_NEXT_INTEREST;

    const toPoints = (values: readonly number[]) =>
        values.map((value, index) => ({
            x: PAD.x + (index / years) * Math.max(0, size.width - PAD.x * 2),
            y: PAD.top + (1 - value / MORTGAGE_BALANCE) * Math.max(0, size.height - PAD.top - PAD.bottom),
        }));
    const baseLine = smoothPath(toPoints(yearlyBalances(0, years)));
    const planLine = smoothPath(toPoints(yearlyBalances(extra, years)));
    const baseArea = `${baseLine} L ${size.width - PAD.x} ${size.height} L ${PAD.x} ${size.height} Z`;

    return (
        <section className={cn('flex flex-col gap-6 rounded-[28px] bg-card p-5 shadow-soft sm:p-6', props.className)}>
            <div className={'flex flex-wrap items-start justify-between gap-3'}>
                <div className={'flex items-center gap-3'}>
                    <span className={'flex size-11 items-center justify-center rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400'}>
                        <House className={'size-[18px]'} />
                    </span>
                    <div className={'flex flex-col'}>
                        <h2 className={'text-[17px] font-semibold tracking-[-0.01em]'}>Mortgage</h2>
                        <span className={'text-[13px] text-muted-foreground'}>4,39 % fixed · since 2021</span>
                    </div>
                </div>
                {MORTGAGE.monthsToFixationEnd <= 18 && (
                    <span className={'inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ember-500/12 px-3 py-1.5 text-[12px] font-semibold text-ember-600 dark:text-ember-400'}>
                        <CalendarClock className={'size-3.5'} />
                        Refix in {MORTGAGE.monthsToFixationEnd} months
                    </span>
                )}
            </div>

            <div className={'flex items-end justify-between gap-4'}>
                <div className={'flex flex-col gap-1'}>
                    <span className={'text-[13px] text-muted-foreground'}>Still owed</span>
                    <Money
                        amountMinor={MORTGAGE_BALANCE}
                        className={'text-[30px] font-semibold tracking-[-0.04em] sm:text-[40px]'}
                    />
                    <span className={'text-[13px] text-muted-foreground'}>
                        of{' '}
                        <Money
                            amountMinor={MORTGAGE.principalMinor}
                            showFraction={false}
                        />{' '}
                        borrowed
                    </span>
                </div>
                <div className={'relative size-16 shrink-0 sm:size-20'}>
                    <svg
                        viewBox={'0 0 100 100'}
                        className={'size-full -rotate-90'}
                        aria-hidden={true}
                    >
                        <circle
                            cx={50}
                            cy={50}
                            r={42}
                            fill={'none'}
                            strokeWidth={10}
                            className={'stroke-muted'}
                        />
                        <motion.circle
                            cx={50}
                            cy={50}
                            r={42}
                            fill={'none'}
                            strokeWidth={10}
                            strokeLinecap={'round'}
                            className={'stroke-rose-500'}
                            initial={{ pathLength: 0 }}
                            whileInView={{ pathLength: repaid }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
                        />
                    </svg>
                    <span className={'absolute inset-0 flex flex-col items-center justify-center leading-none'}>
                        <span className={'text-[15px] font-semibold sm:text-[17px]'}>{Math.round(repaid * 100)} %</span>
                        <span className={'mt-1 text-[10px] text-muted-foreground'}>repaid</span>
                    </span>
                </div>
            </div>

            <div className={'flex flex-col gap-3 rounded-[22px] bg-muted p-4'}>
                <div className={'flex items-baseline justify-between'}>
                    <span className={'text-[13px] text-muted-foreground'}>Next payment · 15 Dec</span>
                    <Money
                        amountMinor={MORTGAGE_PAYMENT}
                        className={'text-[17px] font-semibold'}
                    />
                </div>
                <div className={'flex h-2.5 gap-1'}>
                    <motion.span
                        className={'h-full origin-left rounded-full bg-foreground'}
                        style={{ width: `${(nextPrincipal / MORTGAGE_PAYMENT) * 100}%` }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={SPRINGS.smooth}
                    />
                    <motion.span
                        className={'h-full origin-left rounded-full bg-rose-500'}
                        style={{ width: `${(MORTGAGE_NEXT_INTEREST / MORTGAGE_PAYMENT) * 100}%` }}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ ...SPRINGS.smooth, delay: 0.1 }}
                    />
                </div>
                <div className={'flex justify-between text-[12px]'}>
                    <span className={'flex items-center gap-1.5'}>
                        <span className={'size-2 rounded-full bg-foreground'} />
                        <span className={'text-muted-foreground'}>Principal</span>
                        <Money
                            amountMinor={nextPrincipal}
                            showFraction={false}
                            className={'font-semibold'}
                        />
                    </span>
                    <span className={'flex items-center gap-1.5'}>
                        <span className={'size-2 rounded-full bg-rose-500'} />
                        <span className={'text-muted-foreground'}>Interest</span>
                        <Money
                            amountMinor={MORTGAGE_NEXT_INTEREST}
                            showFraction={false}
                            className={'font-semibold'}
                        />
                    </span>
                </div>
            </div>

            <div className={'flex flex-col gap-2'}>
                <div
                    ref={ref}
                    className={'relative h-36'}
                    role={'img'}
                    aria-label={`Balance falling to zero by ${monthLabel(plan.months)}`}
                >
                    {size.width > 0 && (
                        <svg
                            width={size.width}
                            height={size.height}
                            className={'absolute inset-0 overflow-visible'}
                        >
                            <defs>
                                <linearGradient
                                    id={gradientId}
                                    x1={'0'}
                                    x2={'0'}
                                    y1={'0'}
                                    y2={'1'}
                                >
                                    <stop
                                        offset={'0%'}
                                        stopColor={'#f43f5e'}
                                        stopOpacity={0.22}
                                    />
                                    <stop
                                        offset={'100%'}
                                        stopColor={'#f43f5e'}
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            </defs>
                            <path
                                d={baseArea}
                                fill={`url(#${gradientId})`}
                            />
                            <path
                                d={baseLine}
                                fill={'none'}
                                strokeWidth={2.5}
                                className={'stroke-rose-500'}
                            />
                            <motion.path
                                initial={false}
                                animate={{ d: planLine, opacity: extra > 0 ? 1 : 0 }}
                                transition={SPRINGS.smooth}
                                fill={'none'}
                                strokeWidth={2.5}
                                strokeDasharray={'6 6'}
                                strokeLinecap={'round'}
                                className={'stroke-foreground'}
                            />
                        </svg>
                    )}
                </div>
                <div className={'flex justify-between text-[11px] text-muted-foreground'}>
                    <span>Now</span>
                    <span>{TODAY.year + Math.round(years / 2)}</span>
                    <span>{TODAY.year + years}</span>
                </div>
            </div>

            <div className={'flex flex-col gap-4 border-t border-border pt-5'}>
                <div className={'flex items-baseline justify-between gap-3'}>
                    <span className={'text-[14px] font-medium'}>Pay extra every month</span>
                    <Money
                        amountMinor={extra}
                        rolling
                        showFraction={false}
                        className={'text-[17px] font-semibold'}
                    />
                </div>
                <Slider.Root
                    value={extra}
                    min={0}
                    max={EXTRA_MAX}
                    step={EXTRA_STEP}
                    onValueChange={(value) => setExtra(Array.isArray(value) ? (value[0] ?? 0) : value)}
                >
                    <Slider.Control className={'flex h-8 w-full touch-none items-center'}>
                        <Slider.Track className={'relative h-2 w-full rounded-full bg-muted'}>
                            <Slider.Indicator className={'rounded-full bg-foreground'} />
                            <Slider.Thumb
                                className={
                                    'size-6 rounded-full border-4 border-foreground bg-card shadow-soft transition-transform outline-none focus-visible:ring-4 focus-visible:ring-ring/40 active:scale-110'
                                }
                            />
                        </Slider.Track>
                    </Slider.Control>
                </Slider.Root>
                <div className={'grid grid-cols-2 gap-3'}>
                    <div className={'flex flex-col gap-0.5 rounded-[20px] bg-muted p-4'}>
                        <span className={'text-[12px] text-muted-foreground'}>Debt-free</span>
                        <MorphText className={'text-[17px] font-semibold'}>{monthLabel(plan.months)}</MorphText>
                        <span className={'text-[12px] text-muted-foreground'}>{extra > 0 ? `${formatDuration(base.months - plan.months)} sooner` : `in ${formatDuration(base.months)}`}</span>
                    </div>
                    <div className={'flex flex-col gap-0.5 rounded-[20px] bg-muted p-4'}>
                        <span className={'text-[12px] text-muted-foreground'}>{extra > 0 ? 'Interest saved' : 'Interest still to pay'}</span>
                        <Money
                            amountMinor={extra > 0 ? base.interestMinor - plan.interestMinor : base.interestMinor}
                            rolling
                            showFraction={false}
                            className={cn('text-[17px] font-semibold', extra > 0 && 'text-income')}
                        />
                        <span className={'text-[12px] text-muted-foreground'}>over the rest of the loan</span>
                    </div>
                </div>
            </div>
        </section>
    );
};
