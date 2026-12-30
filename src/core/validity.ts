import type { MaskConfig } from "./config";
import { defer } from "../utils/defer";

const configs = /* @__PURE__ */ new WeakMap<HTMLInputElement, MaskConfig>();
const flagged = /* @__PURE__ */ new WeakSet<HTMLInputElement>();
const forms = /* @__PURE__ */ new WeakSet<HTMLFormElement>();

function isComplete({ maskUtils }: MaskConfig, value: string): boolean {
  for (let position = 0; position <= maskUtils.maskOptions.lastEditablePosition!; position++) {
    if (maskUtils.isPositionEditable(position) && !maskUtils.isCharacterFillingPosition(value[position], position)) {
      return false;
    }
  }
  return true;
}

function handleReset(event: Event): void {
  const form = event.target as HTMLFormElement;
  defer(() => {
    Array.from(form.elements).forEach(element => {
      const config = configs.get(element as HTMLInputElement);
      if (config) {
        syncValidity(element as HTMLInputElement, config);
      }
    });
  });
}

export function syncValidity(input: HTMLInputElement | null, config: MaskConfig | null): void {
  if (!input || !input.setCustomValidity) return;
  const message = config && config.maskUtils.maskOptions.mask ? config.incompleteMessage : "";
  const value = input.value;
  if (message) {
    configs.set(input, config!);
    if (input.form && !forms.has(input.form)) {
      forms.add(input.form);
      input.form.addEventListener("reset", handleReset);
    }
  } else {
    configs.delete(input);
  }
  if (message && !isComplete(config!, value) && (input.required || !config!.maskUtils.isValueEmpty(value))) {
    flagged.add(input);
    input.setCustomValidity(message);
  } else if (flagged.has(input)) {
    flagged.delete(input);
    input.setCustomValidity("");
  }
}
