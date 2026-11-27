/** Every amount is an integer in minor units (halíře for CZK). Never a float until it is displayed. */
export type MoneyParts = { sign: '' | '−' | '+'; whole: string; fraction: string; decimal: string; currency: string; currencyFirst: boolean };

const formatters = new Map<string, Intl.NumberFormat>();

const formatter = (currency: string, locale: string): Intl.NumberFormat => {
    const key = `${locale}:${currency}`;
    let cached = formatters.get(key);
    if (cached === undefined) {
        cached = new Intl.NumberFormat(locale, { style: 'currency', currency, currencyDisplay: 'symbol' });
        formatters.set(key, cached);
    }
    return cached;
};

/** Splits an amount into what the UI styles apart: the whole part, the dimmed fraction and the currency. */
export const moneyParts = (amountMinor: number, currency = 'CZK', options: { signed?: boolean; locale?: string } = {}): MoneyParts => {
    const parts = formatter(currency, options.locale ?? 'cs-CZ').formatToParts(Math.abs(amountMinor) / 100);
    let whole = '';
    let fraction = '';
    let decimal = ',';
    let currencySymbol = '';
    let currencyFirst = false;
    for (const part of parts) {
        if (part.type === 'integer' || part.type === 'group') whole += part.type === 'group' ? ' ' : part.value;
        else if (part.type === 'fraction') fraction = part.value;
        else if (part.type === 'decimal') decimal = part.value;
        else if (part.type === 'currency') {
            currencySymbol = part.value;
            currencyFirst = whole === '';
        }
    }
    const sign = amountMinor < 0 ? '−' : options.signed === true && amountMinor > 0 ? '+' : '';
    return { sign, whole, fraction, decimal, currency: currencySymbol, currencyFirst };
};

/** The whole amount as one plain string, for labels and screen readers. */
export const formatMoney = (amountMinor: number, currency = 'CZK', options: { signed?: boolean } = {}): string => {
    const parts = moneyParts(amountMinor, currency, options);
    const number = `${parts.sign}${parts.whole}${parts.decimal}${parts.fraction}`;
    return parts.currencyFirst ? `${parts.currency} ${number}` : `${number} ${parts.currency}`;
};

/** A share as a percentage with one decimal, Czech style (32,8 %). */
export const formatPercent = (value: number): string => `${value.toLocaleString('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
