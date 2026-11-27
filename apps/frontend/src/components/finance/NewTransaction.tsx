import { toast } from '@yusufceng1z/ding-react';
import { ArrowDownUp, Delete, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useState } from 'react';
import { CATEGORIES, type CategoryId } from '@components/finance/mock';
import { ALL_ACCOUNTS } from '@components/finance/mockAccounts';
import { Button } from '@components/ui/button';
import { GrowDialog } from '@components/ui/dialog';
import { MorphText } from '@components/ui/morph-text';
import { Money } from '@components/ui/money';
import { SegmentedControl, type SegmentedOption } from '@components/ui/segmented-control';
import { Sheet } from '@components/ui/sheet';
import { SPRINGS, TWEENS } from '@config/motion';
import { formatMoney } from '@lib/money';
import { useMediaQuery } from '@lib/useMediaQuery';
import { cn } from '@lib/utils';

export type TransactionKind = 'expense' | 'income' | 'transfer';

type Kind = TransactionKind;

const KINDS: readonly SegmentedOption<Kind>[] = [
    { value: 'expense', label: 'Expense' },
    { value: 'income', label: 'Income' },
    { value: 'transfer', label: 'Transfer' },
];

const PICKABLE: readonly CategoryId[] = ['groceries', 'dining', 'transport', 'shopping', 'housing', 'health', 'subscriptions', 'fuel', 'travel'];

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'back'] as const;

/** At most 9 999 999,99: typed digits shift in from the right, like a card terminal. */
const MAX_MINOR = 999_999_999;

type ChipOption<Id extends string> = { id: Id; label: string; icon: LucideIcon };

type ChipRowProps<Id extends string> = { label: string; options: readonly ChipOption<Id>[]; value: Id; onChange: (id: Id) => void };

/** A labelled, horizontally scrolling row of choices; the picked one sits on a pill that slides between them. */
const ChipRow = <Id extends string>(props: ChipRowProps<Id>) => {
    const pillId = useId();
    return (
        <div
            role={'radiogroup'}
            aria-label={props.label}
            className={'flex flex-col gap-2'}
        >
            <span className={'text-[12px] font-medium text-muted-foreground'}>{props.label}</span>
            <div className={'scroll-fade-x -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none]'}>
                {props.options.map((option) => {
                    const active = option.id === props.value;
                    return (
                        <button
                            key={option.id}
                            type={'button'}
                            role={'radio'}
                            aria-checked={active}
                            onClick={(event) => {
                                props.onChange(option.id);
                                // A pick half hidden at the edge of the row slides fully into view.
                                event.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
                            }}
                            className={cn(
                                'relative flex h-10 shrink-0 items-center gap-2 rounded-full border border-border px-4 text-[14px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                active ? 'border-transparent text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {active && (
                                <motion.span
                                    layoutId={pillId}
                                    transition={SPRINGS.snappy}
                                    className={'absolute inset-0 rounded-full bg-primary'}
                                />
                            )}
                            <option.icon className={'relative size-4'} />
                            <span className={'relative'}>{option.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

const CATEGORY_OPTIONS: readonly ChipOption<CategoryId>[] = PICKABLE.map((id) => ({ id, label: CATEGORIES[id].label, icon: CATEGORIES[id].icon }));

/** Accounts money is spent from or received into: not property, not the mortgage (that is only ever paid into). */
const MONEY_ACCOUNTS: readonly ChipOption<string>[] = ALL_ACCOUNTS.filter((account) => account.kind !== 'property' && account.kind !== 'mortgage').map((account) => ({
    id: account.id,
    label: account.name,
    icon: account.icon,
}));

/** A transfer may also go to a debt: paying into the mortgage is an overpayment, into the card pays it off. */
const TRANSFER_TARGETS: readonly ChipOption<string>[] = ALL_ACCOUNTS.filter((account) => account.kind !== 'property').map((account) => ({ id: account.id, label: account.name, icon: account.icon }));

const accountName = (id: string): string => ALL_ACCOUNTS.find((account) => account.id === id)?.name ?? id;

type FormProps = { onDone: () => void; initialKind: Kind };

/**
 * The form inside the sheet or dialog: kind, the amount typed on a keypad (or the keyboard) with rolling digits,
 * then the account and category, or for a transfer the two accounts (swappable). Mock only: Save shows a toast.
 */
const TransactionForm = (props: FormProps) => {
    const [kind, setKind] = useState<Kind>(props.initialKind);
    const [amountMinor, setAmountMinor] = useState(0);
    const [category, setCategory] = useState<CategoryId>('groceries');
    const [account, setAccount] = useState('main');
    const [from, setFrom] = useState('main');
    const [to, setTo] = useState('household');

    const press = (key: (typeof KEYS)[number]) =>
        setAmountMinor((current) => {
            if (key === 'back') return Math.floor(current / 10);
            const next = current * (key === '00' ? 100 : 10) + (key === '00' ? 0 : Number(key));
            return next > MAX_MINOR ? current : next;
        });

    // Desktop: the digits and Backspace type the amount too.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.target instanceof HTMLInputElement) return;
            if (/^\d$/.test(event.key)) press(event.key as (typeof KEYS)[number]);
            else if (event.key === 'Backspace') press('back');
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const sameAccount = kind === 'transfer' && from === to;
    const route = kind === 'transfer' ? `${accountName(from)} → ${accountName(to)}` : `${accountName(account)} · ${CATEGORIES[category].label}`;

    const save = () => {
        toast.success(`${kind === 'income' ? 'Income' : kind === 'transfer' ? 'Transfer' : 'Expense'} saved`, { description: `${formatMoney(amountMinor)} · ${route}` });
        props.onDone();
    };

    return (
        <div className={'flex flex-col gap-5 pb-2'}>
            <SegmentedControl
                aria-label={'Kind'}
                options={KINDS}
                value={kind}
                onValueChange={setKind}
                stretch
                className={'bg-muted shadow-none'}
            />
            <div className={'flex flex-col items-center gap-1 py-1'}>
                <motion.div
                    key={kind}
                    initial={{ scale: 0.96 }}
                    animate={{ scale: 1 }}
                    transition={SPRINGS.bouncy}
                >
                    <Money
                        amountMinor={kind === 'expense' ? -amountMinor : amountMinor}
                        signed={kind === 'income'}
                        rolling
                        className={cn('text-[52px] font-semibold tracking-[-0.045em]', amountMinor === 0 && 'text-muted-foreground', kind === 'income' && amountMinor > 0 && 'text-income')}
                    />
                </motion.div>
                <MorphText className={'text-[13px] text-muted-foreground'}>{route}</MorphText>
            </div>
            <AnimatePresence
                mode={'popLayout'}
                initial={false}
            >
                {kind === 'transfer' ? (
                    <motion.div
                        key={'transfer'}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8, transition: TWEENS.exit }}
                        transition={SPRINGS.smooth}
                        className={'flex flex-col gap-3'}
                    >
                        <ChipRow
                            label={'From'}
                            options={MONEY_ACCOUNTS}
                            value={from}
                            onChange={setFrom}
                        />
                        <div className={'flex items-center gap-3'}>
                            <span className={'h-px flex-1 bg-border'} />
                            <motion.button
                                type={'button'}
                                aria-label={'Swap accounts'}
                                disabled={!MONEY_ACCOUNTS.some((option) => option.id === to)}
                                whileTap={{ rotate: 180, scale: 0.9 }}
                                transition={SPRINGS.bouncy}
                                onClick={() => {
                                    setFrom(to);
                                    setTo(from);
                                }}
                                className={
                                    'flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40'
                                }
                            >
                                <ArrowDownUp className={'size-4'} />
                            </motion.button>
                            <span className={'h-px flex-1 bg-border'} />
                        </div>
                        <ChipRow
                            label={'To'}
                            options={TRANSFER_TARGETS}
                            value={to}
                            onChange={setTo}
                        />
                        {sameAccount && <span className={'text-[12px] font-medium text-destructive'}>Pick two different accounts.</span>}
                    </motion.div>
                ) : (
                    <motion.div
                        key={'single'}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8, transition: TWEENS.exit }}
                        transition={SPRINGS.smooth}
                        className={'flex flex-col gap-3'}
                    >
                        <ChipRow
                            label={kind === 'income' ? 'Into' : 'Paid from'}
                            options={MONEY_ACCOUNTS}
                            value={account}
                            onChange={setAccount}
                        />
                        <ChipRow
                            label={'Category'}
                            options={CATEGORY_OPTIONS}
                            value={category}
                            onChange={setCategory}
                        />
                    </motion.div>
                )}
            </AnimatePresence>
            <div className={'grid grid-cols-3 gap-2'}>
                {KEYS.map((key) => (
                    <motion.button
                        key={key}
                        type={'button'}
                        onClick={() => press(key)}
                        whileTap={{ scale: 0.9 }}
                        transition={SPRINGS.bouncy}
                        aria-label={key === 'back' ? 'Delete digit' : key}
                        className={
                            'flex h-14 items-center justify-center rounded-[20px] bg-muted text-[22px] font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring'
                        }
                    >
                        {key === 'back' ? <Delete className={'size-6'} /> : key}
                    </motion.button>
                ))}
            </div>
            <Button
                variant={'ember'}
                size={'lg'}
                disabled={amountMinor === 0 || sameAccount}
                onClick={save}
            >
                Save {kind}
            </Button>
        </div>
    );
};

type NewTransactionProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Desktop: where the dialog grows from. */
    origin?: DOMRect | null;
    /** The kind it opens on (Transfer from the hero's Transfer button). */
    kind?: Kind;
};

/** New transaction: a bottom sheet on a phone, a dialog growing out of its button on a wider screen. */
export const NewTransaction = (props: NewTransactionProps) => {
    const wide = useMediaQuery('(width >= 48rem)');
    const done = () => props.onOpenChange(false);
    return wide ? (
        <GrowDialog
            open={props.open}
            onOpenChange={props.onOpenChange}
            title={'New transaction'}
            origin={props.origin ?? null}
            className={'max-w-md'}
        >
            <TransactionForm
                onDone={done}
                initialKind={props.kind ?? 'expense'}
            />
        </GrowDialog>
    ) : (
        <Sheet
            open={props.open}
            onOpenChange={props.onOpenChange}
            title={'New transaction'}
        >
            <TransactionForm
                onDone={done}
                initialKind={props.kind ?? 'expense'}
            />
        </Sheet>
    );
};
