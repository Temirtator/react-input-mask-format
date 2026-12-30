import React, { useState } from "react";
import { describe, it, expect } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InputMask from "../../src/index";
import { useMask } from "../../src/use-mask";
import type { InputMaskProps, UseMaskOptions } from "../../src/types";

const MESSAGE = "Enter the full number";

function HookField({ options, ...rest }: { options: UseMaskOptions } & React.InputHTMLAttributes<HTMLInputElement>) {
  const ref = useMask(options);
  return <input ref={ref} data-testid="in" {...rest} />;
}

type FieldProps = Pick<InputMaskProps, "mask" | "incompleteMessage" | "alwaysShowMask" | "maskPlaceholder"> &
  Pick<InputMaskProps, "required" | "defaultValue">;

const fields: Array<[string, (props: FieldProps) => React.ReactElement]> = [
  ["InputMask", props => <InputMask data-testid="in" {...props} />],
  [
    "useMask",
    ({ required, defaultValue, ...options }) => (
      <HookField options={options} required={required} defaultValue={defaultValue} />
    )
  ]
];

function field(): HTMLInputElement {
  return screen.getByTestId("in") as HTMLInputElement;
}

const nextFrame = () => act(() => new Promise<void>(resolve => setTimeout(resolve, 60)));

describe.each(fields)("incompleteMessage · %s", (_name, renderField) => {
  it("is invalid while the mask is partly filled and valid once it is complete", async () => {
    const user = userEvent.setup();
    render(renderField({ mask: "99-99", incompleteMessage: MESSAGE }));
    const input = field();
    expect(input.validity.valid).toBe(true);
    await user.click(input);
    expect(input.validity.valid).toBe(true);
    await user.keyboard("12");
    expect(input.value).toBe("12-__");
    expect(input.validity.customError).toBe(true);
    expect(input.validationMessage).toBe(MESSAGE);
    expect(input.checkValidity()).toBe(false);
    await user.keyboard("34");
    expect(input.value).toBe("12-34");
    expect(input.validity.valid).toBe(true);
    await user.keyboard("{Backspace}");
    expect(input.validity.customError).toBe(true);
  });

  it("an empty field is valid unless it is required", async () => {
    const user = userEvent.setup();
    const { unmount } = render(renderField({ mask: "99-99", incompleteMessage: MESSAGE, alwaysShowMask: true }));
    expect(field().value).toBe("__-__");
    expect(field().validity.valid).toBe(true);
    unmount();

    render(renderField({ mask: "99-99", incompleteMessage: MESSAGE, alwaysShowMask: true, required: true }));
    const input = field();
    expect(input.value).toBe("__-__");
    expect(input.validity.valueMissing).toBe(false);
    expect(input.validity.customError).toBe(true);
    await user.click(input);
    await user.keyboard("1234");
    expect(input.validity.valid).toBe(true);
  });

  it("a required field with a prefix is invalid while only the prefix is shown", async () => {
    const user = userEvent.setup();
    render(renderField({ mask: "+7 (999) 999-99-99", incompleteMessage: MESSAGE, required: true }));
    const input = field();
    expect(input.validity.valid).toBe(false);
    await user.click(input);
    expect(input.value).toBe("+7 (___) ___-__-__");
    expect(input.validationMessage).toBe(MESSAGE);
    await user.tab();
    expect(input.value).toBe("");
    expect(input.validity.valid).toBe(false);
  });

  it("reads a default value", () => {
    const { unmount } = render(renderField({ mask: "99-99", incompleteMessage: MESSAGE, defaultValue: "12" }));
    expect(field().validity.customError).toBe(true);
    unmount();
    render(renderField({ mask: "99-99", incompleteMessage: MESSAGE, defaultValue: "1234" }));
    expect(field().validity.valid).toBe(true);
  });

  it("works without a placeholder", async () => {
    const user = userEvent.setup();
    render(renderField({ mask: "99-99", incompleteMessage: MESSAGE, maskPlaceholder: null }));
    const input = field();
    await user.click(input);
    await user.keyboard("123");
    expect(input.value).toBe("12-3");
    expect(input.validity.customError).toBe(true);
    await user.keyboard("4");
    expect(input.validity.valid).toBe(true);
  });

  it("does not touch a validity set by the app when the option is not used", async () => {
    const user = userEvent.setup();
    render(renderField({ mask: "99-99" }));
    const input = field();
    input.setCustomValidity("taken");
    await user.click(input);
    await user.keyboard("12");
    await user.tab();
    expect(input.validationMessage).toBe("taken");
  });

  it("clears its message when the option or the mask is removed", async () => {
    const user = userEvent.setup();
    const { rerender } = render(renderField({ mask: "99-99", incompleteMessage: MESSAGE }));
    const input = field();
    await user.click(input);
    await user.keyboard("12");
    expect(input.validity.customError).toBe(true);
    rerender(renderField({ mask: "99-99" }));
    expect(input.validity.valid).toBe(true);
    rerender(renderField({ mask: "99-99", incompleteMessage: MESSAGE }));
    expect(input.validity.customError).toBe(true);
    rerender(renderField({ mask: "", incompleteMessage: MESSAGE }));
    expect(input.validity.valid).toBe(true);
  });

  it("follows a form reset", async () => {
    const user = userEvent.setup();
    render(<form data-testid="form">{renderField({ mask: "99-99", incompleteMessage: MESSAGE })}</form>);
    const input = field();
    await user.click(input);
    await nextFrame();
    await user.keyboard("12");
    await user.tab();
    expect(input.validity.customError).toBe(true);
    act(() => (screen.getByTestId("form") as HTMLFormElement).reset());
    await nextFrame();
    expect(input.value).toBe("");
    expect(input.validity.valid).toBe(true);
    expect((screen.getByTestId("form") as HTMLFormElement).checkValidity()).toBe(true);
  });
});

describe.each(fields)("incompleteMessage review · %s", (_name, renderField) => {
  it("a value with a hole before the last slot is not complete", async () => {
    const user = userEvent.setup();
    render(renderField({ mask: "99/99/9999", incompleteMessage: MESSAGE }));
    const input = field();
    await user.click(input);
    await user.keyboard("12122020");
    expect(input.validity.valid).toBe(true);
    input.setSelectionRange(1, 1);
    await user.keyboard("{Backspace}");
    expect(input.value).toBe("_2/12/2020");
    expect(input.validity.customError).toBe(true);
  });

  it("is checked again after a reset of a field that was valid", async () => {
    const user = userEvent.setup();
    render(
      <form data-testid="form">
        {renderField({ mask: "99/99", incompleteMessage: MESSAGE, alwaysShowMask: true, required: true })}
      </form>
    );
    const input = field();
    await user.click(input);
    await nextFrame();
    await user.keyboard("1234");
    expect(input.validity.valid).toBe(true);
    act(() => (screen.getByTestId("form") as HTMLFormElement).reset());
    await nextFrame();
    expect(input.validity.customError).toBe(true);
  });

  it("is checked again after a reset to a partial default value", async () => {
    const user = userEvent.setup();
    render(
      <form data-testid="form">
        {renderField({ mask: "99/99", incompleteMessage: MESSAGE, defaultValue: "12/3" })}
      </form>
    );
    const input = field();
    await user.click(input);
    await nextFrame();
    await user.keyboard("{End}4");
    expect(input.value).toBe("12/34");
    expect(input.validity.valid).toBe(true);
    act(() => (screen.getByTestId("form") as HTMLFormElement).reset());
    await nextFrame();
    expect(input.validity.customError).toBe(true);
  });

  it("adds one reset listener per form, however often the field turns invalid", async () => {
    const user = userEvent.setup();
    render(<form data-testid="form">{renderField({ mask: "99/99", incompleteMessage: MESSAGE })}</form>);
    const form = screen.getByTestId("form") as HTMLFormElement;
    const added: string[] = [];
    const add = form.addEventListener.bind(form);
    form.addEventListener = ((type: string, ...rest: unknown[]) => {
      added.push(type);
      return (add as (...args: unknown[]) => void)(type, ...rest);
    }) as typeof form.addEventListener;
    const input = field();
    await user.click(input);
    for (let i = 0; i < 5; i++) {
      await user.keyboard("1{Backspace}");
    }
    expect(added.filter(type => type === "reset").length).toBeLessThanOrEqual(1);
  });
});

describe("incompleteMessage review · InputMask without the option", () => {
  it("does not throw when the mask is removed and the child stops rendering an input", () => {
    const Field = React.forwardRef<HTMLDivElement, { editing: boolean } & React.InputHTMLAttributes<HTMLInputElement>>(
      ({ editing, ...rest }, ref) => (
        <div ref={ref}>{editing ? <input {...rest} /> : <span>{String(rest.value ?? "")}</span>}</div>
      )
    );
    const ui = (editing: boolean) => (
      <InputMask mask={editing ? "99/99" : undefined} value="12/34" onChange={() => {}}>
        <Field editing={editing} />
      </InputMask>
    );
    const { rerender } = render(ui(true));
    expect(() => rerender(ui(false))).not.toThrow();
  });
});

describe("incompleteMessage · controlled InputMask", () => {
  it("follows a value set from outside", () => {
    function Controlled() {
      const [value, setValue] = useState("12");
      return (
        <>
          <InputMask
            data-testid="in" mask="99-99" incompleteMessage={MESSAGE} value={value}
            onChange={e => setValue(e.target.value)}
          />
          <button onClick={() => setValue("1234")}>fill</button>
          <button onClick={() => setValue("")}>clear</button>
        </>
      );
    }
    render(<Controlled />);
    const input = field();
    expect(input.validity.customError).toBe(true);
    act(() => screen.getByText("fill").click());
    expect(input.value).toBe("12-34");
    expect(input.validity.valid).toBe(true);
    act(() => screen.getByText("clear").click());
    expect(input.validity.valid).toBe(true);
  });

  it("is not passed to the DOM", () => {
    render(<InputMask data-testid="in" mask="99-99" incompleteMessage={MESSAGE} />);
    expect(field().getAttribute("incompletemessage")).toBeNull();
  });
});
