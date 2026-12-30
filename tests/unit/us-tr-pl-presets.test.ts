import { describe, it, expect } from "vitest";
import { formatMask, isMaskComplete } from "../../src/index";
import {
  usSsn, usEin, usZip, usZipPlus4, trTckn, trVkn, trIban, trPostal, plPesel, plNip, plRegon, plIban, plPostal
} from "../../src/presets";
import type { MaskPreset } from "../../src/presets";

describe("United States, Turkey and Poland presets format their sample values", () => {
  it.each<[string, MaskPreset, string, string]>([
    ["usSsn", usSsn, "123456789", "123-45-6789"],
    ["usSsn formatted", usSsn, "123-45-6789", "123-45-6789"],
    ["usEin", usEin, "123456789", "12-3456789"],
    ["usZip", usZip, "90210", "90210"],
    ["usZipPlus4", usZipPlus4, "902101234", "90210-1234"],
    ["trTckn", trTckn, "10000000146", "10000000146"],
    ["trVkn", trVkn, "4540536920", "4540536920"],
    ["trIban", trIban, "TR330006100519786457841326", "TR33 0006 1005 1978 6457 8413 26"],
    ["trIban without the prefix", trIban, "330006100519786457841326", "TR33 0006 1005 1978 6457 8413 26"],
    ["trIban lower case", trIban, "tr33 0006 1005 1978 6457 8413 26", "TR33 0006 1005 1978 6457 8413 26"],
    ["trPostal", trPostal, "34000", "34000"],
    ["plPesel", plPesel, "44051401359", "44051401359"],
    ["plNip", plNip, "8567346215", "856-734-62-15"],
    ["plNip formatted", plNip, "856-734-62-15", "856-734-62-15"],
    ["plRegon", plRegon, "192598184", "192598184"],
    ["plIban", plIban, "PL61109010140000071219812874", "PL61 1090 1014 0000 0712 1981 2874"],
    ["plIban without the prefix", plIban, "61109010140000071219812874", "PL61 1090 1014 0000 0712 1981 2874"],
    ["plPostal", plPostal, "00950", "00-950"]
  ])("%s", (_name, preset, raw, shown) => {
    expect(formatMask(raw, preset)).toBe(shown);
    expect(isMaskComplete(shown, preset)).toBe(true);
  });

  it("partial values keep placeholders", () => {
    expect(formatMask("12345", usSsn)).toBe("123-45-____");
    expect(formatMask("856734", plNip)).toBe("856-734-__-__");
    expect(formatMask("3300", trIban)).toBe("TR33 00__ ____ ____ ____ ____ __");
  });

  it("trTckn does not take 0 as the first digit", () => {
    expect(formatMask("0", trTckn)).toBe("");
    expect(formatMask("1", trTckn)).toBe("1__________");
  });

  it("trIban takes letters only in the account part", () => {
    expect(formatMask("TR33000610051978645784AB26", trIban)).toBe("TR33 0006 1005 1978 6457 84AB 26");
    expect(formatMask("TR33A", trIban)).toBe("TR33 ____ ____ ____ ____ ____ __");
  });

  it("carries keyboard and autofill hints", () => {
    for (const preset of [usSsn, usEin, trTckn, trVkn, plPesel, plNip, plRegon, plIban]) {
      expect(preset.inputMode).toBe("numeric");
    }
    for (const preset of [usZip, usZipPlus4, trPostal, plPostal]) {
      expect(preset).toMatchObject({ inputMode: "numeric", autoComplete: "postal-code" });
    }
    expect(trIban.inputMode).toBeUndefined();
  });
});
