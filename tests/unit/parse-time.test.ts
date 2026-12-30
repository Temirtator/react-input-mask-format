import { describe, it, expect } from "vitest";
import {
  parseTime,
  digitsBeforeCaret,
  resolveCaret,
  collapseTrailingSeparator,
} from "../../src/time/parse-time";

describe("parseTime", () => {
  it("has no value or parts when empty", () => {
    expect(parseTime("")).toEqual({
      value: "",
      formattedValue: "",
      complete: false,
      hours: undefined,
      minutes: undefined,
    });
  });
  it("defines hours but not value when only hours are complete", () => {
    expect(parseTime("22")).toEqual({
      value: "",
      formattedValue: "22:",
      complete: false,
      hours: 22,
      minutes: undefined,
    });
  });
  it("sets the canonical value (always ':') only when complete", () => {
    expect(parseTime("2230")).toEqual({
      value: "22:30",
      formattedValue: "22:30",
      complete: true,
      hours: 22,
      minutes: 30,
    });
  });
  it("clamps within the parsed parts", () => {
    expect(parseTime("2999")).toEqual({
      value: "23:59",
      formattedValue: "23:59",
      complete: true,
      hours: 23,
      minutes: 59,
    });
  });
  it("keeps canonical value on ':' even with a custom display separator", () => {
    expect(parseTime("22.30", { separator: "." })).toEqual({
      value: "22:30",
      formattedValue: "22.30",
      complete: true,
      hours: 22,
      minutes: 30,
    });
  });
});

describe("digitsBeforeCaret", () => {
  it("counts digits left of the caret", () => {
    expect(digitsBeforeCaret("22:30", 3)).toBe(2);
    expect(digitsBeforeCaret("22:30", 5)).toBe(4);
  });
});

describe("resolveCaret", () => {
  it("steps past the separator after completed hours", () => {
    const values = parseTime("22");
    expect(resolveCaret(values, 2)).toBe(3);
  });
  it("lands after the last typed digit mid-minutes", () => {
    const values = parseTime("223");
    expect(resolveCaret(values, 3)).toBe(4);
  });
});

describe("collapseTrailingSeparator", () => {
  it("drops the orphaned digit when backspacing over the separator", () => {
    expect(collapseTrailingSeparator("22", "22:", ":")).toBe("2");
  });
  it("does not trigger when the raw value already ends with the separator", () => {
    expect(collapseTrailingSeparator("22:", "22:", ":")).toBe("22:");
  });
  it("does not trigger when the change is not a trailing-separator deletion", () => {
    expect(collapseTrailingSeparator("22:3", "22:30", ":")).toBe("22:3");
  });
  it("supports a custom separator", () => {
    expect(collapseTrailingSeparator("22", "22.", ".")).toBe("2");
  });
  it("drops the digit when one character of a multi-character separator is deleted", () => {
    expect(collapseTrailingSeparator("22 :", "22 : ", " : ")).toBe("2");
    expect(collapseTrailingSeparator("22", "22 : ", " : ")).toBe("2");
  });
  it("does not trigger for an empty separator", () => {
    expect(collapseTrailingSeparator("2", "22", "")).toBe("2");
  });
});

describe("parseTime with seconds", () => {
  it("reports seconds and a value of HH:MM:SS once all six digits are there", () => {
    expect(parseTime("09:30:15", { seconds: true })).toEqual({
      value: "09:30:15", formattedValue: "09:30:15", complete: true, hours: 9, minutes: 30, seconds: 15
    });
    expect(parseTime("09.30.99", { seconds: true, separator: "." })).toEqual({
      value: "09:30:59", formattedValue: "09.30.59", complete: true, hours: 9, minutes: 30, seconds: 59
    });
  });

  it("is not complete without both seconds digits", () => {
    expect(parseTime("09:30", { seconds: true })).toEqual({
      value: "", formattedValue: "09:30:", complete: false, hours: 9, minutes: 30, seconds: undefined
    });
    expect(parseTime("09:30:1", { seconds: true })).toMatchObject({
      value: "", formattedValue: "09:30:1", complete: false, seconds: undefined
    });
  });

  it("has seconds undefined when the option is off", () => {
    const values = parseTime("09:30:15");
    expect(values).toMatchObject({ value: "09:30", formattedValue: "09:30", complete: true });
    expect("seconds" in values).toBe(true);
    expect(values.seconds).toBeUndefined();
  });
});
