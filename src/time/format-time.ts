import type { TimeFormatOptions } from "./types";
import { toAsciiDigits } from "../utils/ascii-digits";

export interface TimeParts {
  hours: string;
  minutes: string;
  seconds: string;
}

function clamp(pair: string, max: number): string {
  return pair.length === 2 ? String(Math.min(parseInt(pair, 10), max)).padStart(2, "0") : pair;
}

export function tokenizeTime(raw: string | number, seconds?: boolean): TimeParts {
  const digits = toAsciiDigits(String(raw ?? "")).replace(/\D/g, "");
  return {
    hours: clamp(digits.slice(0, 2), 23),
    minutes: clamp(digits.slice(2, 4), 59),
    seconds: seconds ? clamp(digits.slice(4, 6), 59) : ""
  };
}

export function buildFormatted(parts: TimeParts, separator: string, seconds?: boolean): string {
  const { hours, minutes } = parts;
  if (hours.length < 2) return hours;
  if (!seconds || minutes.length < 2) return hours + separator + minutes;
  return hours + separator + minutes + separator + parts.seconds;
}

export function formatTime(input: string | number, options?: TimeFormatOptions): string {
  return buildFormatted(tokenizeTime(input, options?.seconds), options?.separator ?? ":", options?.seconds);
}
