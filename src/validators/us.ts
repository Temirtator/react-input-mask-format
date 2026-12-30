import { digitsOnly } from "./shared";

export function isValidUsSsn(value: string): boolean {
  const text = (value ?? "").trim();
  return (
    /^(\d{9}|\d{3}-\d{2}-\d{4}|\d{3} \d{2} \d{4})$/.test(text) &&
    /^(?!000|666|9)\d{3}(?!00)\d{2}(?!0000)\d{4}$/.test(digitsOnly(text))
  );
}
