import { AnimatePresence, motion } from 'motion/react';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

type MorphTextProps = { children: string; className?: string };

/** A short label that changes in place: the old text lifts away while the new one drops in, and the width follows. */
export const MorphText = (props: MorphTextProps) => (
    <motion.span
        layout
        layoutDependency={props.children}
        transition={SPRINGS.snappy}
        className={cn('relative inline-flex overflow-hidden whitespace-nowrap', props.className)}
    >
        <AnimatePresence
            initial={false}
            mode={'popLayout'}
        >
            <motion.span
                key={props.children}
                initial={{ y: '-70%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '70%', opacity: 0 }}
                transition={SPRINGS.snappy}
                className={'inline-block'}
            >
                {props.children}
            </motion.span>
        </AnimatePresence>
    </motion.span>
);
