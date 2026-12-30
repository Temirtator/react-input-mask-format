import type { MaskPreset } from "./types";

export const usSsn: MaskPreset = {
  inputMode: "numeric",
  mask: "999-99-9999",
  maskPlaceholder: "_"
};

export const usEin: MaskPreset = {
  inputMode: "numeric",
  mask: "99-9999999",
  maskPlaceholder: "_"
};

export const usZip: MaskPreset = {
  inputMode: "numeric",
  autoComplete: "postal-code",
  mask: "99999",
  maskPlaceholder: "_"
};

export const usZipPlus4: MaskPreset = {
  inputMode: "numeric",
  autoComplete: "postal-code",
  mask: "99999-9999",
  maskPlaceholder: "_"
};
