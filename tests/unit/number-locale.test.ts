import { describe, it, expect } from "vitest";
import { numberLocale } from "../../src/number/number-locale";
import { formatNumber } from "../../src/number/format-number";
import { parseNumber } from "../../src/number/parse-number";

const NBSP = "\u00a0";
const NNBSP = "\u202f";

describe("numberLocale", () => {
  it("reads separators of a locale", () => {
    expect(numberLocale("en-US")).toEqual({ thousandSeparator: ",", decimalSeparator: ".", prefix: "", suffix: "" });
    expect(numberLocale("de-DE")).toEqual({ thousandSeparator: ".", decimalSeparator: ",", prefix: "", suffix: "" });
    expect(numberLocale("ru-RU")).toMatchObject({ thousandSeparator: NBSP, decimalSeparator: "," });
    expect(numberLocale("fr-FR")).toMatchObject({ thousandSeparator: NNBSP, decimalSeparator: "," });
  });

  it("puts the currency sign where the locale puts it and fixes the fraction", () => {
    expect(numberLocale("en-US", { currency: "USD" })).toEqual({
      thousandSeparator: ",", decimalSeparator: ".", prefix: "$", suffix: "", decimalScale: 2, fixedDecimalScale: true
    });
    expect(numberLocale("de-DE", { currency: "EUR" })).toEqual({
      thousandSeparator: ".", decimalSeparator: ",", prefix: "", suffix: `${NBSP}€`, decimalScale: 2,
      fixedDecimalScale: true
    });
    expect(numberLocale("ru-RU", { currency: "RUB" })).toMatchObject({ prefix: "", suffix: `${NBSP}₽` });
    expect(numberLocale("kk-KZ", { currency: "KZT" })).toMatchObject({ suffix: `${NBSP}₸`, decimalSeparator: "," });
  });

  it("uses the fraction digits of the currency", () => {
    expect(numberLocale("ja-JP", { currency: "JPY" })).toMatchObject({
      prefix: "￥", decimalScale: 0, fixedDecimalScale: false, decimalSeparator: "."
    });
    expect(numberLocale("en-US", { currency: "KWD" })).toMatchObject({ decimalScale: 3, fixedDecimalScale: true });
  });

  it("supports currencyDisplay", () => {
    expect(numberLocale("en-US", { currency: "EUR", currencyDisplay: "code" }).prefix).toBe(`EUR${NBSP}`);
    expect(numberLocale("en-US", { currency: "USD", currencyDisplay: "name" }).suffix).toBe(" US dollars");
  });

  it("adds the percent sign without scaling the number", () => {
    expect(numberLocale("en-US", { percent: true })).toMatchObject({ prefix: "", suffix: "%" });
    expect(numberLocale("de-DE", { percent: true })).toMatchObject({ suffix: `${NBSP}%`, decimalSeparator: "," });
    expect(formatNumber(12.5, numberLocale("en-US", { percent: true }))).toBe("12.5%");
  });

  it("keeps ASCII digits and separators for locales with their own digits", () => {
    const options = numberLocale("ar-EG");
    expect(formatNumber(1234567.5, options)).toBe("1,234,567.5");
  });

  it.each([
    ["en-US", "USD"], ["en-GB", "GBP"], ["de-DE", "EUR"], ["fr-FR", "EUR"], ["ru-RU", "RUB"], ["kk-KZ", "KZT"],
    ["uz-UZ", "UZS"], ["pt-BR", "BRL"], ["ja-JP", "JPY"], ["tr-TR", "TRY"], ["pl-PL", "PLN"], ["es-ES", "EUR"],
    ["it-IT", "EUR"], ["sv-SE", "SEK"], ["de-CH", "CHF"], ["zh-CN", "CNY"], ["ko-KR", "KRW"]
  ])("formatNumber with numberLocale(%s, %s) matches Intl.NumberFormat", (locale, currency) => {
    const options = numberLocale(locale, { currency });
    const intl = new Intl.NumberFormat(locale, {
      style: "currency", currency, numberingSystem: "latn", useGrouping: "always"
    } as unknown as Intl.NumberFormatOptions);
    const amounts = options.decimalScale ? [0, 5, 1234.5, 1234567.89, 12345678] : [0, 5, 1234, 12345678];
    for (const amount of amounts) {
      expect(formatNumber(amount, options)).toBe(intl.format(amount));
      expect(parseNumber(intl.format(amount), options).floatValue).toBe(amount);
    }
  });

  it("falls back to the default locale", () => {
    expect(numberLocale()).toHaveProperty("decimalSeparator");
  });
});
