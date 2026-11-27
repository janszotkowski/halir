import { Nfc } from 'lucide-react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { PointerEvent } from 'react';
import type { CardTheme, MockAccount } from '@components/finance/mock';
import { Money } from '@components/ui/money';
import { cn } from '@lib/utils';

const THEMES: Record<CardTheme, string> = {
    ember: 'bg-ember text-white',
    midnight: 'bg-[radial-gradient(120%_90%_at_100%_0%,#3b4fd8_0%,transparent_55%),linear-gradient(150deg,#0b1240_0%,#14237a_55%,#2f6bd8_100%)] text-white',
    graphite: 'bg-[radial-gradient(100%_80%_at_100%_0%,#4a4a52_0%,transparent_60%),linear-gradient(150deg,#121214_0%,#26262b_60%,#3a3a40_100%)] text-white',
};

const TILT = { stiffness: 260, damping: 22, mass: 0.6 };

type PaymentCardProps = { account: MockAccount; hidden?: boolean; interactive?: boolean; className?: string };

/**
 * An account as a bank card. It tilts towards the pointer in 3D on springs and a glare follows the light, like a real
 * card turned in the hand; it settles flat when the pointer leaves.
 */
export const PaymentCard = (props: PaymentCardProps) => {
    const px = useMotionValue(0.5);
    const py = useMotionValue(0.5);
    const rotateX = useSpring(useTransform(py, [0, 1], [9, -9]), TILT);
    const rotateY = useSpring(useTransform(px, [0, 1], [-12, 12]), TILT);
    const glareX = useTransform(px, [0, 1], ['10%', '90%']);
    const glareY = useTransform(py, [0, 1], ['0%', '100%']);
    const glare = useMotionTemplate`radial-gradient(60% 70% at ${glareX} ${glareY}, rgb(255 255 255 / 0.28), transparent 70%)`;

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (props.interactive === false || event.pointerType === 'touch') return;
        const rect = event.currentTarget.getBoundingClientRect();
        px.set((event.clientX - rect.left) / rect.width);
        py.set((event.clientY - rect.top) / rect.height);
    };
    const onPointerLeave = () => {
        px.set(0.5);
        py.set(0.5);
    };

    return (
        <div
            className={cn('[perspective:1000px]', props.className)}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
        >
            <motion.div
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className={cn('relative flex aspect-[1.586] w-full flex-col justify-between overflow-hidden rounded-[24px] p-5 shadow-lift select-none sm:p-6', THEMES[props.account.theme])}
            >
                {/* Soft rings, the halíř's edge. */}
                <span className={'pointer-events-none absolute -top-1/3 -right-1/4 size-[85%] rounded-full border border-white/15'} />
                <span className={'pointer-events-none absolute -top-1/4 -right-1/6 size-[65%] rounded-full border border-white/10'} />
                <motion.span
                    aria-hidden={true}
                    style={{ background: glare }}
                    className={'pointer-events-none absolute inset-0'}
                />
                <div className={'relative flex items-start justify-between'}>
                    <div className={'flex flex-col'}>
                        <span className={'text-[13px] font-medium text-white/70'}>{props.account.name}</span>
                        <Money
                            amountMinor={props.account.balanceMinor}
                            hidden={props.hidden ?? false}
                            className={'text-[22px] font-semibold tracking-[-0.03em] sm:text-[26px]'}
                        />
                    </div>
                    <Nfc
                        aria-hidden={true}
                        className={'size-6 text-white/70'}
                    />
                </div>
                <div className={'relative flex items-end justify-between'}>
                    <div className={'flex items-center gap-3 font-mono text-[14px] tracking-[0.18em] text-white/85'}>
                        <span>••••</span>
                        <span>{props.account.last4}</span>
                        <span className={'text-[12px] tracking-normal text-white/55'}>{props.account.expiry}</span>
                    </div>
                    {/* The halir mark: two overlapping coins. */}
                    <span
                        aria-hidden={true}
                        className={'flex'}
                    >
                        <span className={'size-7 rounded-full bg-white/85'} />
                        <span className={'-ml-3 size-7 rounded-full bg-white/40 backdrop-blur'} />
                    </span>
                </div>
            </motion.div>
        </div>
    );
};
