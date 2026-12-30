import type { TimeFormatOptions, TimeFormatValues } from "./types";
import { tokenizeTime, buildFormatted } from "./format-time";
import { resolveDigitCaret } from "../utils/digit-format";

export { collapseTrailingSeparator, digitsBeforeCaret } from "../utils/digit-format";

export function parseTime(formatted: string, options?: TimeFormatOptions): TimeFormatValues {
  const withSeconds = options?.seconds;
  const parts = tokenizeTime(formatted, withSeconds);
  const formattedValue = buildFormatted(parts, options?.separator ?? ":", withSeconds);
  const read = (pair: string): number | undefined => (pair.length === 2 ? parseInt(pair, 10) : undefined);
  const hours = read(parts.hours);
  const minutes = read(parts.minutes);
  const seconds = read(parts.seconds);
  const value =
    hours === undefined || minutes === undefined || (withSeconds && seconds === undefined)
      ? ""
      : `${parts.hours}:${parts.minutes}${withSeconds ? `:${parts.seconds}` : ""}`;
  return { value, formattedValue, complete: value !== "", hours, minutes, seconds };
}

export function resolveCaret(
  values: TimeFormatValues,
  digitsBefore: number,
  options?: TimeFormatOptions
): number {
  return resolveDigitCaret(values.formattedValue, digitsBefore, options?.separator ?? ":");
}
