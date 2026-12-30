import { describe, it, expect } from "vitest";
import { formatTime } from "../../src/time/format-time";

describe("formatTime", () => {
  it("returns empty for empty input", () => {
    expect(formatTime("")).toBe("");
  });
  it("shows a lone first digit unclamped", () => {
    expect(formatTime("9")).toBe("9");
  });
  it("appends the separator once hours are complete", () => {
    expect(formatTime("22")).toBe("22:");
  });
  it("clamps a completed hours pair to 23", () => {
    expect(formatTime("29")).toBe("23:");
    expect(formatTime("99")).toBe("23:");
  });
  it("keeps a partial minute digit unclamped", () => {
    expect(formatTime("223")).toBe("22:3");
  });
  it("clamps a completed minutes pair to 59", () => {
    expect(formatTime("2299")).toBe("22:59");
  });
  it("drops digits past four", () => {
    expect(formatTime("223045")).toBe("22:30");
  });
  it("strips non-digits from the raw input", () => {
    expect(formatTime("22:30")).toBe("22:30");
  });
  it("normalizes a numeric input left-anchored, not as HH:MM", () => {
    expect(formatTime(930)).toBe("23:0");
  });
  it("honors a custom separator", () => {
    expect(formatTime("2230", { separator: "." })).toBe("22.30");
  });
});

describe("formatTime with seconds", () => {
  const seconds = { seconds: true };

  it("lays out HH:MM:SS and clamps each complete pair", () => {
    expect(formatTime("093015", seconds)).toBe("09:30:15");
    expect(formatTime("299999", seconds)).toBe("23:59:59");
    expect(formatTime("9:30:15", seconds)).toBe("23:01:5");
    expect(formatTime("09:30:15:99", seconds)).toBe("09:30:15");
    expect(formatTime(93015, seconds)).toBe("23:01:5");
  });

  it("shows a separator after complete minutes and keeps a single seconds digit", () => {
    expect(formatTime("", seconds)).toBe("");
    expect(formatTime("0", seconds)).toBe("0");
    expect(formatTime("09", seconds)).toBe("09:");
    expect(formatTime("093", seconds)).toBe("09:3");
    expect(formatTime("09:30", seconds)).toBe("09:30:");
    expect(formatTime("09307", seconds)).toBe("09:30:7");
  });

  it("uses the separator option and reads other digit scripts", () => {
    expect(formatTime("093015", { seconds: true, separator: "." })).toBe("09.30.15");
    expect(formatTime("٠٩٣٠١٥", seconds)).toBe("09:30:15");
  });

  it("cuts seconds when the option is off", () => {
    expect(formatTime("09:30:15")).toBe("09:30");
    expect(formatTime("09:30:15", { seconds: false })).toBe("09:30");
  });
});
