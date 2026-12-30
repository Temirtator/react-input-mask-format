import type { Selection } from "../types";
import { defer, cancelDefer } from "../utils/defer";
import { getInputSelection, setInputSelection, isInputFocused } from "../utils/input";

export interface SelectionTracker {
  start(): void;
  stop(): void;
  getLast(): Selection;
  set(selection: Selection): void;
}

const EVENTS = ["beforeinput", "selectionchange", "select", "keydown", "keyup", "mouseup"];

export function createSelectionTracker(getInput: () => HTMLInputElement | null): SelectionTracker {
  let last: Selection = { start: null, end: null };
  let deferId: number | null = null;
  let listening: HTMLInputElement | null = null;

  function read(): void {
    const input = getInput();
    if (input) {
      last = getInputSelection(input);
    }
  }

  function loop(): void {
    read();
    deferId = defer(loop);
  }

  function listen(input: HTMLInputElement | null): void {
    if (listening === input) return;
    [listening, input].forEach((target, adding) => {
      if (target) {
        const method = adding ? "addEventListener" : "removeEventListener";
        EVENTS.forEach(type => target[method](type, read));
        target.ownerDocument[method]("selectionchange", read);
      }
    });
    listening = input;
  }

  return {
    start() {
      const input = getInput();
      listen(input);
      if (deferId === null) {
        read();
        deferId = defer(input && "onbeforeinput" in input ? read : loop);
      }
    },
    stop() {
      listen(null);
      cancelDefer(deferId);
      deferId = null;
    },
    getLast() {
      return last;
    },
    set(selection) {
      const input = getInput();
      if (!input || !isInputFocused(input)) {
        return;
      }
      setInputSelection(input, selection.start!, selection.end!);
      last = getInputSelection(input);
    }
  };
}
