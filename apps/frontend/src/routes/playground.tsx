import { createFileRoute, notFound } from '@tanstack/react-router';
import { ArrowDownLeft, ArrowUpRight, Landmark, PiggyBank } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { EmptyState } from '@components/EmptyState';
import { BalanceHero } from '@components/finance/BalanceHero';
import { BudgetList } from '@components/finance/BudgetList';
import { CardStack } from '@components/finance/CardStack';
import { CategoryBubbles } from '@components/finance/CategoryBubbles';
import { ACCOUNTS } from '@components/finance/mock';
import { AccountGroups } from '@components/finance/AccountGroups';
import { MortgageCard } from '@components/finance/MortgageCard';
import { NetWorthCard } from '@components/finance/NetWorthCard';
import { NewTransaction, type TransactionKind } from '@components/finance/NewTransaction';
import { SalarySplit } from '@components/finance/SalarySplit';
import { UpcomingPayments } from '@components/finance/UpcomingPayments';
import { PromoCard } from '@components/finance/PromoCard';
import { SpendingChart } from '@components/finance/SpendingChart';
import { StatTile } from '@components/finance/StatTile';
import { TransactionList } from '@components/finance/TransactionList';
import { Button } from '@components/ui/button';
import { Money } from '@components/ui/money';
import { SegmentedControl, type SegmentedOption } from '@components/ui/segmented-control';
import { SPRINGS, TWEENS } from '@config/motion';

type View = 'overview' | 'accounts' | 'components';

const VIEWS: readonly SegmentedOption<View>[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'accounts', label: 'Accounts' },
    { value: 'components', label: 'Components' },
];

type AccountsViewProps = { hidden: boolean };

/** Accounts, savings and the mortgage: net worth, where the salary goes, every account, what is due and the loan. */
const AccountsView = (props: AccountsViewProps) => {
    const [selected, setSelected] = useState('main');
    return (
        <div className={'grid grid-cols-1 items-start gap-4 md:gap-5 lg:grid-cols-2'}>
            <div className={'flex min-w-0 flex-col gap-4 md:gap-5'}>
                <NetWorthCard hidden={props.hidden} />
                <SalarySplit />
                <AccountGroups
                    selectedId={selected}
                    onSelect={setSelected}
                    hidden={props.hidden}
                />
            </div>
            <div className={'flex min-w-0 flex-col gap-4 md:gap-5'}>
                <UpcomingPayments />
                <MortgageCard />
            </div>
        </div>
    );
};

const BALANCE_STEPS = [12_680_042, 12_551_592, 19_401_592, 19_384_692];

/**
 * Development only: every building block of the app as a mock dashboard, with no data behind it. One column on a
 * phone, two on a tablet, a main column and a side panel on a desktop (the areas are in app.css).
 */
const Playground = () => {
    const [hidden, setHidden] = useState(false);
    const [step, setStep] = useState(0);
    const [newOpen, setNewOpen] = useState(false);
    const [newKind, setNewKind] = useState<TransactionKind>('expense');
    const [view, setView] = useState<View>('overview');
    const openNew = (kind: TransactionKind) => {
        setNewKind(kind);
        setNewOpen(true);
    };
    return (
        <div className={'mx-auto flex w-full max-w-[1500px] flex-col gap-5 px-4 pt-[max(env(safe-area-inset-top),16px)] pb-10 md:px-8 lg:pt-2'}>
            <SegmentedControl
                aria-label={'Playground view'}
                options={VIEWS}
                value={view}
                onValueChange={setView}
                className={'self-start'}
            />
            <AnimatePresence
                mode={'wait'}
                initial={false}
            >
                <motion.div
                    key={view}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8, transition: TWEENS.exit }}
                    transition={SPRINGS.smooth}
                >
                    {view === 'overview' && (
                        <div className={'dashboard-grid grid gap-4 md:gap-5'}>
                            <BalanceHero
                                balanceMinor={BALANCE_STEPS[step] ?? 0}
                                changePercent={2.46}
                                month={{ incomeMinor: 6_850_000, expensesMinor: 3_480_000 }}
                                hidden={hidden}
                                onHiddenChange={setHidden}
                                onAction={(action) => (action === 'income' ? setStep((current) => (current + 1) % BALANCE_STEPS.length) : openNew(action))}
                                className={'rounded-[32px] px-5 pt-5 pb-7 [grid-area:hero] lg:rounded-[36px] lg:p-9'}
                            />
                            <section className={'flex flex-col gap-3 pt-2 [grid-area:cards] md:pt-0 wide:justify-center'}>
                                <div className={'flex items-baseline justify-between px-1'}>
                                    <h2 className={'text-[17px] font-semibold tracking-[-0.01em]'}>My cards</h2>
                                    <span className={'text-[13px] text-muted-foreground'}>Swipe to switch</span>
                                </div>
                                <CardStack
                                    accounts={ACCOUNTS}
                                    hidden={hidden}
                                    className={'mx-auto w-full max-w-md'}
                                />
                            </section>
                            <div className={'grid grid-cols-2 gap-4 [grid-area:stats] md:grid-cols-4 md:gap-5'}>
                                <StatTile
                                    index={0}
                                    label={'Income'}
                                    icon={ArrowDownLeft}
                                    tone={'income'}
                                    value={
                                        <Money
                                            amountMinor={6_850_000}
                                            rolling
                                            showFraction={false}
                                        />
                                    }
                                    changePercent={24}
                                    trend={[3, 4, 3.5, 5, 4.6, 6, 6.8]}
                                />
                                <StatTile
                                    index={1}
                                    label={'Expenses'}
                                    icon={ArrowUpRight}
                                    tone={'ember'}
                                    value={
                                        <Money
                                            amountMinor={3_480_000}
                                            rolling
                                            showFraction={false}
                                        />
                                    }
                                    changePercent={-4.2}
                                    trend={[5, 4.2, 4.8, 3.9, 4.4, 3.6, 3.4]}
                                />
                                <StatTile
                                    index={2}
                                    label={'Savings rate'}
                                    icon={PiggyBank}
                                    tone={'neutral'}
                                    value={'49,2 %'}
                                    changePercent={6.1}
                                    trend={[31, 35, 33, 40, 42, 45, 49]}
                                />
                                <StatTile
                                    index={3}
                                    label={'Net worth'}
                                    icon={Landmark}
                                    tone={'neutral'}
                                    value={
                                        <Money
                                            amountMinor={60_547_542}
                                            rolling
                                            showFraction={false}
                                        />
                                    }
                                    changePercent={3.8}
                                    trend={[52, 53, 55, 54, 57, 59, 60.5]}
                                />
                            </div>
                            {/* Until 90rem these two wrappers vanish (`contents`) and their children sit in the grid by area. */}
                            <div className={'contents wide:flex wide:flex-col wide:gap-5 wide:[grid-area:left]'}>
                                <SpendingChart className={'[grid-area:chart]'} />
                                <TransactionList className={'[grid-area:tx]'} />
                            </div>
                            <div className={'contents wide:flex wide:flex-col wide:gap-5 wide:[grid-area:right]'}>
                                <CategoryBubbles className={'[grid-area:cats]'} />
                                <BudgetList className={'[grid-area:budgets]'} />
                                <PromoCard className={'[grid-area:promo]'} />
                            </div>
                        </div>
                    )}
                    {view === 'accounts' && <AccountsView hidden={hidden} />}
                    {view === 'components' && (
                        <section className={'flex flex-col gap-5'}>
                            <div className={'flex flex-wrap items-center gap-3 rounded-[28px] bg-card p-5 shadow-soft'}>
                                <Button variant={'primary'}>Primary</Button>
                                <Button variant={'ember'}>Ember</Button>
                                <Button variant={'secondary'}>Secondary</Button>
                                <Button variant={'outline'}>Outline</Button>
                                <Button variant={'ghost'}>Ghost</Button>
                                <Button
                                    variant={'outline'}
                                    size={'sm'}
                                    onClick={() => setNewOpen(true)}
                                >
                                    Open new transaction
                                </Button>
                            </div>
                            <div className={'flex flex-wrap items-end gap-8 rounded-[28px] bg-card p-5 shadow-soft'}>
                                <Money
                                    amountMinor={BALANCE_STEPS[step] ?? 0}
                                    rolling
                                    className={'text-[44px] font-semibold tracking-[-0.045em]'}
                                />
                                <Money
                                    amountMinor={-128_450}
                                    className={'text-[20px] font-semibold'}
                                />
                                <Money
                                    amountMinor={6_850_000}
                                    signed
                                    className={'text-[20px] font-semibold text-income'}
                                />
                                <Button
                                    variant={'secondary'}
                                    size={'xs'}
                                    onClick={() => setStep((current) => (current + 1) % BALANCE_STEPS.length)}
                                >
                                    Roll the balance
                                </Button>
                            </div>
                            <EmptyState
                                icon={PiggyBank}
                                title={'No budgets yet'}
                                description={'Set a monthly limit for a category and watch it fill up.'}
                                action={<Button variant={'primary'}>Create a budget</Button>}
                            />
                        </section>
                    )}
                </motion.div>
            </AnimatePresence>

            <NewTransaction
                open={newOpen}
                onOpenChange={setNewOpen}
                kind={newKind}
            />
        </div>
    );
};

export const Route = createFileRoute('/playground')({
    beforeLoad: () => {
        if (!import.meta.env.DEV) throw notFound();
    },
    component: Playground,
});
