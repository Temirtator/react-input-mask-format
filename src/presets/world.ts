import type { MaskPreset } from "./types";

const DIGIT = /[0-9]/;
const NOT_ZERO = /[1-9]/;
const FROM_TWO = /[2-9]/;

function phone(prefix: string, first: RegExp, rest: string): MaskPreset {
  return {
    inputMode: "tel",
    autoComplete: "tel",
    mask: [...prefix, first, ...[...rest].map(character => (character === "9" ? DIGIT : character))],
    maskPlaceholder: "_"
  };
}

export const usPhone: MaskPreset = /* @__PURE__ */ phone("+1 (", FROM_TWO, "99) 999-9999");

export const caPhone: MaskPreset = usPhone;

export const trPhone: MaskPreset = /* @__PURE__ */ phone("+90 (", NOT_ZERO, "99) 999 99 99");

export const plPhone: MaskPreset = /* @__PURE__ */ phone("+48 ", NOT_ZERO, "99 999 999");

export const frPhone: MaskPreset = /* @__PURE__ */ phone("+33 ", NOT_ZERO, " 99 99 99 99");

export const esPhone: MaskPreset = /* @__PURE__ */ phone("+34 ", /[4-9]/, "99 99 99 99");

export const inPhone: MaskPreset = /* @__PURE__ */ phone("+91 ", FROM_TWO, "9999 99999");

export const chPhone: MaskPreset = /* @__PURE__ */ phone("+41 ", FROM_TWO, "9 999 99 99");

export const ptPhone: MaskPreset = /* @__PURE__ */ phone("+351 ", NOT_ZERO, "99 999 999");

export const czPhone: MaskPreset = /* @__PURE__ */ phone("+420 ", NOT_ZERO, "99 999 999");

export const dkPhone: MaskPreset = /* @__PURE__ */ phone("+45 ", FROM_TWO, "9 99 99 99");
