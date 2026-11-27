import { BriefcaseBusiness, Fuel, HeartPulse, House, Plane, Repeat, ShoppingBag, ShoppingCart, TramFront, UtensilsCrossed, type LucideIcon } from 'lucide-react';

/**
 * Mock data for the playground only: no API, no persistence. Amounts are integers in minor units (halíře), as the
 * real ledger stores them.
 */

export type CategoryId = 'groceries' | 'dining' | 'transport' | 'housing' | 'shopping' | 'health' | 'salary' | 'subscriptions' | 'fuel' | 'travel';

export type Category = { label: string; icon: LucideIcon; /** Tailwind classes of the icon chip. */ chip: string };

export const CATEGORIES: Record<CategoryId, Category> = {
    groceries: { label: 'Groceries', icon: ShoppingCart, chip: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    dining: { label: 'Cafés & restaurants', icon: UtensilsCrossed, chip: 'bg-orange-500/15 text-orange-600 dark:text-orange-400' },
    transport: { label: 'Transport', icon: TramFront, chip: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
    housing: { label: 'Housing', icon: House, chip: 'bg-violet-500/15 text-violet-600 dark:text-violet-400' },
    shopping: { label: 'Clothes & shoes', icon: ShoppingBag, chip: 'bg-pink-500/15 text-pink-600 dark:text-pink-400' },
    health: { label: 'Health', icon: HeartPulse, chip: 'bg-rose-500/15 text-rose-600 dark:text-rose-400' },
    salary: { label: 'Salary', icon: BriefcaseBusiness, chip: 'bg-income/15 text-income' },
    subscriptions: { label: 'Subscriptions', icon: Repeat, chip: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400' },
    fuel: { label: 'Fuel', icon: Fuel, chip: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
    travel: { label: 'Travel', icon: Plane, chip: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400' },
};

export type MockTransaction = { id: string; title: string; note: string; category: CategoryId; amountMinor: number; when: string };

export const TRANSACTIONS: readonly MockTransaction[] = [
    { id: 't1', title: 'Albert', note: 'Weekly shop', category: 'groceries', amountMinor: -128_450, when: 'Today, 18:42' },
    { id: 't2', title: 'Salary', note: 'November', category: 'salary', amountMinor: 6_850_000, when: 'Today, 09:00' },
    { id: 't3', title: 'Café Lounge', note: 'Flat white, croissant', category: 'dining', amountMinor: -16_900, when: 'Yesterday, 08:15' },
    { id: 't4', title: 'Lítačka', note: 'Annual pass', category: 'transport', amountMinor: -365_000, when: 'Yesterday, 07:58' },
    { id: 't5', title: 'Rent', note: 'December', category: 'housing', amountMinor: -1_850_000, when: '25 Nov' },
    { id: 't6', title: 'Streaming', note: 'Monthly plan', category: 'subscriptions', amountMinor: -25_900, when: '24 Nov' },
    { id: 't7', title: 'Pharmacy', note: 'Vitamins', category: 'health', amountMinor: -42_300, when: '23 Nov' },
    { id: 't8', title: 'Shell', note: '42 l', category: 'fuel', amountMinor: -168_200, when: '22 Nov' },
];

export type CardTheme = 'ember' | 'midnight' | 'graphite';

export type MockAccount = { id: string; name: string; last4: string; expiry: string; balanceMinor: number; theme: CardTheme };

export const ACCOUNTS: readonly MockAccount[] = [
    { id: 'a1', name: 'Everyday', last4: '4021', expiry: '08/29', balanceMinor: 12_680_042, theme: 'ember' },
    { id: 'a2', name: 'Savings', last4: '9286', expiry: '03/30', balanceMinor: 48_215_500, theme: 'midnight' },
    { id: 'a3', name: 'Credit', last4: '5894', expiry: '11/28', balanceMinor: -348_000, theme: 'graphite' },
];

export type Period = 'week' | 'month' | 'year';

export type SeriesPoint = { label: string; amountMinor: number };

/** Spending over time; each period has the same number of points, so the line can morph between them. */
export const SPENDING: Record<Period, readonly SeriesPoint[]> = {
    week: [
        { label: 'Mo', amountMinor: 84_000 },
        { label: 'Tu', amountMinor: 126_000 },
        { label: 'We', amountMinor: 52_000 },
        { label: 'Th', amountMinor: 198_000 },
        { label: 'Fr', amountMinor: 143_000 },
        { label: 'Sa', amountMinor: 268_000 },
        { label: 'Su', amountMinor: 91_000 },
    ],
    month: [
        { label: '1', amountMinor: 420_000 },
        { label: '5', amountMinor: 610_000 },
        { label: '10', amountMinor: 380_000 },
        { label: '15', amountMinor: 890_000 },
        { label: '20', amountMinor: 520_000 },
        { label: '25', amountMinor: 1_120_000 },
        { label: '30', amountMinor: 760_000 },
    ],
    year: [
        { label: 'Jun', amountMinor: 3_120_000 },
        { label: 'Jul', amountMinor: 3_640_000 },
        { label: 'Aug', amountMinor: 3_380_000 },
        { label: 'Sep', amountMinor: 4_210_000 },
        { label: 'Oct', amountMinor: 3_790_000 },
        { label: 'Nov', amountMinor: 4_480_000 },
        { label: 'Dec', amountMinor: 3_950_000 },
    ],
};

export type CategoryShare = { category: CategoryId; share: number; amountMinor: number };

/** Where the money went this month; the bubbles are sized by share. */
export const CATEGORY_SHARES: readonly CategoryShare[] = [
    { category: 'groceries', share: 32.8, amountMinor: 604_036 },
    { category: 'shopping', share: 16.1, amountMinor: 296_565 },
    { category: 'dining', share: 14.8, amountMinor: 272_600 },
    { category: 'transport', share: 11.3, amountMinor: 208_100 },
    { category: 'health', share: 8.4, amountMinor: 154_700 },
    { category: 'travel', share: 6.7, amountMinor: 123_400 },
];

export type Budget = { category: CategoryId; spentMinor: number; limitMinor: number };

export const BUDGETS: readonly Budget[] = [
    { category: 'groceries', spentMinor: 604_036, limitMinor: 800_000 },
    { category: 'dining', spentMinor: 272_600, limitMinor: 300_000 },
    { category: 'shopping', spentMinor: 296_565, limitMinor: 250_000 },
    { category: 'transport', spentMinor: 208_100, limitMinor: 400_000 },
];
