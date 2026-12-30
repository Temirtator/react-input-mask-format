import { describe, it, expect } from "vitest";
import { formatMask, isMaskComplete, unformatMask } from "../../src/index";
import { kzPhone, iban, vin, ruSnils, detectPhoneCountry } from "../../src/presets";
import { parseDate } from "../../src/date";
import { parseTime } from "../../src/time";
import { parseCardExpiry } from "../../src/card";

describe("complete flags", () => {
  it.each<[string, boolean, string]>([
    ["12.05.2024", true, "2024-05-12"],
    ["31.02.2024", true, ""],
    ["12.05.20", false, ""],
    ["", false, ""]
  ])("date %s", (text, complete, value) => {
    expect(parseDate(text)).toMatchObject({ complete, value });
  });

  it.each<[string, boolean]>([
    ["09:30", true],
    ["09:3", false],
    ["", false]
  ])("time %s", (text, complete) => {
    expect(parseTime(text).complete).toBe(complete);
  });

  it.each<[string, boolean]>([
    ["12/26", true],
    ["12/2", false],
    ["1", false]
  ])("card expiry %s", (text, complete) => {
    expect(parseCardExpiry(text).complete).toBe(complete);
  });
});

describe("isMaskComplete", () => {
  it.each<[string, boolean]>([
    ["+7 (701) 234-56-78", true],
    ["7012345678", true],
    ["+7 (701) 234-56-7_", false],
    ["+7 (7__) ___-__-__", false],
    ["", false]
  ])("kzPhone %s", (value, complete) => {
    expect(isMaskComplete(value, kzPhone)).toBe(complete);
  });

  it("works with a custom placeholder, no placeholder and custom tokens", () => {
    expect(isMaskComplete("12-34", { mask: "99-99", maskPlaceholder: "•" })).toBe(true);
    expect(isMaskComplete("12-3•", { mask: "99-99", maskPlaceholder: "•" })).toBe(false);
    expect(isMaskComplete("12-3", { mask: "99-99", maskPlaceholder: null })).toBe(false);
    expect(isMaskComplete("AF-12", { mask: "##-99", formatChars: { "#": /[A-F]/, "9": /[0-9]/ } })).toBe(true);
    expect(isMaskComplete("KZ86 125K ZT50 0410 0100", iban)).toBe(false);
  });
});

describe("detectPhoneCountry", () => {
  it("returns undefined when nothing matches, like detectCardBrand", () => {
    expect(detectPhoneCountry("12345")).toBeUndefined();
  });
});

describe("formatMask", () => {
  it("formats raw or formatted text the way the field shows it", () => {
    expect(formatMask("7011234567", kzPhone)).toBe("+7 (701) 123-45-67");
    expect(formatMask("+7 (701) 123-45-67", kzPhone)).toBe("+7 (701) 123-45-67");
    expect(formatMask("1205", { mask: "99/99/9999" })).toBe("12/05/____");
    expect(formatMask("1205", { mask: "99/99/9999", maskPlaceholder: null })).toBe("12/05/");
  });

  it("returns an empty string when nothing fills a slot", () => {
    expect(formatMask("", kzPhone)).toBe("");
    expect(formatMask("abc", { mask: "99/99" })).toBe("");
  });
});

describe("unformatMask", () => {
  it("returns the characters typed into the slots", () => {
    expect(unformatMask("12/05/2024", { mask: "99/99/9999" })).toBe("12052024");
    expect(unformatMask("4242 4242 4242 4242", { mask: "9999 9999 9999 9999" })).toBe("4242424242424242");
    expect(unformatMask("123-456-789 01", ruSnils)).toBe("12345678901");
  });

  it("leaves out placeholders and fixed characters, digits of the mask included", () => {
    expect(unformatMask("12/0_/____", { mask: "99/99/9999" })).toBe("120");
    expect(unformatMask("+7 (701) 234-56-78", kzPhone)).toBe("012345678");
    expect(unformatMask("+7 (701) 23_-__-__", kzPhone)).toBe("0123");
    expect(unformatMask("+7 (7__) ___-__-__", kzPhone)).toBe("");
    expect(unformatMask("12-3", { mask: "99-99", maskPlaceholder: null })).toBe("123");
    expect(unformatMask("12-3•", { mask: "99-99", maskPlaceholder: "•" })).toBe("123");
  });

  it("accepts raw text and is the inverse of formatMask", () => {
    expect(unformatMask("7012345678", kzPhone)).toBe("012345678");
    expect(unformatMask("12052024", { mask: "99/99/9999" })).toBe("12052024");
    for (const typed of ["", "1", "1205", "12052024"]) {
      const options = { mask: "99/99/9999" };
      expect(unformatMask(formatMask(typed, options), options)).toBe(typed);
      expect(formatMask(unformatMask(formatMask(typed, options), options), options)).toBe(formatMask(typed, options));
    }
  });

  it("applies the transform and custom tokens", () => {
    expect(unformatMask("wvwzz z1jz3w386752", vin)).toBe("WVWZZZ1JZ3W386752");
    expect(unformatMask("af-12", { mask: "##-99", formatChars: { "#": /[A-F]/, "9": /[0-9]/ }, transform: "uppercase" }))
      .toBe("AF12");
    expect(unformatMask("KZ86 125K ZT50 0410 0100", iban)).toBe("KZ86125KZT5004100100");
  });

  it("returns the text as it is without a mask, and an empty string for nothing", () => {
    expect(unformatMask("abc", { mask: "" })).toBe("abc");
    expect(unformatMask("", kzPhone)).toBe("");
    expect(unformatMask(undefined as unknown as string, kzPhone)).toBe("");
  });
});
