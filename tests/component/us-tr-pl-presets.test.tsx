import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InputMask, { useMask } from "../../src/index";
import { usSsn, usZipPlus4, trTckn, trIban, plNip, plIban, plPostal } from "../../src/presets";
import type { MaskPreset } from "../../src/presets";

function HookField({ preset }: { preset: MaskPreset }) {
  const ref = useMask(preset);
  return <input ref={ref} data-testid="in" />;
}

const fields: Array<[string, (preset: MaskPreset) => React.ReactElement]> = [
  ["InputMask", preset => <InputMask {...preset} data-testid="in" />],
  ["useMask", preset => <HookField preset={preset} />]
];

describe.each(fields)("US, TR and PL presets typed key by key · %s", (_name, renderField) => {
  it.each<[string, MaskPreset, string, string]>([
    ["usSsn", usSsn, "123456789", "123-45-6789"],
    ["usZipPlus4", usZipPlus4, "902101234", "90210-1234"],
    ["trTckn skips a leading 0", trTckn, "010000000146", "10000000146"],
    ["trIban", trIban, "330006100519786457841326", "TR33 0006 1005 1978 6457 8413 26"],
    ["trIban with letters in the account", trIban, "3300061005197864578ab326", "TR33 0006 1005 1978 6457 8AB3 26"],
    ["plNip", plNip, "8567346215", "856-734-62-15"],
    ["plIban", plIban, "61109010140000071219812874", "PL61 1090 1014 0000 0712 1981 2874"],
    ["plPostal", plPostal, "00950", "00-950"]
  ])("%s", async (_case, preset, typed, shown) => {
    const user = userEvent.setup();
    render(renderField(preset));
    const input = screen.getByTestId("in") as HTMLInputElement;
    await user.click(input);
    await user.keyboard(typed);
    expect(input.value).toBe(shown);
  });

  it("an IBAN typed with its country letters keeps the prefix once", async () => {
    const user = userEvent.setup();
    render(renderField(plIban));
    const input = screen.getByTestId("in") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("pl61109010140000071219812874");
    expect(input.value).toBe("PL61 1090 1014 0000 0712 1981 2874");
  });

  it("a pasted IBAN with its prefix and spaces is read whole", async () => {
    const user = userEvent.setup();
    render(renderField(trIban));
    const input = screen.getByTestId("in") as HTMLInputElement;
    await user.click(input);
    await user.paste("TR33 0006 1005 1978 6457 8413 26");
    expect(input.value).toBe("TR33 0006 1005 1978 6457 8413 26");
  });
});

describe("US, TR and PL presets pass their hints to the input", () => {
  it("inputMode and autoComplete", () => {
    render(<InputMask {...usZipPlus4} data-testid="in" />);
    const input = screen.getByTestId("in");
    expect(input.getAttribute("inputmode")).toBe("numeric");
    expect(input.getAttribute("autocomplete")).toBe("postal-code");
  });
});
