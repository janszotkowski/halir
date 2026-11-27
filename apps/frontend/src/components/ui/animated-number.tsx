import { AnimatePresence, motion } from 'motion/react';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

type DigitProps = { digit: number };

/** One digit: a column of 0–9 behind a one-line window, rolled to the digit on the bouncy spring. */
const Digit = (props: DigitProps) => (
    // clip-path rather than overflow: an inline-block with overflow loses its text baseline.
    <span className={'relative inline-block h-[1lh] [clip-path:inset(0)]'}>
        <span className={'invisible'}>0</span>
        <motion.span
            className={'absolute inset-x-0 top-0 flex flex-col'}
            initial={false}
            animate={{ y: `${-props.digit * 10}%` }}
            transition={SPRINGS.bouncy}
        >
            {DIGITS.map((digit) => (
                <span key={digit}>{digit}</span>
            ))}
        </motion.span>
    </span>
);

type RollingTextProps = { text: string; className?: string };

/**
 * Text whose digits roll when it changes; any other character (a space, a comma) just sits in its place. Characters
 * are keyed from the right, so the units stay the units when the number grows; a new leading character pops in.
 */
export const RollingText = (props: RollingTextProps) => {
    const chars = props.text.split('');
    return (
        <span
            aria-hidden={true}
            className={cn('inline-flex tabular-nums', props.className)}
        >
            <AnimatePresence
                initial={false}
                mode={'popLayout'}
            >
                {chars.map((char, index) => {
                    const place = chars.length - index;
                    const digit = Number(char);
                    const isDigit = char !== ' ' && Number.isInteger(digit);
                    return (
                        <motion.span
                            key={place}
                            layout={'position'}
                            layoutDependency={chars.length}
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            transition={SPRINGS.bouncy}
                            className={'inline-block whitespace-pre'}
                        >
                            {isDigit ? <Digit digit={digit} /> : char === ' ' ? ' ' : char}
                        </motion.span>
                    );
                })}
            </AnimatePresence>
        </span>
    );
};

type AnimatedNumberProps = { value: number; className?: string };

/** A count whose digits roll when it changes. */
export const AnimatedNumber = (props: AnimatedNumberProps) => (
    <span className={cn('inline-flex', props.className)}>
        <span className={'sr-only'}>{props.value}</span>
        <RollingText text={String(Math.max(0, Math.round(props.value)))} />
    </span>
);
