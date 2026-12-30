import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { watchClick } from "../../src/core/click-tracker";

function setup(value: string) {
  const input = document.createElement("input");
  input.value = value;
  document.body.appendChild(input);
  return input;
}

function mouseUp(x: number, y: number) {
  document.dispatchEvent(new MouseEvent("mouseup", { clientX: x, clientY: y }));
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("watchClick", () => {
  it("calls back on a quick click that leaves a caret", () => {
    const input = setup("+7 (777) ___-__-__");
    const onQuickClick = vi.fn(() => false);
    watchClick(input, { clientX: 10, clientY: 10 }, onQuickClick);
    input.focus();
    input.setSelectionRange(3, 3);
    mouseUp(12, 10);
    expect(onQuickClick).toHaveBeenCalledTimes(1);
  });

  it("ignores a click held longer than 300 ms", () => {
    const input = setup("+7 (777) ___-__-__");
    const onQuickClick = vi.fn();
    watchClick(input, { clientX: 10, clientY: 10 }, onQuickClick);
    input.focus();
    input.setSelectionRange(3, 3);
    vi.advanceTimersByTime(301);
    mouseUp(10, 10);
    expect(onQuickClick).not.toHaveBeenCalled();
  });

  it("allows up to 300 ms when the pointer barely moved", () => {
    const input = setup("+7 (777) ___-__-__");
    const onQuickClick = vi.fn();
    watchClick(input, { clientX: 10, clientY: 10 }, onQuickClick);
    input.focus();
    vi.advanceTimersByTime(250);
    mouseUp(14, 10);
    expect(onQuickClick).toHaveBeenCalledTimes(1);
  });

  it("cancels the mouseup when the callback keeps a selection, so Safari does not collapse it", () => {
    const input = setup("+7 (777) ___-__-__");
    watchClick(input, { clientX: 10, clientY: 10 }, () => true);
    input.focus();
    const event = new MouseEvent("mouseup", { clientX: 10, clientY: 10, cancelable: true });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it("leaves the mouseup of a right or middle button alone", () => {
    const input = setup("+7 (777) ___-__-__");
    watchClick(input, { clientX: 10, clientY: 10 }, () => true);
    input.focus();
    const event = new MouseEvent("mouseup", { clientX: 10, clientY: 10, cancelable: true, button: 2 });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("leaves the mouseup alone when the callback sets a caret", () => {
    const input = setup("+7 (777) ___-__-__");
    watchClick(input, { clientX: 10, clientY: 10 }, () => false);
    input.focus();
    const event = new MouseEvent("mouseup", { clientX: 10, clientY: 10, cancelable: true });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("ignores a mouseup when the input did not get focus", () => {
    const input = setup("+7 (777) ___-__-__");
    const onQuickClick = vi.fn(() => false);
    watchClick(input, { clientX: 10, clientY: 10 }, onQuickClick);
    mouseUp(10, 10);
    expect(onQuickClick).not.toHaveBeenCalled();
  });

  it("ignores a drag", () => {
    const input = setup("+7 (777) ___-__-__");
    const onQuickClick = vi.fn(() => false);
    watchClick(input, { clientX: 10, clientY: 10 }, onQuickClick);
    input.focus();
    input.setSelectionRange(3, 3);
    mouseUp(40, 10);
    expect(onQuickClick).not.toHaveBeenCalled();
  });
});
