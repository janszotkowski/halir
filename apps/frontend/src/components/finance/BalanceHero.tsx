import { toast } from '@yusufceng1z/ding-react';
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { ThemeSwitch } from '@components/ThemeSwitch';
import { Button } from '@components/ui/button';
import { Money } from '@components/ui/money';
import { SPRINGS } from '@config/motion';
import { formatPercent } from '@lib/money';
import { cn } from '@lib/utils';

type MonthSummary = { incomeMinor: number; expensesMinor: number };

type BalanceHeroProps = {
    balanceMinor: number;
    changePercent: number;
    month: MonthSummary;
    hidden: boolean;
    onHiddenChange: (hidden: boolean) => void;
    onAction: (action: 'income' | 'expense' | 'transfer') => void;
    children?: ReactNode;
    className?: string;
};

const ACTIONS = [
    { action: 'income', label: 'Income', icon: ArrowDownLeft },
    { action: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
    { action: 'expense', label: 'Expense', icon: ArrowUpRight },
] as const;

type SummaryRowProps = { label: string; amountMinor: number; ratio: number; signed?: boolean; hidden: boolean; delay: number };

/** One line of the month panel: label, amount, and a bar whose length compares it with the month's income. */
const SummaryRow = (props: SummaryRowProps) => (
    <div className={'flex flex-col gap-2'}>
        <div className={'flex items-baseline justify-between gap-4'}>
            <span className={'text-[13px] text-white/80'}>{props.label}</span>
            <Money
                amountMinor={props.amountMinor}
                signed={props.signed ?? false}
                hidden={props.hidden}
                showFraction={false}
                className={'text-[15px] font-semibold'}
            />
        </div>
        <div className={'h-1.5 overflow-hidden rounded-full bg-black/20'}>
            <motion.div
                className={'h-full origin-left rounded-full bg-white'}
                style={{ width: `${Math.min(1, Math.abs(props.ratio)) * 100}%` }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ ...SPRINGS.bouncy, delay: props.delay }}
            />
        </div>
    </div>
);

/**
 * The top of the overview on the ember surface: the total balance (digits roll when it changes, the eye blurs it
 * away), the month's change and the three quick actions. On a phone it also carries the greeting, the theme and the
 * notifications; from 1024 px those move to the top bar, the balance aligns left and the month's summary sits beside it.
 */
export const BalanceHero = (props: BalanceHeroProps) => {
    const net = props.month.incomeMinor - props.month.expensesMinor;
    return (
        <section className={cn('bg-ember relative isolate overflow-hidden text-white shadow-ember [text-shadow:0_1px_14px_rgb(50_8_0/0.25)]', props.className)}>
            {/* Slow drifting glow, so the surface feels alive without moving anything that matters. */}
            <motion.span
                aria-hidden={true}
                className={'pointer-events-none absolute -top-24 -left-24 -z-10 size-72 rounded-full bg-ember-400/30 blur-3xl'}
                animate={{ x: [0, 60, 0], y: [0, 30, 0] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            />
            <span
                aria-hidden={true}
                className={'pointer-events-none absolute -right-20 -bottom-40 -z-10 hidden size-[28rem] rounded-full border border-white/10 lg:block'}
            />

            <div className={'flex items-center justify-between lg:hidden'}>
                <div className={'flex items-center gap-3'}>
                    <span className={'glass flex size-11 items-center justify-center rounded-full text-[15px] font-semibold'}>JS</span>
                    <div className={'flex flex-col leading-tight'}>
                        <span className={'text-[13px] text-white/80'}>Good evening</span>
                        <span className={'text-[16px] font-semibold'}>Jan</span>
                    </div>
                </div>
                <div className={'flex items-center gap-2'}>
                    <ThemeSwitch
                        variant={'button'}
                        className={'glass size-10 text-white hover:text-white'}
                    />
                    <Button
                        variant={'glass'}
                        size={'icon-sm'}
                        aria-label={'Notifications'}
                        onClick={() => toast.info('You are all caught up', { description: 'Imports and budget alerts will show up here.' })}
                    >
                        <Bell />
                        <span className={'absolute top-2.5 right-2.5 size-2 rounded-full bg-white ring-2 ring-ember-700'} />
                    </Button>
                </div>
            </div>

            <div className={'mt-8 grid gap-8 lg:mt-0 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-center'}>
                <div className={'flex flex-col items-center gap-3 text-center lg:items-start lg:text-left'}>
                    <button
                        type={'button'}
                        onClick={() => props.onHiddenChange(!props.hidden)}
                        aria-pressed={props.hidden}
                        className={
                            '-mx-2 flex items-center gap-1.5 rounded-full px-2 py-1 text-[15px] font-medium text-white/90 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white/70'
                        }
                    >
                        Total balance
                        {props.hidden ? <EyeOff className={'size-4'} /> : <Eye className={'size-4'} />}
                    </button>
                    <Money
                        amountMinor={props.balanceMinor}
                        rolling
                        hidden={props.hidden}
                        className={'text-display'}
                        fractionClassName={'opacity-70'}
                        currencyClassName={'opacity-85'}
                    />
                    <motion.span
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRINGS.smooth, delay: 0.15 }}
                        className={'glass inline-flex items-center gap-1 rounded-full px-3 py-1 text-[13px]'}
                    >
                        <ArrowUpRight className={'size-3.5'} />
                        <span className={'font-semibold'}>{formatPercent(props.changePercent)}</span>
                        <span className={'text-white/85'}>this month</span>
                    </motion.span>

                    <div className={'mt-5 grid w-full grid-cols-3 gap-2 sm:gap-3 lg:flex lg:w-auto'}>
                        {ACTIONS.map((item, index) => (
                            <motion.div
                                key={item.action}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ ...SPRINGS.bouncy, delay: 0.1 + index * 0.05 }}
                            >
                                <Button
                                    variant={'glass'}
                                    size={'default'}
                                    className={'h-auto w-full flex-col gap-1 rounded-[22px] py-3 text-[14px] sm:h-12 sm:flex-row sm:gap-2 sm:rounded-full lg:px-6'}
                                    onClick={() => props.onAction(item.action)}
                                >
                                    <item.icon className={'size-[18px]'} />
                                    {item.label}
                                </Button>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <motion.aside
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ ...SPRINGS.smooth, delay: 0.2 }}
                    className={'glass hidden flex-col gap-5 rounded-[26px] p-5 lg:flex'}
                >
                    <div className={'flex items-baseline justify-between'}>
                        <span className={'text-[15px] font-semibold'}>November</span>
                        <span className={'text-[12px] text-white/75'}>6 days left</span>
                    </div>
                    <SummaryRow
                        label={'Income'}
                        amountMinor={props.month.incomeMinor}
                        ratio={1}
                        signed
                        hidden={props.hidden}
                        delay={0.3}
                    />
                    <SummaryRow
                        label={'Expenses'}
                        amountMinor={-props.month.expensesMinor}
                        ratio={props.month.expensesMinor / props.month.incomeMinor}
                        hidden={props.hidden}
                        delay={0.36}
                    />
                    <div className={'flex items-baseline justify-between border-t border-white/15 pt-4'}>
                        <span className={'text-[13px] text-white/80'}>Saved</span>
                        <Money
                            amountMinor={net}
                            signed
                            hidden={props.hidden}
                            showFraction={false}
                            className={'text-[22px] font-semibold tracking-[-0.03em]'}
                        />
                    </div>
                </motion.aside>
            </div>
            {props.children}
        </section>
    );
};
