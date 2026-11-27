import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

type EmptyStateProps = {
    icon: LucideIcon;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
};

/** What a view shows when it has nothing to list: a glowing coin-like icon, a line of text and an optional action. */
export const EmptyState = (props: EmptyStateProps) => (
    <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRINGS.smooth}
        className={cn('flex flex-col items-center justify-center gap-3 rounded-[28px] bg-card px-6 py-16 text-center shadow-soft', props.className)}
    >
        <motion.span
            initial={{ scale: 0.6, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...SPRINGS.bouncy, delay: 0.08 }}
            className={'bg-ember flex size-14 items-center justify-center rounded-full text-white shadow-ember'}
        >
            <props.icon
                aria-hidden={true}
                className={'size-6'}
            />
        </motion.span>
        <p className={'text-[17px] font-semibold tracking-[-0.01em]'}>{props.title}</p>
        {props.description !== undefined && <p className={'max-w-xs text-[14px] text-muted-foreground'}>{props.description}</p>}
        {props.action !== undefined && <div className={'pt-2'}>{props.action}</div>}
    </motion.div>
);
