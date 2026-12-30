import type { MaskConfig } from "./config";
import { defer } from "../utils/defer";

const flagged = /* @__PURE__ */ new WeakMap<HTMLInputElement, MaskConfig>();

export function syncValidity(input: HTMLInputElement | null, config: MaskConfig | null | undefined): void {
  if (!input || !input.setCustomValidity) return;
  const message = config && config.maskUtils.maskOptions.mask ? config.incompleteMessage : "";
  const value = input.value;
  if (
    message &&
    !config!.maskUtils.isValueFilled(value) &&
    (input.required || !config!.maskUtils.isValueEmpty(value))
  ) {
    if (!flagged.has(input) && input.form) {
      input.form.addEventListener("reset", () => defer(() => syncValidity(input, flagged.get(input))), {
        once: true
      });
    }
    flagged.set(input, config!);
    input.setCustomValidity(message);
  } else if (flagged.has(input)) {
    flagged.delete(input);
    input.setCustomValidity("");
  }
}
