import { Link } from '@tanstack/react-router';
import { toast } from '@yusufceng1z/ding-react';
import { Bell, Plus, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import { NewTransaction } from '@components/finance/NewTransaction';
import { ThemeSwitch } from '@components/ThemeSwitch';
import { Button } from '@components/ui/button';
import { SPRINGS } from '@config/motion';
import { DEV_NAV_ITEMS, NAV_ITEMS, type NavItem } from '@config/nav';

const MOBILE_ITEMS: readonly NavItem[] = [...NAV_ITEMS, ...DEV_NAV_ITEMS].filter((item) => item.mobile);

const TODAY = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

const showNotifications = () => toast.info('You are all caught up', { description: 'Imports and budget alerts will show up here.' });

/** The halir mark: a copper coin with its rim. */
const Logo = () => (
    <Link
        to={'/'}
        className={'flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring'}
    >
        <span className={'bg-ember relative flex size-9 items-center justify-center rounded-full shadow-ember'}>
            <span className={'absolute inset-[5px] rounded-full border border-white/35'} />
            <span className={'text-[15px] font-bold text-white'}>h</span>
        </span>
        <span className={'text-[19px] font-semibold tracking-[-0.03em]'}>halir</span>
    </Link>
);

type SidebarLinkProps = { item: NavItem };

/** A sidebar entry; the active one sits on a pill that slides between entries (`layoutId`). */
const SidebarLink = (props: SidebarLinkProps) => (
    <Link
        to={props.item.to}
        activeOptions={{ exact: props.item.to === '/' }}
        className={
            'relative flex h-11 items-center gap-3 rounded-full px-4 text-[15px] font-medium text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[status=active]:text-primary-foreground data-[status=active]:hover:bg-transparent'
        }
    >
        {(state) => (
            <>
                {state.isActive && (
                    <motion.span
                        layoutId={'sidebar-active'}
                        transition={SPRINGS.snappy}
                        className={'absolute inset-0 rounded-full bg-primary shadow-soft'}
                    />
                )}
                <props.item.icon
                    aria-hidden={true}
                    className={'relative size-[18px]'}
                />
                <span className={'relative'}>{props.item.label}</span>
            </>
        )}
    </Link>
);

type TabLinkProps = { item: NavItem };

/** A tab of the phone's bottom bar: an icon; the active one sits in a dark circle that slides between tabs. */
const TabLink = (props: TabLinkProps) => (
    <Link
        to={props.item.to}
        activeOptions={{ exact: props.item.to === '/' }}
        aria-label={props.item.label}
        className={
            'relative flex size-12 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring data-[status=active]:text-primary-foreground'
        }
    >
        {(state) => (
            <>
                {state.isActive && (
                    <motion.span
                        layoutId={'tab-active'}
                        transition={SPRINGS.bouncy}
                        className={'absolute inset-0 rounded-full bg-primary'}
                    />
                )}
                <props.item.icon
                    aria-hidden={true}
                    className={'relative size-5'}
                />
            </>
        )}
    </Link>
);

/** Desktop only: the greeting and date, search, notifications and the owner. Sticks to the top, frosted over the content. */
const TopBar = () => {
    // Read once per mount: the date label must not change between renders.
    const [today] = useState(() => TODAY.format(new Date()));
    return (
        <header className={'sticky top-0 z-20 hidden h-20 items-center gap-4 bg-background/75 px-8 backdrop-blur-xl lg:flex'}>
            <div className={'flex min-w-0 flex-col'}>
                <span className={'text-[13px] text-muted-foreground'}>{today}</span>
                <span className={'truncate text-[20px] font-semibold tracking-[-0.02em]'}>Good evening, Jan</span>
            </div>
            <label className={'ml-auto flex h-11 w-full max-w-sm items-center gap-2.5 rounded-full bg-card px-4 text-muted-foreground shadow-soft focus-within:ring-2 focus-within:ring-ring'}>
                <Search className={'size-[18px] shrink-0'} />
                <input
                    type={'search'}
                    placeholder={'Search transactions, accounts…'}
                    className={'min-w-0 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground'}
                />
                <kbd className={'rounded-md border border-border px-1.5 py-0.5 font-sans text-[11px]'}>⌘K</kbd>
            </label>
            <Button
                variant={'secondary'}
                size={'icon-sm'}
                aria-label={'Notifications'}
                className={'size-11'}
                onClick={showNotifications}
            >
                <Bell />
                <span className={'absolute top-2.5 right-3 size-2 rounded-full bg-ember-500 ring-2 ring-card'} />
            </Button>
            <span className={'bg-ember flex size-11 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold text-white shadow-ember'}>JS</span>
        </header>
    );
};

type AppShellProps = { children: ReactNode };

/**
 * Phone and tablet first: the page fills the screen and a floating glass tab bar sits at the bottom, with the "+" for
 * a new transaction in its middle. From 1024 px a sidebar (mark, new-transaction button, every view, the owner and the
 * theme) and a top bar (greeting, search, notifications) take over.
 */
export const AppShell = (props: AppShellProps) => {
    const [newOpen, setNewOpen] = useState(false);
    const [origin, setOrigin] = useState<DOMRect | null>(null);
    const desktopButton = useRef<HTMLButtonElement>(null);
    const half = Math.ceil(MOBILE_ITEMS.length / 2);

    return (
        <div className={'flex min-h-svh'}>
            <aside className={'sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-7 border-r border-border px-5 py-6 lg:flex'}>
                <div className={'px-1'}>
                    <Logo />
                </div>
                <Button
                    ref={desktopButton}
                    variant={'ember'}
                    size={'default'}
                    onClick={() => {
                        setOrigin(desktopButton.current?.getBoundingClientRect() ?? null);
                        setNewOpen(true);
                    }}
                >
                    <Plus />
                    New transaction
                </Button>
                <nav
                    aria-label={'Views'}
                    className={'flex flex-col gap-1'}
                >
                    <span className={'px-4 pb-1 text-[12px] font-medium text-muted-foreground'}>Menu</span>
                    {NAV_ITEMS.map((item) => (
                        <SidebarLink
                            key={item.to}
                            item={item}
                        />
                    ))}
                    {DEV_NAV_ITEMS.length > 0 && <span className={'px-4 pt-5 pb-1 text-[12px] font-medium text-muted-foreground'}>Development</span>}
                    {DEV_NAV_ITEMS.map((item) => (
                        <SidebarLink
                            key={item.to}
                            item={item}
                        />
                    ))}
                </nav>
                <div className={'mt-auto flex flex-col gap-3'}>
                    <div className={'flex items-center justify-between rounded-full bg-card py-1.5 pr-1.5 pl-4 shadow-soft'}>
                        <span className={'text-[13px] text-muted-foreground'}>Theme</span>
                        <ThemeSwitch />
                    </div>
                    <div className={'flex items-center gap-3 rounded-[22px] bg-card p-3 shadow-soft'}>
                        <span className={'bg-ember flex size-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white'}>JS</span>
                        <div className={'flex min-w-0 flex-col leading-tight'}>
                            <span className={'truncate text-[14px] font-semibold'}>Jan</span>
                            <span className={'truncate text-[12px] text-muted-foreground'}>2 passkeys · self-hosted</span>
                        </div>
                    </div>
                </div>
            </aside>

            <div className={'flex min-w-0 flex-1 flex-col'}>
                <TopBar />
                <main className={'relative min-w-0 flex-1 pb-32 lg:pb-10'}>{props.children}</main>
            </div>

            <nav
                aria-label={'Views'}
                className={'glass-surface fixed inset-x-0 bottom-[max(env(safe-area-inset-bottom),16px)] z-30 mx-auto flex w-fit items-center gap-1 rounded-full p-1.5 shadow-lift lg:hidden'}
            >
                {MOBILE_ITEMS.slice(0, half).map((item) => (
                    <TabLink
                        key={item.to}
                        item={item}
                    />
                ))}
                <motion.button
                    type={'button'}
                    aria-label={'New transaction'}
                    onClick={() => setNewOpen(true)}
                    whileTap={{ scale: 0.9 }}
                    animate={{ rotate: newOpen ? 45 : 0 }}
                    transition={SPRINGS.bouncy}
                    className={'bg-ember mx-1 flex size-14 items-center justify-center rounded-full text-white shadow-ember outline-none focus-visible:ring-2 focus-visible:ring-ring'}
                >
                    <Plus className={'size-6'} />
                </motion.button>
                {MOBILE_ITEMS.slice(half).map((item) => (
                    <TabLink
                        key={item.to}
                        item={item}
                    />
                ))}
            </nav>

            <NewTransaction
                open={newOpen}
                onOpenChange={setNewOpen}
                origin={origin}
            />
        </div>
    );
};
