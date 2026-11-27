import { AnimatePresence, motion } from 'motion/react';
import { RollingText } from '@components/ui/animated-number';
import { SPRINGS, TWEENS } from '@config/motion';
import { formatMoney, moneyParts } from '@lib/money';
import { cn } from '@lib/utils';

type MoneyProps = {
    /** Minor units (halíře). */
    amountMinor: number;
    currency?: string;
    /** `+` in front of a positive amount (income in a list). */
    signed?: boolean;
    /** Digits roll when the amount changes; otherwise plain text (long lists). */
    rolling?: boolean;
    /** Privacy mode: the digits blur into dots. */
    hidden?: boolean;
    className?: string;
    /** Classes of the part after the decimal comma (dimmed by default). */
    fractionClassName?: string;
    showFraction?: boolean;
    currencyClassName?: string;
};

/**
 * An amount the way a finance app shows it: the whole part in full weight, the fraction and the currency dimmed
 * (12 680,42 Kč). Screen readers get the whole amount as one string.
 */
export const Money = (props: MoneyProps) => {
    const parts = moneyParts(props.amountMinor, props.currency, { signed: props.signed ?? false });
    const showFraction = props.showFraction ?? true;
    const currency = <span className={cn('ml-[0.18em] text-[0.62em] font-medium tracking-normal', props.currencyClassName ?? 'opacity-55')}>{parts.currency}</span>;
    const number =
        props.rolling === true ? (
            <RollingText text={`${parts.sign}${parts.whole}`} />
        ) : (
            <span className={'tabular-nums'}>
                {parts.sign}
                {parts.whole}
            </span>
        );
    const fraction =
        props.rolling === true ? (
            <RollingText text={`${parts.decimal}${parts.fraction}`} />
        ) : (
            <span className={'tabular-nums'}>
                {parts.decimal}
                {parts.fraction}
            </span>
        );
    return (
        <span className={cn('relative inline-flex items-baseline whitespace-nowrap', props.className)}>
            <span className={'sr-only'}>{props.hidden === true ? 'Hidden amount' : formatMoney(props.amountMinor, props.currency, { signed: props.signed ?? false })}</span>
            <AnimatePresence
                initial={false}
                mode={'popLayout'}
            >
                {props.hidden === true ? (
                    <motion.span
                        key={'hidden'}
                        aria-hidden={true}
                        initial={{ opacity: 0, filter: 'blur(8px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(8px)', transition: TWEENS.exit }}
                        transition={SPRINGS.smooth}
                        className={'inline-flex items-baseline tracking-[0.12em]'}
                    >
                        ••••••
                    </motion.span>
                ) : (
                    <motion.span
                        key={'shown'}
                        aria-hidden={true}
                        initial={{ opacity: 0, filter: 'blur(8px)' }}
                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, filter: 'blur(8px)', transition: TWEENS.exit }}
                        transition={SPRINGS.smooth}
                        className={'inline-flex items-baseline'}
                    >
                        {parts.currencyFirst && currency}
                        {number}
                        {showFraction && <span className={props.fractionClassName ?? 'opacity-45'}>{fraction}</span>}
                        {!parts.currencyFirst && currency}
                    </motion.span>
                )}
            </AnimatePresence>
        </span>
    );
};
