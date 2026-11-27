import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ACCOUNT_GROUPS, MORTGAGE, type AccountGroup, type LedgerAccount } from '@components/finance/mockAccounts';
import { Money } from '@components/ui/money';
import { SPRINGS, TWEENS } from '@config/motion';
import { cn } from '@lib/utils';

type ProgressProps = { ratio: number; tone: 'green' | 'rose'; label: string };

/** A thin bar under an account: how far a savings goal is, or how much of a loan is repaid. */
const Progress = (props: ProgressProps) => (
    <div className={'flex items-center gap-2'}>
        <div className={'h-1.5 flex-1 overflow-hidden rounded-full bg-muted'}>
            <motion.div
                className={cn('h-full origin-left rounded-full', props.tone === 'green' ? 'bg-income' : 'bg-rose-500')}
                style={{ width: `${Math.min(1, props.ratio) * 100}%` }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={SPRINGS.bouncy}
            />
        </div>
        <span className={'shrink-0 text-[11px] font-medium text-muted-foreground'}>{props.label}</span>
    </div>
);

type AccountRowProps = { account: LedgerAccount; selected: boolean; onSelect: () => void; hidden: boolean };

const AccountRow = (props: AccountRowProps) => {
    const account = props.account;
    const repaid = account.kind === 'mortgage' ? 1 - -account.balanceMinor / MORTGAGE.principalMinor : undefined;
    return (
        <button
            type={'button'}
            aria-pressed={props.selected}
            onClick={props.onSelect}
            className={'relative flex w-full items-center gap-3.5 rounded-[20px] px-3 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring'}
        >
            {props.selected && (
                <motion.span
                    layoutId={'account-selected'}
                    transition={SPRINGS.snappy}
                    className={'absolute inset-0 rounded-[20px] bg-accent'}
                />
            )}
            <span className={cn('relative flex size-11 shrink-0 items-center justify-center rounded-full', account.chip)}>
                <account.icon className={'size-[18px]'} />
            </span>
            <span className={'relative flex min-w-0 flex-1 flex-col gap-1'}>
                <span className={'flex items-baseline justify-between gap-3'}>
                    <span className={'truncate text-[15px] font-medium'}>{account.name}</span>
                    <Money
                        amountMinor={account.balanceMinor}
                        hidden={props.hidden}
                        className={cn('shrink-0 text-[15px] font-semibold', account.balanceMinor < 0 && 'text-rose-600 dark:text-rose-400')}
                    />
                </span>
                <span className={'truncate text-[13px] text-muted-foreground'}>{account.detail}</span>
                {account.goalMinor !== undefined && (
                    <Progress
                        ratio={account.balanceMinor / account.goalMinor}
                        tone={'green'}
                        label={`${Math.round((account.balanceMinor / account.goalMinor) * 100)} % of goal`}
                    />
                )}
                {repaid !== undefined && (
                    <Progress
                        ratio={repaid}
                        tone={'rose'}
                        label={`${Math.round(repaid * 100)} % repaid`}
                    />
                )}
            </span>
        </button>
    );
};

type GroupProps = { group: AccountGroup; selectedId: string; onSelect: (id: string) => void; hidden: boolean; index: number };

/** A group of accounts with its total; the header folds it, and its rows unfold on a spring. */
const Group = (props: GroupProps) => {
    const [open, setOpen] = useState(true);
    const total = props.group.accounts.reduce((sum, account) => sum + account.balanceMinor, 0);
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.smooth, delay: props.index * 0.05 }}
            className={'flex flex-col'}
        >
            <button
                type={'button'}
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className={'flex items-center gap-2 rounded-full px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring'}
            >
                <span className={'flex min-w-0 flex-1 flex-col'}>
                    <span className={'text-[13px] font-semibold tracking-wide text-muted-foreground uppercase'}>{props.group.label}</span>
                    <span className={'truncate text-[12px] text-muted-foreground/80'}>{props.group.hint}</span>
                </span>
                <Money
                    amountMinor={total}
                    hidden={props.hidden}
                    showFraction={false}
                    className={'text-[14px] font-semibold'}
                />
                <motion.span
                    animate={{ rotate: open ? 0 : -90 }}
                    transition={SPRINGS.bouncy}
                    className={'text-muted-foreground'}
                >
                    <ChevronDown className={'size-4'} />
                </motion.span>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0, transition: TWEENS.fold }}
                        transition={SPRINGS.smooth}
                        className={'overflow-hidden'}
                    >
                        <div className={'flex flex-col gap-0.5 pb-2'}>
                            {props.group.accounts.map((account) => (
                                <AccountRow
                                    key={account.id}
                                    account={account}
                                    selected={account.id === props.selectedId}
                                    onSelect={() => props.onSelect(account.id)}
                                    hidden={props.hidden}
                                />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

type AccountGroupsProps = { selectedId: string; onSelect: (id: string) => void; hidden?: boolean; className?: string };

/**
 * Every account, grouped the way money is meant to be used: everyday, spending pots (one per purpose), savings,
 * property and debts. Savings show how far their goal is, debts how much is repaid.
 */
export const AccountGroups = (props: AccountGroupsProps) => (
    <section className={cn('flex flex-col gap-1 rounded-[28px] bg-card p-2 shadow-soft sm:p-3', props.className)}>
        <h2 className={'px-3 pt-2 pb-1 text-[17px] font-semibold tracking-[-0.01em]'}>Accounts</h2>
        {ACCOUNT_GROUPS.map((group, index) => (
            <Group
                key={group.id}
                group={group}
                index={index}
                selectedId={props.selectedId}
                onSelect={props.onSelect}
                hidden={props.hidden ?? false}
            />
        ))}
    </section>
);
