import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import InputMask, { useMask } from "../../src/index";
import { kzIban, kzPlate, ruPhone, ruPlate, uzPhone, uzPlate, kgPhone, kzPhone, byPhone, byPersonalId, byIban, byPlate, tjPhone, amPhone, azPhone, azPostal, azFin, vin, gePhone, mdPhone, uaPhone, tmPhone, usPhone, trPhone, plPhone, frPhone, esPhone, inPhone, chPhone, ptPhone, czPhone, dkPhone } from "../../src/presets";
import type { MaskPreset } from "../../src/presets";

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

describe("preset spread onto InputMask", () => {
  it("kzIban uppercases typed account letters", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kzIban} data-testid="iban" />);
    const input = screen.getByTestId("iban") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("86125kzt5004100100");
    expect(input.value).toBe("KZ86 125K ZT50 0410 0100");
  });

  it("kzPlate uppercases and restricts letters", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kzPlate} data-testid="plate" />);
    const input = screen.getByTestId("plate") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("123abc02");
    expect(input.value).toBe("123 ABC 02");
  });
});

function ControlledRuPlate() {
  const [value, setValue] = React.useState("");
  return (
    <>
      <InputMask
        {...ruPlate}
        value={value}
        onChange={e => setValue(e.target.value)}
        data-testid="ru-plate"
      />
      <button type="button">next</button>
    </>
  );
}

describe("Russia presets on InputMask", () => {
  it("ruPlate: Latin typing becomes Cyrillic", async () => {
    const user = userEvent.setup();
    render(<InputMask {...ruPlate} data-testid="plate" />);
    const input = screen.getByTestId("plate") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("a123bc777");
    expect(input.value).toBe("А 123 ВС 777");
  });

  it("ruPlate: deleting a middle character leaves a gap and keeps the rest", async () => {
    const user = userEvent.setup();
    render(<InputMask {...ruPlate} data-testid="plate" />);
    const input = screen.getByTestId("plate") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("a123bc77");
    input.setSelectionRange(3, 3);
    await nextFrame();
    await user.keyboard("{Backspace}");
    expect(input.value).toBe("А _23 ВС 77_");
    await user.keyboard("9");
    expect(input.value).toBe("А 923 ВС 77_");
  });

  it("ruPlate: partial 2-digit region survives blur (controlled)", async () => {
    const user = userEvent.setup();
    render(<ControlledRuPlate />);
    const input = screen.getByTestId("ru-plate") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("a123bc77");
    await user.click(screen.getByRole("button", { name: "next" }));
    expect(input.value).toBe("А 123 ВС 77_");
  });

  it("ruPlate: partial 2-digit region survives blur (uncontrolled)", async () => {
    const user = userEvent.setup();
    render(<><InputMask {...ruPlate} data-testid="plate" /><button type="button">next</button></>);
    const input = screen.getByTestId("plate") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("a123bc77");
    await user.click(screen.getByRole("button", { name: "next" }));
    expect(input.value).toBe("А 123 ВС 77_");
  });

  it("ruPhone: a typed leading 7 is skipped", async () => {
    const user = userEvent.setup();
    render(<InputMask {...ruPhone} data-testid="phone" />);
    const input = screen.getByTestId("phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("79123456789");
    expect(input.value).toBe("+7 (912) 345-67-89");
  });
});

describe("Uzbekistan presets on InputMask", () => {
  it("uzPhone: typing a national number starting with 9", async () => {
    const user = userEvent.setup();
    render(<InputMask {...uzPhone} data-testid="uz-phone" />);
    const input = screen.getByTestId("uz-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("901234567");
    expect(input.value).toBe("+998 (90) 123-45-67");
  });

  it("uzPhone: pasting a national number starting with 9", async () => {
    const user = userEvent.setup();
    render(<InputMask {...uzPhone} data-testid="uz-phone" />);
    const input = screen.getByTestId("uz-phone") as HTMLInputElement;
    await user.click(input);
    await user.paste("901234567");
    expect(input.value).toBe("+998 (90) 123-45-67");
  });

  it("uzPhone: pasting an international or domestic-8 number", async () => {
    const user = userEvent.setup();
    for (const pasted of ["+998 90 123 45 67", "998901234567", "8 90 123 45 67"]) {
      const { unmount } = render(<InputMask {...uzPhone} data-testid="uz-phone" />);
      const input = screen.getByTestId("uz-phone") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe("+998 (90) 123-45-67");
      unmount();
    }
  });

  it("uzPhone by design: typing the country code key by key fills the operator code", async () => {
    // Without look-ahead a typed 9 cannot be told apart from an operator-code 9. README documents it.
    const user = userEvent.setup();
    render(<InputMask {...uzPhone} data-testid="uz-phone" />);
    const input = screen.getByTestId("uz-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("998901234567");
    expect(input.value).toBe("+998 (99) 890-12-34");
  });

  it("uzPhone: paste after typing keeps the typed digits", async () => {
    const user = userEvent.setup();
    render(<InputMask {...uzPhone} data-testid="uz-phone" />);
    const input = screen.getByTestId("uz-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("90");
    await user.paste("1234567");
    expect(input.value).toBe("+998 (90) 123-45-67");
  });

  it("uzPhone: a full international value set programmatically formats correctly", () => {
    render(<InputMask {...uzPhone} value="+998901234567" onChange={() => {}} data-testid="uz-phone" />);
    expect((screen.getByTestId("uz-phone") as HTMLInputElement).value).toBe("+998 (90) 123-45-67");
  });

  it("uzPlate: lowercase letters are uppercased", async () => {
    const user = userEvent.setup();
    render(<InputMask {...uzPlate} data-testid="uz-plate" />);
    const input = screen.getByTestId("uz-plate") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("01a123bc");
    expect(input.value).toBe("01 A 123 BC");
  });
});

describe("Kyrgyzstan presets on InputMask", () => {
  it("kgPhone: typing with the domestic leading 0", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kgPhone} data-testid="kg-phone" />);
    const input = screen.getByTestId("kg-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("0555123456");
    expect(input.value).toBe("+996 (555) 12-34-56");
  });

  it("kgPhone: pasting a domestic 0555 number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kgPhone} data-testid="kg-phone" />);
    const input = screen.getByTestId("kg-phone") as HTMLInputElement;
    await user.click(input);
    await user.paste("0555 12 34 56");
    expect(input.value).toBe("+996 (555) 12-34-56");
  });

  it("kgPhone: typing an operator code starting with 9", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kgPhone} data-testid="kg-phone" />);
    const input = screen.getByTestId("kg-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("995123456");
    expect(input.value).toBe("+996 (995) 12-34-56");
  });

  it("kgPhone: pasting an international number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kgPhone} data-testid="kg-phone" />);
    const input = screen.getByTestId("kg-phone") as HTMLInputElement;
    await user.click(input);
    await user.paste("+996 555 12 34 56");
    expect(input.value).toBe("+996 (555) 12-34-56");
  });
});

// The mask tracks the selection in a requestAnimationFrame loop; its callback is queued earlier
// in the same frame, so one frame lets it observe setSelectionRange.

function HookedInput({ preset }: { preset: MaskPreset }) {
  const ref = useMask(preset);
  return <input ref={ref} data-testid="hooked" />;
}

describe("prefix-aware paste across presets", () => {
  const cases: Array<[string, MaskPreset, string, string]> = [
    ["kzPhone international", kzPhone, "+7 701 123 45 67", "+7 (701) 123-45-67"],
    ["kzPhone domestic 8", kzPhone, "8 701 123 45 67", "+7 (701) 123-45-67"],
    ["ruPhone domestic 8", ruPhone, "89123456789", "+7 (912) 345-67-89"],
    ["ruPhone international", ruPhone, "+7 912 345-67-89", "+7 (912) 345-67-89"],
    ["kzIban full IBAN", kzIban, "KZ86 125K ZT50 0410 0100", "KZ86 125K ZT50 0410 0100"]
  ];
  for (const [name, preset, pasted, expected] of cases) {
    it(name, async () => {
      const user = userEvent.setup();
      render(<InputMask {...preset} data-testid="p" />);
      const input = screen.getByTestId("p") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe(expected);
    });
  }

  it("uzPhone filled: select all + paste an international number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...uzPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("901234567");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.paste("+998 91 765 43 21");
    expect(input.value).toBe("+998 (91) 765-43-21");
  });

  it("kgPhone filled: select all + paste an international number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kgPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("555123456");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.paste("+996 700 98 76 54");
    expect(input.value).toBe("+996 (700) 98-76-54");
  });

  it("uzPhone filled: select all + paste a bare national number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...uzPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("901234567");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.paste("91 765 43 21");
    expect(input.value).toBe("+998 (91) 765-43-21");
  });

  it("uzPhone empty: paste at cursor 0", async () => {
    const user = userEvent.setup();
    render(<InputMask {...uzPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    input.setSelectionRange(0, 0);
    await nextFrame();
    await user.paste("+998 91 765 43 21");
    expect(input.value).toBe("+998 (91) 765-43-21");
  });

  it("ruPhone filled: select all + paste an international number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...ruPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("9123456789");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.paste("+7 912 345-67-89");
    expect(input.value).toBe("+7 (912) 345-67-89");
  });

  // Retyping over a selected value: the first key continues the prefix when it matches the
  // prefix's next letter/digit ("+" and other literals are skipped).
  const retypeCases: Array<[string, MaskPreset, string, string, string]> = [
    ["kzPhone with country code", kzPhone, "7011234567", "77779876543", "+7 (777) 987-65-43"],
    ["kzPhone national", kzPhone, "7771234567", "7019876543", "+7 (701) 987-65-43"],
    ["ruPhone with country code", ruPhone, "9123456789", "79876543210", "+7 (987) 654-32-10"],
    ["uzPhone with country code", uzPhone, "901234567", "998917654321", "+998 (91) 765-43-21"],
    ["kgPhone with country code", kgPhone, "555123456", "996700987654", "+996 (700) 98-76-54"],
    ["uzPhone national not starting with 9", uzPhone, "901234567", "331234567", "+998 (33) 123-45-67"]
  ];
  it("by design: select all + typing a national number that starts with the prefix's next digit", async () => {
    // Key by key, uzPhone "9…" and kzPhone "77…" cannot be told apart from the country code; same as 2.6.0.
    // README documents it; paste and programmatic values are not affected.
    const user = userEvent.setup();
    for (const [preset, initial, typed, expected] of [
      [uzPhone, "331234567", "901234567", "+998 (01) 234-56-7_"],
      [kzPhone, "7011234567", "7779876543", "+7 (779) 876-54-3_"]
    ] as Array<[MaskPreset, string, string, string]>) {
      const { unmount } = render(<InputMask {...preset} data-testid="p" />);
      const input = screen.getByTestId("p") as HTMLInputElement;
      await user.click(input);
      await user.keyboard(initial);
      input.setSelectionRange(0, input.value.length);
      await nextFrame();
      await user.keyboard(typed);
      expect(input.value).toBe(expected);
      unmount();
    }
  });

  for (const [name, preset, initial, typed, expected] of retypeCases) {
    it(`filled: select all + type ${name}`, async () => {
      const user = userEvent.setup();
      render(<InputMask {...preset} data-testid="p" />);
      const input = screen.getByTestId("p") as HTMLInputElement;
      await user.click(input);
      await user.keyboard(initial);
      input.setSelectionRange(0, input.value.length);
      await nextFrame();
      await user.keyboard(typed);
      expect(input.value).toBe(expected);
    });
  }

  it("kzIban filled: select all + type k clears to the prefix", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kzIban} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("86125kzt5004100100");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.keyboard("k");
    expect(input.value).toBe("KZ__ ____ ____ ____ ____");
  });

  it("kzIban filled: select all + type k7 leaves no stale tail", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kzIban} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("86125kzt5004100100");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.keyboard("k7");
    expect(input.value).toBe("KZ7_ ____ ____ ____ ____");
  });

  it("kzIban filled: select all + paste a lowercase IBAN", async () => {
    const user = userEvent.setup();
    render(<InputMask {...kzIban} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("86125kzt5004100100");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.paste("kz86125kzt5004100100");
    expect(input.value).toBe("KZ86 125K ZT50 0410 0100");
  });

  it("useMask gets the same fix", async () => {
    const user = userEvent.setup();
    render(<HookedInput preset={uzPhone} />);
    const input = screen.getByTestId("hooked") as HTMLInputElement;
    await user.click(input);
    await user.paste("+998 90 123 45 67");
    expect(input.value).toBe("+998 (90) 123-45-67");
  });
});

function DigitsOnlyInput({ mask }: { mask: MaskPreset["mask"] }) {
  const [value, setValue] = React.useState("");
  return (
    <InputMask
      mask={mask}
      value={value}
      onChange={e => setValue(e.target.value.replace(/\D/g, ""))}
      data-testid="digits"
    />
  );
}

describe("prefix-aware controlled and autofill input", () => {
  const typed: Array<[string, MaskPreset["mask"], string, string]> = [
    ["uzPhone", uzPhone.mask, "901234567", "+998 (90) 123-45-67"],
    ["kgPhone", kgPhone.mask, "555123456", "+996 (555) 12-34-56"],
    ["kzPhone", kzPhone.mask, "011234567", "+7 (701) 123-45-67"],
    ["custom +1 mask", "+1 (999) 999-9999", "5551234567", "+1 (555) 123-4567"]
  ];
  for (const [name, mask, keys, expected] of typed) {
    it(`digits-only controlled ${name}: typing key by key keeps the number`, async () => {
      const user = userEvent.setup();
      render(<DigitsOnlyInput mask={mask} />);
      const input = screen.getByTestId("digits") as HTMLInputElement;
      await user.click(input);
      await user.keyboard(keys);
      expect(input.value).toBe(expected);
    });
  }

  it("controlled kzPhone: a stored 10-digit national number starting with 77 is shown in full", () => {
    render(<InputMask mask={kzPhone.mask} maskPlaceholder="_" value="7771234567" onChange={() => {}} data-testid="p" />);
    expect((screen.getByTestId("p") as HTMLInputElement).value).toBe("+7 (777) 123-45-67");
  });

  it("uncontrolled uzPhone: unfocused change with an international number", () => {
    render(<InputMask {...uzPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "+998901234567" } });
    expect(input.value).toBe("+998 (90) 123-45-67");
  });

  it("uncontrolled uzPhone: unfocused change with a bare national number", () => {
    render(<InputMask {...uzPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "901234567" } });
    expect(input.value).toBe("+998 (90) 123-45-67");
  });

  it("uncontrolled kgPhone: unfocused change with an international number", () => {
    render(<InputMask {...kgPhone} data-testid="p" />);
    const input = screen.getByTestId("p") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "+996555123456" } });
    expect(input.value).toBe("+996 (555) 12-34-56");
  });

  it("useMask uzPhone: unfocused input with an international number", () => {
    // useMask listens to the native "input" event (autofill fires it); fireEvent.change would not reach it
    render(<HookedInput preset={uzPhone} />);
    const input = screen.getByTestId("hooked") as HTMLInputElement;
    fireEvent.input(input, { target: { value: "+998901234567" } });
    expect(input.value).toBe("+998 (90) 123-45-67");
  });
});

describe("Belarus presets on InputMask", () => {
  it("byPhone: pasting domestic and international forms", async () => {
    const user = userEvent.setup();
    for (const pasted of ["80291234567", "8 029 123-45-67", "+375 29 123 45 67", "375291234567"]) {
      const { unmount } = render(<InputMask {...byPhone} data-testid="by-phone" />);
      const input = screen.getByTestId("by-phone") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe("+375 (29) 123-45-67");
      unmount();
    }
  });

  it("byPhone: typing a domestic number or a bare national number", async () => {
    const user = userEvent.setup();
    for (const typed of ["80291234567", "291234567"]) {
      const { unmount } = render(<InputMask {...byPhone} data-testid="by-phone" />);
      const input = screen.getByTestId("by-phone") as HTMLInputElement;
      await user.click(input);
      await user.keyboard(typed);
      expect(input.value).toBe("+375 (29) 123-45-67");
      unmount();
    }
  });

  it("byPhone by design: typing the country code key by key fills the operator code", async () => {
    const user = userEvent.setup();
    render(<InputMask {...byPhone} data-testid="by-phone" />);
    const input = screen.getByTestId("by-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("375291234567");
    expect(input.value).toBe("+375 (37) 529-12-34");
  });

  it("byPhone: select all and type the international number key by key", async () => {
    const user = userEvent.setup();
    render(<InputMask {...byPhone} data-testid="by-phone" />);
    const input = screen.getByTestId("by-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("291234567");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.keyboard("+375331234567");
    expect(input.value).toBe("+375 (33) 123-45-67");
  });

  it("byPersonalId: Cyrillic look-alikes become Latin", async () => {
    const user = userEvent.setup();
    render(<InputMask {...byPersonalId} data-testid="by-id" />);
    const input = screen.getByTestId("by-id") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("7000000а000рв1");
    expect(input.value).toBe("7000000A000PB1");
  });

  it("byPlate: Cyrillic look-alikes become Latin", async () => {
    const user = userEvent.setup();
    render(<InputMask {...byPlate} data-testid="by-plate" />);
    const input = screen.getByTestId("by-plate") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("1234ав7");
    expect(input.value).toBe("1234 AB-7");
  });

  it("byIban: pasting compact and grouped forms", async () => {
    const user = userEvent.setup();
    for (const pasted of ["BY13NBRB3600900000002Z00AB00", "BY13 NBRB 3600 9000 0000 2Z00 AB00"]) {
      const { unmount } = render(<InputMask {...byIban} data-testid="by-iban" />);
      const input = screen.getByTestId("by-iban") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe("BY13 NBRB 3600 9000 0000 2Z00 AB00");
      unmount();
    }
  });

  it("byIban: typing lowercase without the country code", async () => {
    const user = userEvent.setup();
    render(<InputMask {...byIban} data-testid="by-iban" />);
    const input = screen.getByTestId("by-iban") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("13nbrb3600900000002z00ab00");
    expect(input.value).toBe("BY13 NBRB 3600 9000 0000 2Z00 AB00");
  });
});

describe("Tajikistan presets on InputMask", () => {
  it("tjPhone: typing and pasting a national number", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<InputMask {...tjPhone} data-testid="tj-phone" />);
    const typed = screen.getByTestId("tj-phone") as HTMLInputElement;
    await user.click(typed);
    await user.keyboard("931234567");
    expect(typed.value).toBe("+992 (93) 123-45-67");
    unmount();
    render(<InputMask {...tjPhone} data-testid="tj-phone" />);
    const pasted = screen.getByTestId("tj-phone") as HTMLInputElement;
    await user.click(pasted);
    await user.paste("931234567");
    expect(pasted.value).toBe("+992 (93) 123-45-67");
  });

  it("tjPhone: pasting international forms", async () => {
    const user = userEvent.setup();
    for (const pasted of ["+992 93 123 4567", "992931234567"]) {
      const { unmount } = render(<InputMask {...tjPhone} data-testid="tj-phone" />);
      const input = screen.getByTestId("tj-phone") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe("+992 (93) 123-45-67");
      unmount();
    }
  });

  it("tjPhone by design: typing the country code key by key fills the operator code", async () => {
    const user = userEvent.setup();
    render(<InputMask {...tjPhone} data-testid="tj-phone" />);
    const input = screen.getByTestId("tj-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("992931234567");
    expect(input.value).toBe("+992 (99) 293-12-34");
  });

  it("tjPhone: select all and type the international number key by key", async () => {
    const user = userEvent.setup();
    render(<InputMask {...tjPhone} data-testid="tj-phone" />);
    const input = screen.getByTestId("tj-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("501234567");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.keyboard("+992931234567");
    expect(input.value).toBe("+992 (93) 123-45-67");
  });
});

describe("Armenia presets on InputMask", () => {
  it("amPhone: typing and pasting a national number", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<InputMask {...amPhone} data-testid="am-phone" />);
    const typed = screen.getByTestId("am-phone") as HTMLInputElement;
    await user.click(typed);
    await user.keyboard("077123456");
    expect(typed.value).toBe("+374 (77) 12-34-56");
    unmount();
    render(<InputMask {...amPhone} data-testid="am-phone" />);
    const pasted = screen.getByTestId("am-phone") as HTMLInputElement;
    await user.click(pasted);
    await user.paste("077123456");
    expect(pasted.value).toBe("+374 (77) 12-34-56");
  });

  it("amPhone: pasting international forms", async () => {
    const user = userEvent.setup();
    for (const pasted of ["+374 77 123456", "37477123456"]) {
      const { unmount } = render(<InputMask {...amPhone} data-testid="am-phone" />);
      const input = screen.getByTestId("am-phone") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe("+374 (77) 12-34-56");
      unmount();
    }
  });

  it("amPhone by design: typing the country code key by key fills the operator code", async () => {
    const user = userEvent.setup();
    render(<InputMask {...amPhone} data-testid="am-phone" />);
    const input = screen.getByTestId("am-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("37477123456");
    expect(input.value).toBe("+374 (37) 47-71-23");
  });

  it("amPhone: select all and type the international number key by key", async () => {
    const user = userEvent.setup();
    render(<InputMask {...amPhone} data-testid="am-phone" />);
    const input = screen.getByTestId("am-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("91123456");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.keyboard("+37477123456");
    expect(input.value).toBe("+374 (77) 12-34-56");
  });
});

describe("Azerbaijan presets on InputMask", () => {
  it("azPhone: typing and pasting a national number", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<InputMask {...azPhone} data-testid="az-phone" />);
    const typed = screen.getByTestId("az-phone") as HTMLInputElement;
    await user.click(typed);
    await user.keyboard("0501234567");
    expect(typed.value).toBe("+994 (50) 123-45-67");
    unmount();
    render(<InputMask {...azPhone} data-testid="az-phone" />);
    const pasted = screen.getByTestId("az-phone") as HTMLInputElement;
    await user.click(pasted);
    await user.paste("0501234567");
    expect(pasted.value).toBe("+994 (50) 123-45-67");
  });

  it("azPhone: pasting international forms", async () => {
    const user = userEvent.setup();
    for (const pasted of ["+994 50 123 45 67", "994501234567", "00994501234567"]) {
      const { unmount } = render(<InputMask {...azPhone} data-testid="az-phone" />);
      const input = screen.getByTestId("az-phone") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe("+994 (50) 123-45-67");
      unmount();
    }
  });

  it("azPhone by design: typing the country code key by key fills the operator code", async () => {
    const user = userEvent.setup();
    render(<InputMask {...azPhone} data-testid="az-phone" />);
    const input = screen.getByTestId("az-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("994501234567");
    expect(input.value).toBe("+994 (99) 450-12-34");
  });

  it("azPhone: select all and type the international number key by key", async () => {
    const user = userEvent.setup();
    render(<InputMask {...azPhone} data-testid="az-phone" />);
    const input = screen.getByTestId("az-phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("551234567");
    input.setSelectionRange(0, input.value.length);
    await nextFrame();
    await user.keyboard("+994501234567");
    expect(input.value).toBe("+994 (50) 123-45-67");
  });

  it("azPostal: typing and pasting add the AZ prefix", async () => {
    const user = userEvent.setup();
    for (const typedValue of ["1000", "az1000"]) {
      const { unmount } = render(<InputMask {...azPostal} data-testid="az-postal" />);
      const input = screen.getByTestId("az-postal") as HTMLInputElement;
      await user.click(input);
      await user.keyboard(typedValue);
      expect(input.value).toBe("AZ1000");
      unmount();
    }
    for (const pasted of ["AZ1000", "AZ 1000", "1000"]) {
      const { unmount } = render(<InputMask {...azPostal} data-testid="az-postal" />);
      const input = screen.getByTestId("az-postal") as HTMLInputElement;
      await user.click(input);
      await user.paste(pasted);
      expect(input.value).toBe("AZ1000");
      unmount();
    }
  });

  it("azFin: typing uppercases and turns O into 0", async () => {
    const user = userEvent.setup();
    render(<InputMask {...azFin} data-testid="az-fin" />);
    const input = screen.getByTestId("az-fin") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("5vbkovr");
    expect(input.value).toBe("5VBK0VR");
  });
});

describe("vin on InputMask", () => {
  it("typing uppercases, maps O to 0 and Cyrillic to Latin", async () => {
    const user = userEvent.setup();
    render(<InputMask {...vin} data-testid="vin" />);
    const input = screen.getByTestId("vin") as HTMLInputElement;
    await user.click(input);
    await user.keyboard("1hgcm8263oa004352");
    expect(input.value).toBe("1HGCM82630A004352");
    await user.clear(input);
    await user.keyboard("хта210930y0000001");
    expect(input.value).toBe("XTA210930Y0000001");
  });

  it("pasting a spaced VIN fills the mask", async () => {
    const user = userEvent.setup();
    render(<InputMask {...vin} data-testid="vin" />);
    const input = screen.getByTestId("vin") as HTMLInputElement;
    await user.click(input);
    await user.paste("WVW ZZZ 1JZ 3W3 86752");
    expect(input.value).toBe("WVWZZZ1JZ3W386752");
  });
});

describe.each([
  ["gePhone", gePhone, "0555123456", "+995 555 12 34 56", "995555123456", "+995 (555) 12-34-56", "+995 (995) 55-51-23"],
  ["mdPhone", mdPhone, "069123456", "+373 69 123 456", "37369123456", "+373 (69) 123-456", "+373 (37) 369-123"],
  ["uaPhone", uaPhone, "0671234567", "+38 (067) 123-45-67", "380671234567", "+380 (67) 123-45-67", "+380 (38) 067-12-34"],
  ["tmPhone", tmPhone, "865123456", "8 65 12 34 56", "99365123456", "+993 (65) 12-34-56", "+993 (36) 51-23-45"],
  ["usPhone", usPhone, "12025550143", "1 (202) 555-0143", "12025550143", "+1 (202) 555-0143", "+1 (202) 555-0143"],
  ["trPhone", trPhone, "05321234567", "0532 123 45 67", "905321234567", "+90 (532) 123 45 67", "+90 (905) 321 23 45"],
  ["plPhone", plPhone, "512345678", "512-345-678", "48512345678", "+48 512 345 678", "+48 485 123 456"],
  ["frPhone", frPhone, "0612345678", "06 12 34 56 78", "33612345678", "+33 6 12 34 56 78", "+33 3 36 12 34 56"],
  ["esPhone", esPhone, "612345678", "612 345 678", "34612345678", "+34 612 34 56 78", "+34 461 23 45 67"],
  ["inPhone", inPhone, "09876543210", "098765 43210", "919876543210", "+91 98765 43210", "+91 91987 65432"],
  ["chPhone", chPhone, "0781234567", "078 123 45 67", "41781234567", "+41 78 123 45 67", "+41 41 781 23 45"],
  ["ptPhone", ptPhone, "912345678", "+351 912 345 678", "351912345678", "+351 912 345 678", "+351 351 912 345"],
  ["czPhone", czPhone, "601123456", "+420 601 123 456", "420601123456", "+420 601 123 456", "+420 420 601 123"],
  ["dkPhone", dkPhone, "32123456", "+45 32 12 34 56", "4532123456", "+45 32 12 34 56", "+45 45 32 12 34"]
] as const)("%s on InputMask", (_name, preset, typed, pasted, codeTyped, expected, codeTypedResult) => {
  it("formats a typed domestic or national number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...preset} data-testid="phone" />);
    const input = screen.getByTestId("phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard(typed);
    expect(input.value).toBe(expected);
  });

  it("reads a pasted international or domestic number", async () => {
    const user = userEvent.setup();
    render(<InputMask {...preset} data-testid="phone" />);
    const input = screen.getByTestId("phone") as HTMLInputElement;
    await user.click(input);
    await user.paste(pasted);
    expect(input.value).toBe(expected);
  });

  it("by design: typing the country code key by key fills the operator code", async () => {
    const user = userEvent.setup();
    render(<InputMask {...preset} data-testid="phone" />);
    const input = screen.getByTestId("phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard(codeTyped);
    expect(input.value).toBe(codeTypedResult);
  });
});

describe.each([
  ["usPhone", usPhone, "12025550143", "+1 (202) 555-0143"],
  ["trPhone", trPhone, "905321234567", "+90 (532) 123 45 67"],
  ["plPhone", plPhone, "48512345678", "+48 512 345 678"],
  ["frPhone", frPhone, "33612345678", "+33 6 12 34 56 78"],
  ["esPhone", esPhone, "34612345678", "+34 612 34 56 78"],
  ["inPhone", inPhone, "919876543210", "+91 98765 43210"],
  ["chPhone", chPhone, "41781234567", "+41 78 123 45 67"],
  ["ptPhone", ptPhone, "351912345678", "+351 912 345 678"],
  ["czPhone", czPhone, "420601123456", "+420 601 123 456"],
  ["dkPhone", dkPhone, "4532123456", "+45 32 12 34 56"]
] as const)("%s retyped over a selection", (name, preset, digits, expected) => {
  it.each([
    ["the whole value selected, with +", true, "+"],
    ["the whole value selected, without +", true, ""],
    ["the caret at the start, with +", false, "+"],
    ["the caret at the start, without +", false, ""]
  ] as const)("%s: the country code typed key by key walks the prefix", async (_case, all, plus) => {
    const user = userEvent.setup();
    render(<InputMask {...preset} data-testid="phone" />);
    const input = screen.getByTestId("phone") as HTMLInputElement;
    await user.click(input);
    input.setSelectionRange(0, all ? input.value.length : 0);
    await user.keyboard(plus + digits);
    expect(input.value).toBe(expected);
  });

  it("keeps the caret in the prefix after the first key of the code, or right after a one-digit code", async () => {
    const user = userEvent.setup();
    render(<InputMask {...preset} data-testid="phone" />);
    const input = screen.getByTestId("phone") as HTMLInputElement;
    await user.click(input);
    input.setSelectionRange(0, input.value.length);
    await user.keyboard(digits[0]);
    expect(input.selectionStart).toBe(name === "usPhone" ? 4 : 2);
  });
});

describe.each([
  ["inPhone", inPhone, "9123456789", "+91 91234 56789"],
  ["dkPhone", dkPhone, "45223344", "+45 45 22 33 44"],
  ["plPhone", plPhone, "481234567", "+48 481 234 567"]
] as const)("%s with a national number that starts with the country code", (_name, preset, typed, expected) => {
  it("keeps every digit when typed into an empty field", async () => {
    const user = userEvent.setup();
    render(<InputMask {...preset} data-testid="phone" />);
    const input = screen.getByTestId("phone") as HTMLInputElement;
    await user.click(input);
    await user.keyboard(typed);
    expect(input.value).toBe(expected);
  });
});
