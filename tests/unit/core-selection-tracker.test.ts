import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createSelectionTracker } from "../../src/core/selection-tracker";

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

let input: HTMLInputElement;
beforeEach(() => {
  input = document.createElement("input");
  input.value = "12/34";
  document.body.appendChild(input);
});
afterEach(() => {
  input.remove();
});

describe("createSelectionTracker", () => {
  it("starts with a null selection", () => {
    const tracker = createSelectionTracker(() => input);
    expect(tracker.getLast()).toEqual({ start: null, end: null });
  });

  it("observes the selection on the frame after start", async () => {
    const tracker = createSelectionTracker(() => input);
    input.focus();
    tracker.start();
    input.setSelectionRange(1, 3);
    await nextFrame();
    await nextFrame();
    expect(tracker.getLast()).toMatchObject({ start: 1, end: 3 });
    tracker.stop();
  });

  it("stops observing after stop", async () => {
    const tracker = createSelectionTracker(() => input);
    input.focus();
    tracker.start();
    input.setSelectionRange(1, 1);
    await nextFrame();
    await nextFrame();
    tracker.stop();
    input.setSelectionRange(4, 4);
    await nextFrame();
    await nextFrame();
    expect(tracker.getLast()).toMatchObject({ start: 1, end: 1 });
  });

  it("start is idempotent", async () => {
    const tracker = createSelectionTracker(() => input);
    const spy = vi.spyOn(window, "requestAnimationFrame");
    input.focus();
    tracker.start();
    tracker.start();
    const calls = spy.mock.calls.length;
    expect(calls).toBe(1);
    tracker.stop();
    spy.mockRestore();
  });

  it("set applies the selection and stores the actual one", () => {
    const tracker = createSelectionTracker(() => input);
    input.focus();
    tracker.set({ start: 2, end: 99 });
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(5);
    expect(tracker.getLast()).toMatchObject({ start: 2, end: 5 });
  });

  it("set is a no-op on an unfocused input (Safari focuses the input on selection change, #154)", () => {
    const tracker = createSelectionTracker(() => input);
    const spy = vi.spyOn(input, "setSelectionRange");
    tracker.set({ start: 1, end: 1 });
    expect(spy).not.toHaveBeenCalled();
    expect(tracker.getLast()).toEqual({ start: null, end: null });
  });

  it("does not throw when the input is gone", async () => {
    let current: HTMLInputElement | null = input;
    const tracker = createSelectionTracker(() => current);
    input.focus();
    tracker.start();
    current = null;
    await nextFrame();
    await nextFrame();
    expect(() => tracker.getLast()).not.toThrow();
    tracker.stop();
  });

  it("schedules no frames while a focused field is idle", async () => {
    const tracker = createSelectionTracker(() => input);
    input.focus();
    tracker.start();
    await nextFrame();
    const spy = vi.spyOn(window, "requestAnimationFrame");
    await new Promise(resolve => setTimeout(resolve, 80));
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
    tracker.stop();
  });

  it.each(["keydown", "keyup", "mouseup", "select", "beforeinput", "selectionchange"])(
    "reads the selection on %s",
    async type => {
      const tracker = createSelectionTracker(() => input);
      input.focus();
      tracker.start();
      await nextFrame();
      Object.defineProperty(input, "selectionStart", { configurable: true, get: () => 2 });
      Object.defineProperty(input, "selectionEnd", { configurable: true, get: () => 4 });
      expect(tracker.getLast()).not.toMatchObject({ start: 2, end: 4 });
      input.dispatchEvent(new Event(type));
      expect(tracker.getLast()).toMatchObject({ start: 2, end: 4 });
      tracker.stop();
    }
  );

  it("reads the selection on a selectionchange of the document", async () => {
    const tracker = createSelectionTracker(() => input);
    input.focus();
    tracker.start();
    await nextFrame();
    Object.defineProperty(input, "selectionStart", { configurable: true, get: () => 1 });
    Object.defineProperty(input, "selectionEnd", { configurable: true, get: () => 5 });
    document.dispatchEvent(new Event("selectionchange"));
    expect(tracker.getLast()).toMatchObject({ start: 1, end: 5 });
    tracker.stop();
  });

  it("removes its listeners on stop", async () => {
    const tracker = createSelectionTracker(() => input);
    input.focus();
    tracker.start();
    await nextFrame();
    const before = tracker.getLast();
    tracker.stop();
    Object.defineProperty(input, "selectionStart", { configurable: true, get: () => 3 });
    Object.defineProperty(input, "selectionEnd", { configurable: true, get: () => 3 });
    input.dispatchEvent(new Event("keyup"));
    document.dispatchEvent(new Event("selectionchange"));
    await nextFrame();
    expect(tracker.getLast()).toEqual(before);
  });

  it("moves its listeners when the input changes", async () => {
    const other = document.createElement("input");
    document.body.appendChild(other);
    let current = input;
    const tracker = createSelectionTracker(() => current);
    input.focus();
    tracker.start();
    current = other;
    const removed = vi.spyOn(input, "removeEventListener");
    tracker.start();
    expect(removed.mock.calls.map(call => call[0])).toContain("keyup");
    Object.defineProperty(other, "selectionStart", { configurable: true, get: () => 0 });
    Object.defineProperty(other, "selectionEnd", { configurable: true, get: () => 0 });
    other.dispatchEvent(new Event("keyup"));
    expect(tracker.getLast()).toMatchObject({ start: 0, end: 0 });
    tracker.stop();
    other.remove();
  });

  it("keeps reading every frame where beforeinput is not supported", async () => {
    const owner = [HTMLInputElement.prototype, HTMLElement.prototype].find(proto =>
      Object.prototype.hasOwnProperty.call(proto, "onbeforeinput")
    )!;
    const descriptor = Object.getOwnPropertyDescriptor(owner, "onbeforeinput")!;
    delete (owner as unknown as Record<string, unknown>).onbeforeinput;
    try {
      expect("onbeforeinput" in input).toBe(false);
      const tracker = createSelectionTracker(() => input);
      input.focus();
      tracker.start();
      await nextFrame();
      const spy = vi.spyOn(window, "requestAnimationFrame");
      await nextFrame();
      await nextFrame();
      expect(spy.mock.calls.length).toBeGreaterThanOrEqual(2);
      spy.mockRestore();
      Object.defineProperty(input, "selectionStart", { configurable: true, get: () => 2 });
      Object.defineProperty(input, "selectionEnd", { configurable: true, get: () => 2 });
      await nextFrame();
      await nextFrame();
      expect(tracker.getLast()).toMatchObject({ start: 2, end: 2 });
      tracker.stop();
    } finally {
      Object.defineProperty(owner, "onbeforeinput", descriptor);
    }
  });
});
