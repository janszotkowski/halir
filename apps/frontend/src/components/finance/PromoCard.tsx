import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@components/ui/button';
import { SPRINGS } from '@config/motion';
import { cn } from '@lib/utils';

type PromoCardProps = { className?: string };

/** A dark card with a glowing copper orb and one call to action (here: importing a bank statement). */
export const PromoCard = (props: PromoCardProps) => (
    <section className={cn('relative isolate flex min-h-80 flex-col justify-end overflow-hidden rounded-[32px] bg-neutral-950 p-6 text-white shadow-lift', props.className)}>
        <motion.span
            aria-hidden={true}
            className={'bg-ember absolute -top-16 -right-16 -z-10 size-64 rounded-full blur-[2px]'}
            animate={{ scale: [1, 1.08, 1], rotate: [0, 20, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <span
            aria-hidden={true}
            className={'absolute -top-24 -right-24 -z-10 size-80 rounded-full border border-white/10'}
        />
        <span
            aria-hidden={true}
            className={'absolute -top-32 -right-32 -z-10 size-96 rounded-full border border-white/5'}
        />
        <h2 className={'text-[34px] leading-[1.02] font-semibold tracking-[-0.045em]'}>
            Every halíř
            <br />
            <span className={'bg-linear-to-r from-ember-200 via-ember-300 to-ember-500 bg-clip-text text-transparent'}>counts.</span>
        </h2>
        <p className={'mt-3 max-w-64 text-[14px] text-white/60'}>Import a bank statement and let the rules sort it out.</p>
        <div className={'mt-6 flex items-center gap-2'}>
            <Button
                variant={'light'}
                className={'flex-1'}
            >
                Import CSV
            </Button>
            <motion.div
                whileHover={{ x: 3 }}
                transition={SPRINGS.bouncy}
            >
                <Button
                    variant={'light'}
                    size={'icon'}
                    aria-label={'Learn more'}
                >
                    <ArrowRight />
                </Button>
            </motion.div>
        </div>
    </section>
);
