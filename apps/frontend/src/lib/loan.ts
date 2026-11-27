/**
 * Annuity loan maths (a mortgage). Amounts are integers in minor units; the rate is in basis points (4,39 % = 439),
 * so nothing is stored as a float. Only the annuity factor uses floating point, and its result is rounded to whole
 * halíře at once. The ledger's Go side will own the real calculation (M4); this one drives the mock UI and fixes the
 * rules the Go side must match:
 *
 * - interest of a month = round(balance × rate / 12), on the balance before the payment;
 * - principal of a month = payment − interest (+ any extra payment), never more than the balance;
 * - the payment is rounded up to the halíř, and the last one is whatever is left, so the balance ends at exactly 0.
 */

export type Loan = {
    principalMinor: number;
    /** Annual rate in basis points: 4,39 % = 439. */
    rateBp: number;
    termMonths: number;
};

export type Installment = { month: number; paymentMinor: number; interestMinor: number; principalMinor: number; balanceMinor: number };

/** One month's interest on a balance, rounded to the halíř. */
export const monthlyInterest = (balanceMinor: number, rateBp: number): number => Math.round((balanceMinor * rateBp) / 120_000);

/** The fixed monthly payment (annuity) that repays the loan within its term, rounded up to the halíř. */
export const annuityPayment = (loan: Loan): number => {
    if (loan.rateBp === 0) return Math.ceil(loan.principalMinor / loan.termMonths);
    const r = loan.rateBp / 120_000;
    // Rounded up, as banks do: rounding down would leave a few halíře owed after the last month.
    return Math.ceil((loan.principalMinor * r) / (1 - (1 + r) ** -loan.termMonths));
};

/**
 * The repayment schedule from a balance on: each month's interest, principal and the balance left. `extraMinor` is
 * paid on top every month (an overpayment), which shortens the loan; the regular payment stays the same.
 */
export const schedule = (balanceMinor: number, rateBp: number, paymentMinor: number, extraMinor = 0, maxMonths = 600): Installment[] => {
    const rows: Installment[] = [];
    let balance = balanceMinor;
    for (let month = 1; balance > 0 && month <= maxMonths; month++) {
        const interest = monthlyInterest(balance, rateBp);
        const principal = Math.min(balance, paymentMinor - interest + extraMinor);
        if (principal <= 0) break; // The payment does not even cover the interest: the loan would never end.
        balance -= principal;
        rows.push({ month, paymentMinor: principal + interest, interestMinor: interest, principalMinor: principal, balanceMinor: balance });
    }
    return rows;
};

/** The balance after `paidMonths` regular payments. */
export const balanceAfter = (loan: Loan, paidMonths: number): number => {
    if (paidMonths <= 0) return loan.principalMinor;
    return schedule(loan.principalMinor, loan.rateBp, annuityPayment(loan)).at(paidMonths - 1)?.balanceMinor ?? 0;
};

export type Payoff = { months: number; interestMinor: number };

/** How long the rest takes and what interest it costs, with an optional extra payment every month. */
export const payoff = (balanceMinor: number, rateBp: number, paymentMinor: number, extraMinor = 0): Payoff => {
    const rows = schedule(balanceMinor, rateBp, paymentMinor, extraMinor);
    return { months: rows.length, interestMinor: rows.reduce((sum, row) => sum + row.interestMinor, 0) };
};

/** "23 yrs 4 mo", for a number of months. */
export const formatDuration = (months: number): string => {
    const years = Math.floor(months / 12);
    const rest = months % 12;
    if (years === 0) return `${rest} mo`;
    return rest === 0 ? `${years} yrs` : `${years} yrs ${rest} mo`;
};
