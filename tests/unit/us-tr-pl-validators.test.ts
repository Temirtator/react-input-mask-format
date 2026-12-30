import { describe, it, expect } from "vitest";
import {
  isValidUsSsn, isValidTrTckn, isValidTrVkn, isValidTrIban, isValidPlPesel, isValidPlNip, isValidPlRegon,
  isValidPlIban
} from "../../src/validators";

const sum = (digits: string, weights: number[]): number =>
  weights.reduce((total, weight, i) => total + weight * Number(digits[i]), 0);

describe("isValidUsSsn", () => {
  it.each(["123-45-6789", "123456789", "123 45 6789", " 219-09-9999 ", "899-99-9999", "665-01-0001", "667-01-0001"])(
    "accepts %s",
    value => expect(isValidUsSsn(value)).toBe(true)
  );

  it.each([
    ["000-45-6789", "area 000"],
    ["666-45-6789", "area 666"],
    ["900-45-6789", "area 900"],
    ["999-45-6789", "area 999"],
    ["123-00-6789", "group 00"],
    ["123-45-0000", "serial 0000"],
    ["123-45-678", "too short"],
    ["123-45-67890", "too long"],
    ["12-345-6789", "wrong grouping"],
    ["123-45-678_", "placeholder"],
    ["123-45-678a", "letter"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidUsSsn(value)).toBe(false));

  it("rejects a missing value", () => {
    expect(isValidUsSsn(undefined as unknown as string)).toBe(false);
  });
});

describe("isValidTrTckn", () => {
  it("matches a hand calculation for 10000000146", () => {
    const odd = 1 + 0 + 0 + 0 + 1;
    const even = 0 + 0 + 0 + 0;
    const tenth = (odd * 7 - even) % 10;
    expect([tenth, (odd + even + tenth) % 10]).toEqual([4, 6]);
  });

  it.each(["10000000146", "17291716060", " 17291716060 ", "1729 1716 060"])("accepts %s", value =>
    expect(isValidTrTckn(value)).toBe(true)
  );

  it("hand calculation for 17291716060", () => {
    const odd = 1 + 2 + 1 + 1 + 0;
    const even = 7 + 9 + 7 + 6;
    const tenth = (((odd * 7 - even) % 10) + 10) % 10;
    expect([odd, even, tenth, (odd + even + tenth) % 10]).toEqual([5, 29, 6, 0]);
  });

  it.each([
    ["17291716050", "wrong tenth digit"],
    ["17291716061", "wrong eleventh digit"],
    ["07291716060", "starts with 0"],
    ["1729171606", "10 digits"],
    ["172917160600", "12 digits"],
    ["1729171606_", "placeholder"],
    ["1729171606a", "letter"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidTrTckn(value)).toBe(false));

  it("handles a negative difference before the modulo", () => {
    const odd = 1 + 0 + 0 + 0 + 0;
    const even = 9 + 9 + 9 + 9;
    expect(odd * 7 - even).toBe(-29);
    const tenth = (((odd * 7 - even) % 10) + 10) % 10;
    expect([tenth, (odd + even + tenth) % 10]).toEqual([1, 8]);
    expect(isValidTrTckn("19090909018")).toBe(true);
    expect(isValidTrTckn("19090909098")).toBe(false);
  });
});

describe("isValidTrVkn", () => {
  it.each(["4540536920", "1234567890", " 4540536920 ", "454 053 6920"])("accepts %s", value =>
    expect(isValidTrVkn(value)).toBe(true)
  );

  it("matches a hand calculation for 1234567890", () => {
    const steps = [
      [1, 9, 512], [2, 8, 256], [3, 7, 128], [4, 6, 64], [5, 5, 32], [6, 4, 16], [7, 3, 8], [8, 2, 4], [9, 1, 2]
    ].map(([digit, shift, power]) => {
      const shifted = (digit + shift) % 10;
      return shifted ? (shifted * power) % 9 || 9 : 0;
    });
    expect(steps).toEqual([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    expect((10 - (steps.reduce((a, b) => a + b, 0) % 10)) % 10).toBe(0);
  });

  it("matches a hand calculation for 4540536920", () => {
    const steps = [
      [4, 9, 512], [5, 8, 256], [4, 7, 128], [0, 6, 64], [5, 5, 32], [3, 4, 16], [6, 3, 8], [9, 2, 4], [2, 1, 2]
    ].map(([digit, shift, power]) => {
      const shifted = (digit + shift) % 10;
      return shifted ? (shifted * power) % 9 || 9 : 0;
    });
    expect(steps).toEqual([6, 3, 2, 6, 0, 4, 9, 4, 6]);
    expect((10 - (steps.reduce((a, b) => a + b, 0) % 10)) % 10).toBe(0);
  });

  it.each([
    ["4540536921", "wrong check digit"],
    ["4540536929", "wrong check digit"],
    ["454053692", "9 digits"],
    ["45405369200", "11 digits"],
    ["454053692_", "placeholder"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidTrVkn(value)).toBe(false));
});

describe("isValidTrIban", () => {
  it.each(["TR33 0006 1005 1978 6457 8413 26", "TR330006100519786457841326", "tr33 0006 1005 1978 6457 8413 26"])(
    "accepts %s",
    value => expect(isValidTrIban(value)).toBe(true)
  );

  it.each([
    ["TR34 0006 1005 1978 6457 8413 26", "wrong check digits"],
    ["TR33 0006 1005 1978 6457 8413 2", "too short"],
    ["TR33 0006 1005 1978 6457 8413 260", "too long"],
    ["TR33 0006 1105 1978 6457 8413 26", "reserved digit is not 0"],
    ["GB82 WEST 1234 5698 7654 32", "another country"],
    ["TR33 0006 1005 1978 6457 8413 __", "placeholders"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidTrIban(value)).toBe(false));
});

describe("isValidPlPesel", () => {
  it.each(["44051401359", "02070803628", " 44051401359 ", "02270812350"])("accepts %s", value =>
    expect(isValidPlPesel(value)).toBe(true)
  );

  it("matches a hand calculation for 44051401359", () => {
    const total = 4 * 1 + 4 * 3 + 0 * 7 + 5 * 9 + 1 * 1 + 4 * 3 + 0 * 7 + 1 * 9 + 3 * 1 + 5 * 3;
    expect(total).toBe(101);
    expect(sum("4405140135", [1, 3, 7, 9, 1, 3, 7, 9, 1, 3])).toBe(total);
    expect((10 - (total % 10)) % 10).toBe(9);
  });

  it("reads the century from the month: 2002-07-08 is month 27", () => {
    const total = sum("0227081235", [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]);
    expect(total).toBe(0 + 6 + 14 + 63 + 0 + 24 + 7 + 18 + 3 + 15);
    expect((10 - (total % 10)) % 10).toBe(0);
  });

  it.each([
    ["44051401358", "wrong check digit"],
    ["12345678903", "right check digit, month 34 is February 2100 plus 12"],
    ["44023001354", "30 February"],
    ["44130101350", "month 13"],
    ["44050001351", "day 00"],
    ["4405140135", "10 digits"],
    ["440514013590", "12 digits"],
    ["4405140135_", "placeholder"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidPlPesel(value)).toBe(false));

  it("a leap day needs a leap year", () => {
    const leap = "0422290000";
    const plain = "0122290000";
    const digit = (body: string): number => (10 - (sum(body, [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]) % 10)) % 10;
    expect(isValidPlPesel(leap + digit(leap))).toBe(true);
    expect(isValidPlPesel(plain + digit(plain))).toBe(false);
  });
});

describe("isValidPlNip", () => {
  it.each(["8567346215", "856-734-62-15", "856 734 62 15", "856-73-46-215", "1234563218", "5261040828"])(
    "accepts %s",
    value => expect(isValidPlNip(value)).toBe(true)
  );

  it("matches a hand calculation for 8567346215", () => {
    const total = 8 * 6 + 5 * 5 + 6 * 7 + 7 * 2 + 3 * 3 + 4 * 4 + 6 * 5 + 2 * 6 + 1 * 7;
    expect(total).toBe(203);
    expect(total % 11).toBe(5);
  });

  it.each([
    ["8567346216", "wrong check digit"],
    ["1234567890", "remainder 10 has no check digit"],
    ["856734621", "9 digits"],
    ["85673462150", "11 digits"],
    ["PL8567346215", "prefix"],
    ["856-734-62-1_", "placeholder"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidPlNip(value)).toBe(false));

  it("1234567890 leaves the remainder 10", () => {
    expect(sum("123456789", [6, 5, 7, 2, 3, 4, 5, 6, 7]) % 11).toBe(10);
  });
});

describe("isValidPlRegon", () => {
  it.each(["192598184", "123456785", "12345678512347", " 192598184 "])("accepts %s", value =>
    expect(isValidPlRegon(value)).toBe(true)
  );

  it("matches a hand calculation for 192598184 and 123456785", () => {
    const first = 1 * 8 + 9 * 9 + 2 * 2 + 5 * 3 + 9 * 4 + 8 * 5 + 1 * 6 + 8 * 7;
    expect([first, first % 11]).toEqual([246, 4]);
    const second = 1 * 8 + 2 * 9 + 3 * 2 + 4 * 3 + 5 * 4 + 6 * 5 + 7 * 6 + 8 * 7;
    expect([second, second % 11]).toEqual([192, 5]);
  });

  it("matches a hand calculation for the 14-digit 12345678512347", () => {
    const total = sum("1234567851234", [2, 4, 8, 5, 0, 9, 7, 3, 6, 1, 2, 4, 8]);
    expect(total).toBe(2 + 8 + 24 + 20 + 0 + 54 + 49 + 24 + 30 + 1 + 4 + 12 + 32);
    expect((total % 11) % 10).toBe(7);
  });

  it("a remainder of 10 gives the check digit 0", () => {
    const total = 1 * 8 + 0 * 9 + 0 * 2 + 0 * 3 + 0 * 4 + 0 * 5 + 0 * 6 + 5 * 7;
    expect(total % 11).toBe(10);
    expect(isValidPlRegon("100000050")).toBe(true);
    expect(isValidPlRegon("100000051")).toBe(false);
  });

  it.each([
    ["192598183", "wrong check digit"],
    ["12345678512348", "wrong last digit of the long form"],
    ["12345678612347", "wrong ninth digit of the long form"],
    ["19259818", "8 digits"],
    ["1925981840", "10 digits"],
    ["19259818_", "placeholder"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidPlRegon(value)).toBe(false));
});

describe("isValidPlIban", () => {
  it.each(["PL61 1090 1014 0000 0712 1981 2874", "PL61109010140000071219812874", "pl61109010140000071219812874"])(
    "accepts %s",
    value => expect(isValidPlIban(value)).toBe(true)
  );

  it.each([
    ["PL62 1090 1014 0000 0712 1981 2874", "wrong check digits"],
    ["PL61 1090 1014 0000 0712 1981 287", "too short"],
    ["PL61 1090 1014 0000 0712 1981 28740", "too long"],
    ["PL61 1090 1014 0000 0712 1981 287A", "letter in the account"],
    ["TR33 0006 1005 1978 6457 8413 26", "another country"],
    ["", "empty"]
  ])("rejects %s (%s)", value => expect(isValidPlIban(value)).toBe(false));
});
