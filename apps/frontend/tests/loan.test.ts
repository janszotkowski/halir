import { describe, expect, it } from 'vitest';
import { annuityPayment, balanceAfter, formatDuration, monthlyInterest, payoff, schedule, type Loan } from '@lib/loan';

const MORTGAGE: Loan = { principalMinor: 360_000_000, rateBp: 439, termMonths: 360 };

describe('annuityPayment', () => {
    it('is the annuity of a 30-year mortgage, rounded up to the halíř', () => {
        // 3 600 000 Kč at 4,39 % over 360 months: 18 006,13… rounded up to 18 006,14 Kč.
        expect(annuityPayment(MORTGAGE)).toBe(1_800_614);
    });

    it('splits the principal evenly at 0 %', () => {
        expect(annuityPayment({ principalMinor: 120_000, rateBp: 0, termMonths: 12 })).toBe(10_000);
    });
});

describe('schedule', () => {
    const rows = schedule(MORTGAGE.principalMinor, MORTGAGE.rateBp, annuityPayment(MORTGAGE));

    it('repays the loan within its term and ends at exactly 0, the last payment a little smaller', () => {
        expect(rows).toHaveLength(360);
        expect(rows.at(-1)?.balanceMinor).toBe(0);
        expect(rows.at(-1)?.paymentMinor).toBeLessThan(annuityPayment(MORTGAGE));
    });

    it('never stores a fraction of a halíř', () => {
        for (const row of rows) {
            expect(Number.isInteger(row.interestMinor)).toBe(true);
            expect(Number.isInteger(row.principalMinor)).toBe(true);
        }
    });

    it('charges the first month interest on the full balance', () => {
        expect(rows[0]?.interestMinor).toBe(monthlyInterest(MORTGAGE.principalMinor, MORTGAGE.rateBp));
        expect(rows[0]?.interestMinor).toBe(1_317_000);
    });

    it('sums principal to exactly the amount borrowed', () => {
        expect(rows.reduce((sum, row) => sum + row.principalMinor, 0)).toBe(MORTGAGE.principalMinor);
    });

    it('stops instead of looping when the payment does not cover the interest', () => {
        expect(schedule(100_000_000, 1_000, 10_000)).toEqual([]);
    });
});

describe('payoff', () => {
    it('is shorter and cheaper with an extra payment every month', () => {
        const balance = balanceAfter(MORTGAGE, 68);
        const payment = annuityPayment(MORTGAGE);
        const base = payoff(balance, MORTGAGE.rateBp, payment);
        const extra = payoff(balance, MORTGAGE.rateBp, payment, 500_000);
        expect(base.months).toBe(292);
        expect(extra.months).toBeLessThan(base.months);
        expect(extra.interestMinor).toBeLessThan(base.interestMinor);
    });
});

describe('formatDuration', () => {
    it('reads as years and months', () => {
        expect(formatDuration(5)).toBe('5 mo');
        expect(formatDuration(24)).toBe('2 yrs');
        expect(formatDuration(292)).toBe('24 yrs 4 mo');
    });
});
