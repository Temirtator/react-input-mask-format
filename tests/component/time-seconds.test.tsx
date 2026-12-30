import React, { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTimeFormat } from "../../src/time/use-time-format";
import type { UseTimeFormatOptions } from "../../src/time/use-time-format";
import type { TimeFormatValues } from "../../src/time/types";
import { TimeFormat } from "../../src/time/time-format";

function HookField(options: UseTimeFormatOptions) {
  const ref = useTimeFormat(options);
  return <input ref={ref} data-testid="t" />;
}

function Controlled({ onValues }: { onValues?: (values: TimeFormatValues) => void }) {
  const [value, setValue] = useState("");
  return (
    <TimeFormat
      seconds
      value={value}
      onValueChange={values => {
        setValue(values.value);
        onValues?.(values);
      }}
      data-testid="t"
    />
  );
}

const fields: Array<[string, (onValues?: (values: TimeFormatValues) => void) => React.ReactElement]> = [
  ["useTimeFormat", onValues => <HookField seconds onValueChange={onValues} />],
  ["TimeFormat", onValues => <Controlled onValues={onValues} />]
];

describe.each(fields)("seconds · %s", (_name, field) => {
  it("types HH:MM:SS with both separators and clamps seconds", async () => {
    const user = userEvent.setup();
    const onValues = vi.fn();
    render(field(onValues));
    const input = screen.getByTestId("t") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("0930");
    expect(input).toHaveValue("09:30:");
    expect(onValues.mock.calls.at(-1)?.[0]).toMatchObject({ value: "", complete: false, seconds: undefined });
    await user.keyboard("7");
    expect(input).toHaveValue("09:30:7");
    await user.keyboard("5");
    expect(input).toHaveValue("09:30:59");
    expect(onValues.mock.calls.at(-1)?.[0]).toEqual({
      value: "09:30:59", formattedValue: "09:30:59", complete: true, hours: 9, minutes: 30, seconds: 59
    });
    await user.keyboard("1");
    expect(input).toHaveValue("09:30:59");
  });

  it("Backspace walks back over both separators", async () => {
    const user = userEvent.setup();
    render(field());
    const input = screen.getByTestId("t") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("093015");
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("09:30:1");
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("09:30:");
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("09:3");
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("09:");
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("0");
  });

  it("Backspace right after the second separator deletes the minute digit before it", async () => {
    const user = userEvent.setup();
    render(field());
    const input = screen.getByTestId("t") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("093015");
    input.setSelectionRange(6, 6);
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("09:31:5");
    expect(input.selectionStart).toBe(4);
  });

  it("Delete right before the second separator deletes the seconds digit after it", async () => {
    const user = userEvent.setup();
    render(field());
    const input = screen.getByTestId("t") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("093015");
    input.setSelectionRange(5, 5);
    await user.keyboard("{Delete}");
    expect(input).toHaveValue("09:30:5");
  });

  it("reads a pasted time with or without separators", async () => {
    const user = userEvent.setup();
    render(field());
    const input = screen.getByTestId("t") as HTMLInputElement;
    await user.click(input);
    await user.paste("093015");
    expect(input).toHaveValue("09:30:15");
    await user.clear(input);
    await user.paste("09:30:15");
    expect(input).toHaveValue("09:30:15");
    await user.clear(input);
    await user.paste("09:30");
    expect(input).toHaveValue("09:30:");
  });
});

describe("seconds · TimeFormat props", () => {
  it("shows HH:MM:SS from a value and a default value", () => {
    const { unmount } = render(<TimeFormat seconds value="09:30:15" onValueChange={() => {}} data-testid="t" />);
    expect(screen.getByTestId("t")).toHaveValue("09:30:15");
    unmount();
    render(<TimeFormat seconds defaultValue="093015" data-testid="t" />);
    expect(screen.getByTestId("t")).toHaveValue("09:30:15");
  });

  it("an HH:MM value in a seconds field waits for the seconds", () => {
    render(<TimeFormat seconds value="09:30" onValueChange={() => {}} data-testid="t" />);
    expect(screen.getByTestId("t")).toHaveValue("09:30:");
  });

  it("an HH:MM:SS value in a field without seconds is cut to HH:MM", () => {
    render(<TimeFormat value="09:30:15" onValueChange={() => {}} data-testid="t" />);
    expect(screen.getByTestId("t")).toHaveValue("09:30");
  });

  it("does not pass the option to the DOM", () => {
    render(<TimeFormat seconds data-testid="t" />);
    expect(screen.getByTestId("t").hasAttribute("seconds")).toBe(false);
  });

  it("re-lays out the shown time when the option is switched", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(<TimeFormat value="09:30" onValueChange={onValueChange} data-testid="t" />);
    rerender(<TimeFormat seconds value="09:30" onValueChange={onValueChange} data-testid="t" />);
    expect(screen.getByTestId("t")).toHaveValue("09:30:");
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ value: "", complete: false }));
    rerender(<TimeFormat value="09:30" onValueChange={onValueChange} data-testid="t" />);
    expect(screen.getByTestId("t")).toHaveValue("09:30");
  });

  it("the hook re-lays out the text when the option is switched", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<HookField seconds />);
    const input = screen.getByTestId("t");
    await user.click(input);
    await user.keyboard("093015");
    rerender(<HookField />);
    expect(input).toHaveValue("09:30");
    rerender(<HookField seconds />);
    expect(input).toHaveValue("09:30:");
  });
});
