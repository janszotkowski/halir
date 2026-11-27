import { TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { ACCOUNT_GROUPS } from '@components/finance/mockAccounts';
import { Money } from '@components/ui/money';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

const GROUP_COLOR: Record<string, string> = {
    everyday: 'bg-white',
    pots: 'bg-ember-400',
    savings: 'bg-emerald-400',
    property: 'bg-violet-400',
};

type NetWorthCardProps = { hidden?: boolean; className?: string };

/**
 * Net worth on a dark card: everything owned minus everything owed. Two bars on one scale, so the debt reads against
 * the assets at a glance: owned by group above, owed below.
 */
export const NetWorthCard = (props: NetWorthCardProps) => {
    const assetGroups = ACCOUNT_GROUPS.filter((group) => group.id !== 'debts').map((group) => ({
        id: group.id,
        label: group.label,
        totalMinor: group.accounts.reduce((sum, account) => sum + account.balanceMinor, 0),
    }));
    const assets = assetGroups.reduce((sum, group) => sum + group.totalMinor, 0);
    const debts = -(ACCOUNT_GROUPS.find((group) => group.id === 'debts')?.accounts.reduce((sum, account) => sum + account.balanceMinor, 0) ?? 0);
    const hidden = props.hidden ?? false;

    return (
        <section className={cn('relative isolate overflow-hidden rounded-[32px] bg-neutral-950 p-6 text-white shadow-lift sm:p-7', props.className)}>
            <span
                aria-hidden={true}
                className={'bg-ember absolute -top-32 -right-24 -z-10 size-72 rounded-full opacity-60 blur-3xl'}
            />
            <div className={'flex flex-col gap-1'}>
                <div className={'flex items-center justify-between gap-3'}>
                    <span className={'text-[14px] text-white/75'}>Net worth</span>
                    <span className={'inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[13px] font-medium'}>
                        <TrendingUp className={'size-3.5 text-emerald-400'} />
                        +3,8 % this month
                    </span>
                </div>
                <Money
                    amountMinor={assets - debts}
                    rolling
                    hidden={hidden}
                    className={'text-[40px] font-semibold tracking-[-0.045em] sm:text-[48px]'}
                    fractionClassName={'opacity-60'}
                    currencyClassName={'opacity-75'}
                />
            </div>

            <div className={'mt-7 flex flex-col gap-3'}>
                <div className={'flex items-baseline justify-between text-[13px]'}>
                    <span className={'text-white/75'}>Owned</span>
                    <Money
                        amountMinor={assets}
                        hidden={hidden}
                        showFraction={false}
                        className={'font-semibold'}
                    />
                </div>
                <div className={'flex h-3 gap-0.5 overflow-hidden rounded-full'}>
                    {assetGroups.map((group, index) => (
                        <motion.span
                            key={group.id}
                            className={cn('h-full origin-left first:rounded-l-full last:rounded-r-full', GROUP_COLOR[group.id])}
                            style={{ width: `${(group.totalMinor / assets) * 100}%` }}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ ...SPRINGS.smooth, delay: 0.1 + index * 0.06 }}
                        />
                    ))}
                </div>
                <div className={'flex items-baseline justify-between text-[13px]'}>
                    <span className={'text-white/75'}>Owed</span>
                    <Money
                        amountMinor={-debts}
                        hidden={hidden}
                        showFraction={false}
                        className={'font-semibold text-rose-300'}
                    />
                </div>
                <div className={'h-3 overflow-hidden rounded-full bg-white/8'}>
                    <motion.span
                        className={'block h-full origin-left rounded-full bg-rose-400'}
                        style={{ width: `${(debts / assets) * 100}%` }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ ...SPRINGS.smooth, delay: 0.35 }}
                    />
                </div>
            </div>

            <ul className={'mt-6 flex flex-wrap gap-x-5 gap-y-2'}>
                {assetGroups.map((group) => (
                    <li
                        key={group.id}
                        className={'flex items-center gap-2 text-[12px] text-white/80'}
                    >
                        <span className={cn('size-2 rounded-full', GROUP_COLOR[group.id])} />
                        {group.label}
                    </li>
                ))}
                <li className={'flex items-center gap-2 text-[12px] text-white/80'}>
                    <span className={'size-2 rounded-full bg-rose-400'} />
                    Debts
                </li>
            </ul>
        </section>
    );
};
