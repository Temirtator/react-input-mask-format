import { describe, it, expect } from "vitest";
import { detectPhoneCountry, phonePresets, kzPhone, ruPhone, uzPhone, tmPhone, usPhone, caPhone, dkPhone } from "../../src/presets";

describe("detectPhoneCountry", () => {
  it.each([
    ["+7 701 234 56 78", "KZ"],
    ["+7 (777) 123-45-67", "KZ"],
    ["+7 612 345 67 89", "KZ"],
    ["+7 912 345-67-89", "RU"],
    ["+74951234567", "RU"],
    ["+998 90 123 45 67", "UZ"],
    ["+996 555 12 34 56", "KG"],
    ["+375 29 123-45-67", "BY"],
    ["+992 93 123 4567", "TJ"],
    ["+374 91 123456", "AM"],
    ["+994 50 123 45 67", "AZ"],
    ["+995 555 12 34 56", "GE"],
    ["+373 69 123 456", "MD"],
    ["+380 67 123 45 67", "UA"],
    ["+993 65 123456", "TM"],
    ["00998901234567", "UZ"],
    ["+76", "KZ"],
    ["+77", "KZ"],
    ["+79", "RU"],
    ["  +380671234567", "UA"],
    ["+1 202 555 0143", "US"],
    ["+1 (416) 555-0143", "US"],
    ["001 202 555 0143", "US"],
    ["+90 532 123 45 67", "TR"],
    ["+91 98765 43210", "IN"],
    ["+48 512 345 678", "PL"],
    ["+33 6 12 34 56 78", "FR"],
    ["+34 612 34 56 78", "ES"],
    ["+41 78 123 45 67", "CH"],
    ["+351 912 345 678", "PT"],
    ["+420 601 123 456", "CZ"],
    ["+45 32 12 34 56", "DK"],
    ["+905", "TR"],
    ["+12", "US"]
  ])("%s → %s", (value, country) => {
    expect(detectPhoneCountry(value)).toBe(country);
  });

  it.each([
    "+7",
    "+99",
    "+998",
    "+1",
    "+9",
    "+90",
    "+35",
    "+351",
    "+42",
    "+49 30 123456",
    "+44 7400 123456",
    "+358 40 1234567",
    "+421 901 123 456",
    "12025550143",
    "87012345678",
    "77012345678",
    "998901234567",
    "",
    "phone: +77012345678"
  ])("does not guess from %s", value => {
    expect(detectPhoneCountry(value)).toBeUndefined();
  });

  it.each([null, undefined])("handles %s", value => {
    expect(detectPhoneCountry(value as unknown as string)).toBeUndefined();
  });
});

describe("phonePresets", () => {
  it("maps ISO codes to the phone presets", () => {
    expect(phonePresets.KZ).toBe(kzPhone);
    expect(phonePresets.RU).toBe(ruPhone);
    expect(phonePresets.UZ).toBe(uzPhone);
    expect(phonePresets.TM).toBe(tmPhone);
    expect(phonePresets.US).toBe(usPhone);
    expect(phonePresets.CA).toBe(caPhone);
    expect(phonePresets.DK).toBe(dkPhone);
    expect(Object.keys(phonePresets)).toHaveLength(23);
  });
});
