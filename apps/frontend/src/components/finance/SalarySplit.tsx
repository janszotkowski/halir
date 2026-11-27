import { motion } from 'motion/react';
import { useState } from 'react';
import { SALARY_MINOR, SALARY_SPLIT } from '@components/finance/mockAccounts';
import { Money } from '@components/ui/money';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

type SalarySplitProps = { className?: string };

/**
 * Where the salary goes the day it arrives: mortgage, pots, savings and bills leave by standing order, and what is
 * left is free to spend. Pointing at a segment (or its legend line) lifts it and dims the rest.
 */
export const SalarySplit = (props: SalarySplitProps) => {
    const [active, setActive] = useState<string | null>(null);
    const free = SALARY_SPLIT.at(-1);
    return (
        <section className={cn('flex flex-col gap-5 rounded-[28px] bg-card p-5 shadow-soft sm:p-6', props.className)}>
            <div className={'flex items-start justify-between gap-4'}>
                <div className={'flex flex-col gap-1'}>
                    <h2 className={'text-[17px] font-semibold tracking-[-0.01em]'}>Where the salary goes</h2>
                    <span className={'text-[13px] text-muted-foreground'}>
                        Out of{' '}
                        <Money
                            amountMinor={SALARY_MINOR}
                            showFraction={false}
                            className={'font-medium text-foreground'}
                        />{' '}
                        on 27 Nov
                    </span>
                </div>
                {free !== undefined && (
                    <div className={'flex flex-col items-end'}>
                        <span className={'text-[12px] text-muted-foreground'}>Free to spend</span>
                        <Money
                            amountMinor={free.amountMinor}
                            showFraction={false}
                            className={'text-[22px] font-semibold tracking-[-0.03em]'}
                        />
                    </div>
                )}
            </div>
            <div
                className={'flex h-4 gap-1'}
                onPointerLeave={() => setActive(null)}
            >
                {SALARY_SPLIT.map((part, index) => (
                    <motion.span
                        key={part.label}
                        onPointerEnter={() => setActive(part.label)}
                        className={cn('h-full origin-left rounded-full', part.color)}
                        style={{ width: `${(part.amountMinor / SALARY_MINOR) * 100}%` }}
                        initial={{ scaleX: 0, opacity: 0 }}
                        animate={{ scaleX: 1, scaleY: active === part.label ? 1.5 : 1, opacity: active === null || active === part.label ? 1 : 0.35 }}
                        transition={{ ...SPRINGS.bouncy, delay: active === null ? index * 0.06 : 0 }}
                    />
                ))}
            </div>
            <ul className={'grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3'}>
                {SALARY_SPLIT.map((part) => (
                    <li
                        key={part.label}
                        onPointerEnter={() => setActive(part.label)}
                        onPointerLeave={() => setActive(null)}
                        className={cn('flex flex-col gap-0.5 transition-opacity', active !== null && active !== part.label && 'opacity-40')}
                    >
                        <span className={'flex items-center gap-2 text-[12px] text-muted-foreground'}>
                            <span className={cn('size-2 rounded-full', part.color)} />
                            {part.label}
                        </span>
                        <Money
                            amountMinor={part.amountMinor}
                            showFraction={false}
                            className={'text-[15px] font-semibold'}
                        />
                    </li>
                ))}
            </ul>
        </section>
    );
};
