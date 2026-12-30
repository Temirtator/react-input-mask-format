import { isIbanChecksumValid } from "./shared";

function compact(value: string): string {
  return (value ?? "").replace(/\s+/g, "");
}

export function isValidTrTckn(value: string): boolean {
  const s = compact(value);
  if (!/^[1-9]\d{10}$/.test(s)) {
    return false;
  }
  const d = s.split("").map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  const tenth = (((odd * 7 - even) % 10) + 10) % 10;
  return tenth === d[9] && (odd + even + tenth) % 10 === d[10];
}

export function isValidTrVkn(value: string): boolean {
  const s = compact(value);
  if (!/^\d{10}$/.test(s)) {
    return false;
  }
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    const shifted = (Number(s[i]) + 9 - i) % 10;
    if (shifted) {
      sum += (shifted * 2 ** (9 - i)) % 9 || 9;
    }
  }
  return (10 - (sum % 10)) % 10 === Number(s[9]);
}

export function isValidTrIban(value: string): boolean {
  const s = compact(value).toUpperCase();
  return /^TR\d{7}0[0-9A-Z]{16}$/.test(s) && isIbanChecksumValid(s);
}

