import type { MaskPreset } from "./types";

export const plPesel: MaskPreset = {
  inputMode: "numeric",
  mask: "99999999999",
  maskPlaceholder: "_"
};

export const plNip: MaskPreset = {
  inputMode: "numeric",
  mask: "999-999-99-99",
  maskPlaceholder: "_"
};

export const plRegon: MaskPreset = {
  inputMode: "numeric",
  mask: "999999999",
  maskPlaceholder: "_"
};

export const plIban: MaskPreset = {
  inputMode: "numeric",
  mask: "PL99 9999 9999 9999 9999 9999 9999",
  maskPlaceholder: "_",
  transform: "uppercase"
};

export const plPostal: MaskPreset = {
  inputMode: "numeric",
  autoComplete: "postal-code",
  mask: "99-999",
  maskPlaceholder: "_"
};
