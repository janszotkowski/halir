import { toast } from '@yusufceng1z/ding-react';
import { Check, Repeat } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { RECURRING, type Recurring } from '@components/finance/mockAccounts';
import { Button } from '@components/ui/button';
import { Money } from '@components/ui/money';
import { SPRINGS, TWEENS } from '@config/motion';
import { formatMoney } from '@lib/money';
import { cn } from '@lib/utils';

/** Short enough for a phone: where a transfer goes, or how a bill gets paid. All of them leave the main account. */
const subtitle = (payment: Recurring): string => {
    if (payment.to !== undefined) return `→ ${payment.to}`;
    return payment.auto ? 'Direct debit' : 'Pay by hand';
};

type PaymentRowProps = { payment: Recurring; onConfirm: () => void; index: number };

const PaymentRow = (props: PaymentRowProps) => {
    const payment = props.payment;
    const soon = payment.inDays <= 3;
    return (
        <motion.li
            layout
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0, transition: { ...SPRINGS.smooth, delay: props.index * 0.04 } }}
            exit={{ opacity: 0, height: 0, transition: TWEENS.fold }}
            className={'relative flex gap-3.5 pl-1'}
        >
            {/* The date, in its own column so the list reads as a timeline. */}
            <div className={'flex w-14 shrink-0 flex-col items-start pt-3 pl-2'}>
                <span className={cn('text-[12px] leading-tight font-semibold', soon ? 'text-ember-600 dark:text-ember-400' : 'text-foreground')}>{payment.when}</span>
                <span className={'text-[11px] text-muted-foreground'}>{payment.inDays === 1 ? '1 day' : `${payment.inDays} days`}</span>
            </div>
            <div className={'flex min-w-0 flex-1 items-start gap-3 rounded-[20px] px-2 py-2.5 transition-colors hover:bg-accent/70'}>
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', payment.chip)}>
                    <payment.icon className={'size-[17px]'} />
                </span>
                <div className={'flex min-w-0 flex-1 flex-col items-start gap-0.5'}>
                    <span className={'max-w-full truncate text-[15px] font-medium'}>{payment.title}</span>
                    <span className={'flex max-w-full items-center gap-1 text-[12px] text-muted-foreground'}>
                        {payment.auto && <Repeat className={'size-3 shrink-0'} />}
                        <span className={'truncate'}>{subtitle(payment)}</span>
                    </span>
                    {!payment.auto && (
                        <Button
                            variant={'outline'}
                            size={'xs'}
                            className={'mt-1 h-7 px-2.5 text-[12px]'}
                            onClick={props.onConfirm}
                        >
                            <Check />
                            Mark paid
                        </Button>
                    )}
                </div>
                <Money
                    amountMinor={-payment.amountMinor}
                    showFraction={false}
                    className={'shrink-0 self-start pt-0.5 text-[15px] font-semibold'}
                />
            </div>
        </motion.li>
    );
};

type UpcomingPaymentsProps = { className?: string };

/**
 * The next 30 days of recurring money: bills, standing orders into the pots and savings, the mortgage. Automatic
 * ones (direct debit, standing order) post themselves; the rest wait for a "Mark paid", which posts the transaction.
 */
export const UpcomingPayments = (props: UpcomingPaymentsProps) => {
    const [items, setItems] = useState<readonly Recurring[]>(RECURRING);
    const total = items.reduce((sum, item) => sum + item.amountMinor, 0);
    const confirm = (payment: Recurring) => {
        setItems((current) => current.filter((item) => item.id !== payment.id));
        toast.success(`${payment.title} paid`, { description: `${formatMoney(payment.amountMinor)} from ${payment.from}` });
    };
    return (
        <section className={cn('flex flex-col gap-4 rounded-[28px] bg-card p-3 shadow-soft sm:p-4', props.className)}>
            <div className={'flex items-start justify-between gap-3 px-2 pt-1'}>
                <div className={'flex flex-col'}>
                    <h2 className={'text-[17px] font-semibold tracking-[-0.01em]'}>Upcoming</h2>
                    <span className={'text-[13px] text-muted-foreground'}>Next 30 days</span>
                </div>
                <div className={'flex flex-col items-end'}>
                    <span className={'text-[12px] text-muted-foreground'}>Leaving</span>
                    <Money
                        amountMinor={total}
                        rolling
                        showFraction={false}
                        className={'text-[17px] font-semibold'}
                    />
                </div>
            </div>
            <ul className={'flex flex-col gap-1'}>
                <AnimatePresence initial={false}>
                    {items.map((payment, index) => (
                        <PaymentRow
                            key={payment.id}
                            index={index}
                            payment={payment}
                            onConfirm={() => confirm(payment)}
                        />
                    ))}
                </AnimatePresence>
            </ul>
        </section>
    );
};
