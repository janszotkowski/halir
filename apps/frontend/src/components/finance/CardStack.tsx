import { motion } from 'motion/react';
import { useState } from 'react';
import { type MockAccount } from '@components/finance/mock';
import { PaymentCard } from '@components/finance/PaymentCard';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

/** How far each card behind peeks out above the one in front, in px, and how much smaller it is. */
const PEEK = 14;
const SHRINK = 0.06;

type CardStackProps = { accounts: readonly MockAccount[]; hidden?: boolean; className?: string };

/**
 * The accounts as a deck of cards. The front one can be flung sideways (or clicked) to send it to the back; the deck
 * re-stacks on springs. Dots below show which card is in front.
 */
export const CardStack = (props: CardStackProps) => {
    const [order, setOrder] = useState(() => props.accounts.map((account) => account.id));
    const cycle = (direction: 1 | -1) => setOrder((current) => (direction === 1 ? [...current.slice(1), ...current.slice(0, 1)] : [...current.slice(-1), ...current.slice(0, -1)]));
    const front = order[0];

    return (
        <div className={cn('flex flex-col items-center gap-4', props.className)}>
            <div
                className={'relative w-full'}
                style={{ paddingTop: (props.accounts.length - 1) * PEEK }}
            >
                {/* Holds the height of one card; the cards are stacked over it. */}
                <div className={'invisible aspect-[1.586] w-full'} />
                {props.accounts.map((account) => {
                    const depth = order.indexOf(account.id);
                    const isFront = depth === 0;
                    return (
                        <motion.div
                            key={account.id}
                            className={cn('absolute inset-x-0 bottom-0', isFront ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none')}
                            style={{ zIndex: props.accounts.length - depth, transformOrigin: '50% 0%' }}
                            initial={false}
                            animate={{ y: -depth * PEEK, scale: 1 - depth * SHRINK, opacity: depth > 2 ? 0 : 1 - depth * 0.15 }}
                            transition={SPRINGS.smooth}
                            drag={isFront ? 'x' : false}
                            dragSnapToOrigin
                            dragElastic={0.6}
                            onDragEnd={(_event, info) => {
                                if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) cycle(info.offset.x < 0 ? 1 : -1);
                            }}
                            whileTap={isFront ? { scale: 0.98 } : {}}
                        >
                            <PaymentCard
                                account={account}
                                hidden={props.hidden ?? false}
                                interactive={isFront}
                            />
                        </motion.div>
                    );
                })}
            </div>
            <div
                className={'flex items-center gap-1.5'}
                role={'tablist'}
                aria-label={'Cards'}
            >
                {props.accounts.map((account) => {
                    const active = account.id === front;
                    return (
                        <button
                            key={account.id}
                            type={'button'}
                            role={'tab'}
                            aria-selected={active}
                            aria-label={account.name}
                            onClick={() => setOrder((current) => [...current.slice(current.indexOf(account.id)), ...current.slice(0, current.indexOf(account.id))])}
                            className={'flex h-4 items-center px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring'}
                        >
                            <motion.span
                                animate={{ width: active ? 20 : 6, opacity: active ? 1 : 0.35 }}
                                transition={SPRINGS.snappy}
                                className={'block h-1.5 rounded-full bg-foreground'}
                            />
                        </button>
                    );
                })}
            </div>
        </div>
    );
};
