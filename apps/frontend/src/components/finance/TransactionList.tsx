import { toast } from '@yusufceng1z/ding-react';
import { Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react';
import { useState } from 'react';
import { CategoryIcon } from '@components/finance/CategoryIcon';
import { CATEGORIES, TRANSACTIONS, type MockTransaction } from '@components/finance/mock';
import { Money } from '@components/ui/money';
import { SegmentedControl, type SegmentedOption } from '@components/ui/segmented-control';
import { SPRINGS, TWEENS } from '@config/motion';
import { cn } from '@lib/utils';

type Filter = 'all' | 'income' | 'expense';

const FILTERS: readonly SegmentedOption<Filter>[] = [
    { value: 'all', label: 'All' },
    { value: 'income', label: 'In' },
    { value: 'expense', label: 'Out' },
];

/** How far a row slides open to show its delete button, in px. */
const REVEAL = 84;

type RowProps = { transaction: MockTransaction; open: boolean; onOpenChange: (open: boolean) => void; onDelete: () => void; index: number };

/** One transaction. On a phone it swipes left to reveal Delete; on a desktop the button shows on hover. */
const Row = (props: RowProps) => {
    const onDragEnd = (_event: PointerEvent, info: PanInfo) => props.onOpenChange(info.offset.x < -REVEAL / 2 || info.velocity.x < -400);
    const income = props.transaction.amountMinor > 0;
    // The red button behind only shows once the row moves; at rest its edge would bleed through the rounded corners.
    const x = useMotionValue(0);
    const revealOpacity = useTransform(x, [-24, -2], [1, 0]);
    return (
        <motion.li
            layout
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0, transition: { ...SPRINGS.smooth, delay: props.index * 0.035 } }}
            exit={{ opacity: 0, height: 0, marginTop: 0, transition: TWEENS.fold }}
            transition={SPRINGS.smooth}
            className={'group relative overflow-hidden rounded-[22px]'}
        >
            <motion.button
                type={'button'}
                onClick={props.onDelete}
                tabIndex={props.open ? 0 : -1}
                style={{ opacity: revealOpacity }}
                className={'absolute inset-y-0 right-0 flex w-[84px] items-center justify-center bg-destructive text-white outline-none md:hidden'}
                aria-label={`Delete ${props.transaction.title}`}
            >
                <Trash2 className={'size-5'} />
            </motion.button>
            <motion.div
                style={{ x }}
                drag={'x'}
                dragConstraints={{ left: -REVEAL, right: 0 }}
                dragElastic={{ left: 0.15, right: 0 }}
                onDragEnd={onDragEnd}
                animate={{ x: props.open ? -REVEAL : 0 }}
                transition={SPRINGS.snappy}
                className={'relative flex touch-pan-y items-center gap-3.5 bg-card px-3 py-3 transition-colors md:hover:bg-accent'}
            >
                <CategoryIcon category={props.transaction.category} />
                <div className={'flex min-w-0 flex-1 flex-col'}>
                    <span className={'truncate text-[15px] font-medium'}>{props.transaction.title}</span>
                    <span className={'truncate text-[13px] text-muted-foreground'}>
                        {props.transaction.note}
                        <span className={'@2xl:hidden'}> · {props.transaction.when}</span>
                    </span>
                </div>
                {/* Wide (the card, not the window): category and date get columns of their own. */}
                <span className={'hidden w-44 shrink-0 @2xl:block'}>
                    <span className={cn('inline-flex h-7 items-center rounded-full px-3 text-[12px] font-medium', CATEGORIES[props.transaction.category].chip)}>
                        {CATEGORIES[props.transaction.category].label}
                    </span>
                </span>
                <span className={'hidden w-32 shrink-0 text-[13px] text-muted-foreground @2xl:block'}>{props.transaction.when}</span>
                <Money
                    amountMinor={props.transaction.amountMinor}
                    signed
                    className={cn('justify-end text-[15px] font-semibold tracking-[-0.01em] @2xl:w-36', income && 'text-income')}
                />
                <button
                    type={'button'}
                    onClick={props.onDelete}
                    aria-label={`Delete ${props.transaction.title}`}
                    className={
                        'hidden size-9 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-opacity outline-none group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring md:flex'
                    }
                >
                    <Trash2 className={'size-4'} />
                </button>
            </motion.div>
        </motion.li>
    );
};

type TransactionListProps = { className?: string };

/**
 * The latest transactions with an All / In / Out filter. Filtering re-flows the list on springs; deleting folds the
 * row away and a toast offers Undo, which brings it back in place.
 */
export const TransactionList = (props: TransactionListProps) => {
    const [items, setItems] = useState<readonly MockTransaction[]>(TRANSACTIONS);
    const [filter, setFilter] = useState<Filter>('all');
    const [openId, setOpenId] = useState<string | null>(null);
    const visible = items.filter((item) => filter === 'all' || (filter === 'income' ? item.amountMinor > 0 : item.amountMinor < 0));

    const remove = (transaction: MockTransaction) => {
        const before = items;
        setItems((current) => current.filter((item) => item.id !== transaction.id));
        setOpenId(null);
        toast.success('Transaction deleted', { description: transaction.title, duration: 5000, action: { label: 'Undo', onClick: () => setItems(before) } });
    };

    return (
        <section className={cn('@container flex flex-col gap-4 rounded-[28px] bg-card p-3 shadow-soft sm:p-4', props.className)}>
            <div className={'flex items-center justify-between px-2 pt-1'}>
                <h2 className={'text-[17px] font-semibold tracking-[-0.01em]'}>Recent transactions</h2>
                <SegmentedControl
                    aria-label={'Filter transactions'}
                    options={FILTERS}
                    value={filter}
                    onValueChange={setFilter}
                    tone={'compact'}
                />
            </div>
            <div
                aria-hidden={true}
                className={'hidden items-center gap-3.5 border-b border-border px-3 pb-2 text-[12px] font-medium text-muted-foreground @2xl:flex'}
            >
                <span className={'w-11'} />
                <span className={'flex-1'}>Transaction</span>
                <span className={'w-44'}>Category</span>
                <span className={'w-32'}>Date</span>
                <span className={'w-36 text-right'}>Amount</span>
                <span className={'hidden w-9 md:block'} />
            </div>
            <ul className={'flex flex-col gap-1'}>
                <AnimatePresence
                    initial={false}
                    mode={'popLayout'}
                >
                    {visible.map((transaction, index) => (
                        <Row
                            key={transaction.id}
                            index={index}
                            transaction={transaction}
                            open={openId === transaction.id}
                            onOpenChange={(open) => setOpenId(open ? transaction.id : null)}
                            onDelete={() => remove(transaction)}
                        />
                    ))}
                </AnimatePresence>
            </ul>
        </section>
    );
};
