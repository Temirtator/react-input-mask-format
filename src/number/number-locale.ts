import type { NumberFormatOptions } from "./types";

export interface NumberLocaleOptions {
  currency?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name";
  percent?: boolean;
}

const NUMERIC = /^(integer|group|decimal|fraction)$/;

export function numberLocale(
  locale?: string | string[],
  { currency, currencyDisplay, percent }: NumberLocaleOptions = {}
): NumberFormatOptions {
  const format = new Intl.NumberFormat(locale, {
    numberingSystem: "latn",
    style: currency ? "currency" : percent ? "percent" : "decimal",
    currency,
    currencyDisplay
  });
  const parts = format.formatToParts(percent ? 12345.67 : 1234567);
  const first = parts.findIndex(part => NUMERIC.test(part.type));
  let last = parts.length - 1;
  while (last > first && !NUMERIC.test(parts[last].type)) last--;
  const text = (from: number, to?: number): string => parts.slice(from, to).map(part => part.value).join("");
  const decimal = new Intl.NumberFormat(locale, { numberingSystem: "latn", minimumFractionDigits: 1 })
    .formatToParts(1.5)
    .find(part => part.type === "decimal");
  const options: NumberFormatOptions = {
    thousandSeparator: parts.find(part => part.type === "group")?.value ?? false,
    decimalSeparator: decimal ? decimal.value : ".",
    prefix: text(0, first),
    suffix: text(last + 1)
  };
  if (currency) {
    const scale = format.resolvedOptions().maximumFractionDigits ?? 2;
    options.decimalScale = scale;
    options.fixedDecimalScale = scale > 0;
  }
  return options;
}
