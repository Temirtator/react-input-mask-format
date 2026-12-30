import type { MaskPreset } from "./types";

const DIGIT = /[0-9]/;

export const trTckn: MaskPreset = {
  inputMode: "numeric",
  mask: [/[1-9]/, DIGIT, DIGIT, DIGIT, DIGIT, DIGIT, DIGIT, DIGIT, DIGIT, DIGIT, DIGIT],
  maskPlaceholder: "_"
};

export const trVkn: MaskPreset = {
  inputMode: "numeric",
  mask: "9999999999",
  maskPlaceholder: "_"
};

export const trIban: MaskPreset = {
  mask: "TR99 9999 9*** **** **** **** **",
  maskPlaceholder: "_",
  transform: "uppercase"
};

export const trPostal: MaskPreset = {
  inputMode: "numeric",
  autoComplete: "postal-code",
  mask: "99999",
  maskPlaceholder: "_"
};
