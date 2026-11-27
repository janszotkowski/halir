import { motion } from 'motion/react';
import { CategoryIcon } from '@components/finance/CategoryIcon';
import { BUDGETS, CATEGORIES } from '@components/finance/mock';
import { Money } from '@components/ui/money';
import { SPRINGS } from '@config/motion';
import { formatMoney } from '@lib/money';
import { cn } from '@lib/utils';

type BudgetListProps = { className?: string };

/** Monthly budgets: each bar fills on a spring when it scrolls into view; an overspent one turns red and says by how much. */
export const BudgetList = (props: BudgetListProps) => (
    <section className={cn('flex flex-col gap-5 rounded-[28px] bg-card p-5 shadow-soft sm:p-6', props.className)}>
        <div className={'flex items-baseline justify-between'}>
            <h2 className={'text-[17px] font-semibold tracking-[-0.01em]'}>Budgets</h2>
            <span className={'text-[13px] text-muted-foreground'}>6 days left</span>
        </div>
        <ul className={'flex flex-col gap-5'}>
            {BUDGETS.map((budget, index) => {
                const ratio = budget.spentMinor / budget.limitMinor;
                const over = ratio > 1;
                return (
                    <li
                        key={budget.category}
                        className={'flex items-center gap-3.5'}
                    >
                        <CategoryIcon category={budget.category} />
                        <div className={'flex min-w-0 flex-1 flex-col gap-2'}>
                            <div className={'flex items-baseline justify-between gap-2'}>
                                <span className={'truncate text-[14px] font-medium'}>{CATEGORIES[budget.category].label}</span>
                                <span className={'shrink-0 text-[13px] text-muted-foreground'}>
                                    <Money
                                        amountMinor={budget.spentMinor}
                                        showFraction={false}
                                        className={cn('font-semibold text-foreground', over && 'text-destructive')}
                                    />{' '}
                                    / {formatMoney(budget.limitMinor).replace(/,00/, '')}
                                </span>
                            </div>
                            <div className={'h-2 overflow-hidden rounded-full bg-muted'}>
                                <motion.div
                                    className={cn('h-full origin-left rounded-full', over ? 'bg-destructive' : ratio > 0.85 ? 'bg-ember-500' : 'bg-foreground')}
                                    style={{ width: `${Math.min(1, ratio) * 100}%` }}
                                    initial={{ scaleX: 0 }}
                                    whileInView={{ scaleX: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ ...SPRINGS.bouncy, delay: index * 0.06 }}
                                />
                            </div>
                            {over && <span className={'text-[12px] font-medium text-destructive'}>Over by {formatMoney(budget.spentMinor - budget.limitMinor)}</span>}
                        </div>
                    </li>
                );
            })}
        </ul>
    </section>
);
