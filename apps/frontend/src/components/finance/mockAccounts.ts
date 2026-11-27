import { Building2, Car, CreditCard, Gift, House, LifeBuoy, Palmtree, PiggyBank, ShieldCheck, Sprout, WalletCards, Wifi, Zap, type LucideIcon } from 'lucide-react';
import { annuityPayment, balanceAfter, monthlyInterest, type Loan } from '@lib/loan';

/**
 * Mock accounts for the playground: the shape the ledger will have (M4), no API behind it. Every account is a ledger
 * account; `kind` only decides how the UI groups and draws it. Debts have negative balances.
 */

export type AccountKind = 'checking' | 'pot' | 'savings' | 'property' | 'mortgage' | 'credit';

export type LedgerAccount = {
    id: string;
    name: string;
    kind: AccountKind;
    balanceMinor: number;
    icon: LucideIcon;
    /** Tailwind classes of the icon chip. */
    chip: string;
    /** The second line: card number, top-up, rate… */
    detail: string;
    /** Savings: the amount aimed for. */
    goalMinor?: number;
    /** Pots: what the standing order adds every month. */
    topUpMinor?: number;
};

export type AccountGroup = { id: 'everyday' | 'pots' | 'savings' | 'property' | 'debts'; label: string; hint: string; accounts: readonly LedgerAccount[] };

/** The mortgage: 3,6 M Kč over 30 years at 4,39 %, taken in April 2021; 68 payments made by November 2026. */
export const MORTGAGE: Loan & { paidMonths: number; fixationEnd: string; monthsToFixationEnd: number; paymentDay: number; startYear: number } = {
    principalMinor: 360_000_000,
    rateBp: 439,
    termMonths: 360,
    paidMonths: 68,
    fixationEnd: 'March 2028',
    monthsToFixationEnd: 16,
    paymentDay: 15,
    startYear: 2021,
};

export const MORTGAGE_PAYMENT = annuityPayment(MORTGAGE);
export const MORTGAGE_BALANCE = balanceAfter(MORTGAGE, MORTGAGE.paidMonths);
export const MORTGAGE_NEXT_INTEREST = monthlyInterest(MORTGAGE_BALANCE, MORTGAGE.rateBp);

const CHIP = {
    ink: 'bg-foreground/8 text-foreground',
    ember: 'bg-ember-500/15 text-ember-600 dark:text-ember-400',
    sky: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
    cyan: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
    pink: 'bg-pink-500/15 text-pink-600 dark:text-pink-400',
    green: 'bg-income/15 text-income',
    violet: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
    rose: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
} as const;

export const ACCOUNT_GROUPS: readonly AccountGroup[] = [
    {
        id: 'everyday',
        label: 'Everyday',
        hint: 'Salary comes in here',
        accounts: [{ id: 'main', name: 'Main account', kind: 'checking', balanceMinor: 4_823_015, icon: WalletCards, chip: CHIP.ink, detail: '•••• 4021' }],
    },
    {
        id: 'pots',
        label: 'Spending pots',
        hint: 'Own bank accounts, topped up on the 1st',
        accounts: [
            { id: 'household', name: 'Household', kind: 'pot', balanceMinor: 1_240_000, icon: House, chip: CHIP.ember, detail: '•••• 7712 · +15 000 Kč on the 1st', topUpMinor: 1_500_000 },
            { id: 'car', name: 'Car', kind: 'pot', balanceMinor: 895_000, icon: Car, chip: CHIP.sky, detail: '•••• 3380 · +3 000 Kč on the 1st', topUpMinor: 300_000 },
            { id: 'holiday', name: 'Holiday', kind: 'pot', balanceMinor: 2_130_000, icon: Palmtree, chip: CHIP.cyan, detail: '•••• 5126 · +4 000 Kč on the 1st', topUpMinor: 400_000 },
            { id: 'gifts', name: 'Gifts', kind: 'pot', balanceMinor: 320_000, icon: Gift, chip: CHIP.pink, detail: '•••• 9054 · +1 000 Kč on the 1st', topUpMinor: 100_000 },
        ],
    },
    {
        id: 'savings',
        label: 'Savings',
        hint: 'Money that stays put',
        accounts: [
            { id: 'emergency', name: 'Emergency fund', kind: 'savings', balanceMinor: 18_600_000, icon: LifeBuoy, chip: CHIP.green, detail: '6 months of expenses', goalMinor: 24_000_000 },
            { id: 'savings', name: 'Savings account', kind: 'savings', balanceMinor: 31_245_000, icon: PiggyBank, chip: CHIP.green, detail: '4,1 % p.a.' },
            { id: 'kids', name: 'Kids', kind: 'savings', balanceMinor: 5_400_000, icon: Sprout, chip: CHIP.green, detail: 'For when they turn 18', goalMinor: 10_000_000 },
        ],
    },
    {
        id: 'property',
        label: 'Property',
        hint: 'Estimates, updated by hand',
        accounts: [{ id: 'flat', name: 'Flat', kind: 'property', balanceMinor: 520_000_000, icon: Building2, chip: CHIP.violet, detail: 'Estimate · Oct 2026' }],
    },
    {
        id: 'debts',
        label: 'Debts',
        hint: 'What is still owed',
        accounts: [
            { id: 'mortgage', name: 'Mortgage', kind: 'mortgage', balanceMinor: -MORTGAGE_BALANCE, icon: House, chip: CHIP.rose, detail: '4,39 % fixed until March 2028' },
            { id: 'credit', name: 'Credit card', kind: 'credit', balanceMinor: -348_000, icon: CreditCard, chip: CHIP.rose, detail: 'Due 10 Dec, paid in full' },
        ],
    },
];

export const ALL_ACCOUNTS: readonly LedgerAccount[] = ACCOUNT_GROUPS.flatMap((group) => group.accounts);

export type Recurring = {
    id: string;
    title: string;
    /** "Tomorrow", "1 Dec". */
    when: string;
    inDays: number;
    amountMinor: number;
    kind: 'bill' | 'transfer' | 'loan';
    from: string;
    to?: string;
    icon: LucideIcon;
    chip: string;
    /** Direct debit or standing order: posts itself; otherwise halir reminds and you confirm. */
    auto: boolean;
};

/** What leaves the main account in the next 30 days, soonest first. */
export const RECURRING: readonly Recurring[] = [
    { id: 'r1', title: 'Electricity', when: 'Tomorrow', inDays: 1, amountMinor: 189_000, kind: 'bill', from: 'Main account', icon: Zap, chip: CHIP.ember, auto: true },
    { id: 'r2', title: 'Pots top-up', when: '1 Dec', inDays: 4, amountMinor: 2_300_000, kind: 'transfer', from: 'Main account', to: '4 pots', icon: WalletCards, chip: CHIP.ink, auto: true },
    { id: 'r3', title: 'Savings', when: '1 Dec', inDays: 4, amountMinor: 1_000_000, kind: 'transfer', from: 'Main account', to: 'Savings account', icon: PiggyBank, chip: CHIP.green, auto: true },
    { id: 'r4', title: 'Mortgage', when: '15 Dec', inDays: 18, amountMinor: MORTGAGE_PAYMENT, kind: 'loan', from: 'Main account', to: 'Mortgage', icon: House, chip: CHIP.rose, auto: true },
    { id: 'r5', title: 'Internet', when: '20 Dec', inDays: 23, amountMinor: 49_900, kind: 'bill', from: 'Main account', icon: Wifi, chip: CHIP.sky, auto: false },
    { id: 'r6', title: 'Home insurance', when: '25 Dec', inDays: 28, amountMinor: 125_000, kind: 'bill', from: 'Main account', icon: ShieldCheck, chip: CHIP.violet, auto: false },
];

export const SALARY_MINOR = 6_850_000;

export type SplitPart = { label: string; amountMinor: number; color: string };

/** Where a month's salary goes the day it arrives; what is left is free to spend. */
export const SALARY_SPLIT: readonly SplitPart[] = (() => {
    const fixed: SplitPart[] = [
        { label: 'Mortgage', amountMinor: MORTGAGE_PAYMENT, color: 'bg-rose-500' },
        { label: 'Pots', amountMinor: 2_300_000, color: 'bg-ember-500' },
        { label: 'Savings', amountMinor: 1_000_000, color: 'bg-income' },
        { label: 'Bills', amountMinor: 363_900, color: 'bg-sky-500' },
    ];
    const used = fixed.reduce((sum, part) => sum + part.amountMinor, 0);
    return [...fixed, { label: 'Free to spend', amountMinor: SALARY_MINOR - used, color: 'bg-foreground/25' }];
})();
