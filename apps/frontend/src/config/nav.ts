import { ArrowLeftRight, ChartPie, LayoutDashboard, PiggyBank, Sparkles, WalletCards, type LucideIcon } from 'lucide-react';

export type NavItem = {
    to: '/' | '/transactions' | '/accounts' | '/budgets' | '/reports' | '/playground';
    label: string;
    icon: LucideIcon;
    /** In the phone's tab bar (four fit beside the "+"); the rest are reached from the desktop sidebar. */
    mobile: boolean;
};

/** The sidebar, top to bottom. The pages fill in as their milestones land (ledger M4, import M5, reports M6). */
export const NAV_ITEMS: readonly NavItem[] = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, mobile: true },
    { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight, mobile: true },
    { to: '/accounts', label: 'Accounts', icon: WalletCards, mobile: !import.meta.env.DEV },
    { to: '/budgets', label: 'Budgets', icon: PiggyBank, mobile: false },
    { to: '/reports', label: 'Reports', icon: ChartPie, mobile: true },
];

/** Development only: the component and motion playground. */
export const DEV_NAV_ITEMS: readonly NavItem[] = import.meta.env.DEV ? [{ to: '/playground', label: 'Playground', icon: Sparkles, mobile: true }] : [];
