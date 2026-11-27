import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { ThemeSwitch } from '@components/ThemeSwitch';
import { SPRINGS } from '@config/motion';

type PageProps = { title: string; eyebrow?: string; actions?: ReactNode; children?: ReactNode };

/** A view: a large title with its actions, then its content, rising in softly. */
export const Page = (props: PageProps) => (
    <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRINGS.smooth}
        className={'mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pt-6 pb-8 md:px-8 lg:pt-2'}
    >
        <header className={'flex items-end justify-between gap-4'}>
            <div className={'flex flex-col gap-1'}>
                {props.eyebrow !== undefined && <span className={'text-[13px] text-muted-foreground'}>{props.eyebrow}</span>}
                <h1 className={'text-[28px] leading-tight font-semibold tracking-[-0.03em] md:text-[34px]'}>{props.title}</h1>
            </div>
            <div className={'flex items-center gap-2'}>
                {props.actions}
                {/* On a phone the theme lives here; from 1024 px it is in the sidebar. */}
                <ThemeSwitch
                    variant={'button'}
                    className={'size-11 bg-card shadow-soft lg:hidden'}
                />
            </div>
        </header>
        {props.children}
    </motion.div>
);
