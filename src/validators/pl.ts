import { digitsOnly, isIbanChecksumValid, isRealDate } from "./shared";

function weighted(digits: string, weights: number[]): number {
  return weights.reduce((sum, weight, i) => sum + weight * Number(digits[i]), 0);
}

function separated(value: string): string {
  const text = (value ?? "").trim();
  return /^\d[\d -]*$/.test(text) ? digitsOnly(text) : "";
}

const PESEL_CENTURIES = [1900, 2000, 2100, 2200, 1800];

export function isValidPlPesel(value: string): boolean {
  const s = (value ?? "").replace(/\s+/g, "");
  if (!/^\d{11}$/.test(s)) {
    return false;
  }
  const month = Number(s.slice(2, 4));
  const year = PESEL_CENTURIES[Math.floor(month / 20)] + Number(s.slice(0, 2));
  return (
    isRealDate(year, month % 20, Number(s.slice(4, 6))) &&
    (10 - (weighted(s, [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]) % 10)) % 10 === Number(s[10])
  );
}

export function isValidPlNip(value: string): boolean {
  const s = separated(value);
  return s.length === 10 && weighted(s, [6, 5, 7, 2, 3, 4, 5, 6, 7]) % 11 === Number(s[9]);
}

export function isValidPlRegon(value: string): boolean {
  const s = separated(value);
  const short = (weighted(s, [8, 9, 2, 3, 4, 5, 6, 7]) % 11) % 10 === Number(s[8]);
  if (s.length === 9) {
    return short;
  }
  return (
    s.length === 14 &&
    short &&
    (weighted(s, [2, 4, 8, 5, 0, 9, 7, 3, 6, 1, 2, 4, 8]) % 11) % 10 === Number(s[13])
  );
}

export function isValidPlIban(value: string): boolean {
  const s = (value ?? "").replace(/\s+/g, "").toUpperCase();
  return /^PL\d{26}$/.test(s) && isIbanChecksumValid(s);
}
