import { test, expect, Page } from "@playwright/test";

const selection = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd]);

const setSelection = (page: Page, id: string, start: number, end: number) =>
  page.getByTestId(id).evaluate(
    (el: HTMLInputElement, range: number[]) => el.setSelectionRange(range[0], range[1]),
    [start, end]
  );

async function focusAndType(page: Page, id: string, text: string) {
  const input = page.getByTestId(id);
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially(text);
  return input;
}

const pages = [
  { name: "page", url: "/", mask: "date", hook: "usemask" },
  { name: "shadow root", url: "/react-input-mask-format/shadow-dom.html", mask: "shadow-mask", hook: "shadow-hook" }
];

test("an idle focused field schedules no animation frames", async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.requestAnimationFrame.bind(window);
    (window as unknown as { frames: number }).frames = 0;
    window.requestAnimationFrame = callback => {
      (window as unknown as { frames: number }).frames++;
      return original(callback);
    };
  });
  await page.goto("/");
  for (const id of ["kzPhone", "kzPhone-hook"]) {
    await focusAndType(page, id, "01");
    await page.waitForTimeout(300);
    await page.evaluate(() => { (window as unknown as { frames: number }).frames = 0; });
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => (window as unknown as { frames: number }).frames)).toBe(0);
  }
});

test("a caret moved with the arrow keys stays there when the parent renders again", async ({ page }) => {
  await page.goto("/");
  const input = await focusAndType(page, "upper", "abcdef");
  await input.press("ArrowLeft");
  await input.press("ArrowLeft");
  await input.press("ArrowLeft");
  await page.evaluate(() => window.dispatchEvent(new Event("demo:rerender")));
  await page.waitForTimeout(100);
  expect(await selection(page, "upper")).toEqual([3, 3]);
  await input.press("Shift+ArrowLeft");
  await page.evaluate(() => window.dispatchEvent(new Event("demo:rerender")));
  await page.waitForTimeout(100);
  expect(await selection(page, "upper")).toEqual([2, 3]);
  await input.press("Backspace");
  await expect(input).toHaveValue("AB_DEF");
});

test("a caret placed by a click stays there when the parent renders again", async ({ page }) => {
  await page.goto("/");
  const input = await focusAndType(page, "upper", "abcdef");
  await input.press("ControlOrMeta+a");
  const box = (await input.boundingBox())!;
  await page.mouse.click(box.x + 14 + 9 * 2.5, box.y + box.height / 2);
  await page.waitForTimeout(100);
  const [clicked] = await selection(page, "upper");
  expect(clicked).toBeGreaterThan(0);
  expect(clicked).toBeLessThan(6);
  await page.evaluate(() => window.dispatchEvent(new Event("demo:rerender")));
  await page.waitForTimeout(100);
  expect(await selection(page, "upper")).toEqual([clicked, clicked]);
});

for (const target of pages) {
  test.describe(target.name, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(target.url);
    });

    for (const id of [target.mask, target.hook]) {
      const date = id === "date" || id === "usemask" || id === "shadow-mask";
      const typed = date ? "12345678" : "0123456789";
      const full = date ? "12/34/5678" : "+7 (701) 234-56-78";

      test(`${id}: select all, then type`, async ({ page }) => {
        const input = await focusAndType(page, id, typed);
        await expect(input).toHaveValue(full);
        await input.press("ControlOrMeta+a");
        await input.press("9");
        await expect(input).toHaveValue(date ? "9_/__/____" : "+7 (79_) ___-__-__");
      });

      test(`${id}: the End key, then a key at once`, async ({ page }) => {
        const input = await focusAndType(page, id, typed.slice(0, 4));
        await page.keyboard.press("End");
        await page.keyboard.press("9");
        await expect(input).toHaveValue(date ? "12/34/9___" : "+7 (701) 239-__-__");
      });

      test(`${id}: arrow keys, then type in the middle`, async ({ page }) => {
        const input = await focusAndType(page, id, typed);
        for (let i = 0; i < 4; i++) await input.press("ArrowLeft");
        await input.press("Backspace");
        await expect(input).toHaveValue(date ? "12/3_/5678" : "+7 (701) 234-_6-78");
        await input.press("0");
        await expect(input).toHaveValue(date ? "12/30/5678" : "+7 (701) 234-06-78");
      });

      test(`${id}: a selection set by a script, then type`, async ({ page }) => {
        const input = await focusAndType(page, id, typed);
        const [start, end] = date ? [3, 5] : [9, 12];
        await setSelection(page, id, start, end);
        await input.press("0");
        await expect(input).toHaveValue(date ? "12/0_/5678" : "+7 (701) 0__-56-78");
        await setSelection(page, id, 0, full.length);
        await input.press("Backspace");
        await expect(input).toHaveValue(date ? "__/__/____" : "+7 (7__) ___-__-__");
      });

      test(`${id}: drag over some characters, then type`, async ({ page }) => {
        const input = await focusAndType(page, id, typed);
        const box = (await input.boundingBox())!;
        const y = box.y + box.height / 2;
        await page.mouse.move(box.x + box.width - 4, y);
        await page.mouse.down();
        await page.mouse.move(box.x + 2, y, { steps: 8 });
        await page.mouse.up();
        await page.waitForTimeout(50);
        expect(await selection(page, id)).toEqual([0, full.length]);
        await input.press("9");
        await expect(input).toHaveValue(date ? "9_/__/____" : "+7 (79_) ___-__-__");
      });

      test(`${id}: click into the text of a focused field, then type`, async ({ page }) => {
        const input = await focusAndType(page, id, typed);
        await input.press("ControlOrMeta+a");
        const box = (await input.boundingBox())!;
        await page.mouse.click(box.x + box.width - 4, box.y + box.height / 2);
        await page.waitForTimeout(50);
        expect(await selection(page, id)).toEqual([full.length, full.length]);
        await input.press("Backspace");
        await expect(input).toHaveValue(date ? "12/34/567_" : "+7 (701) 234-56-7_");
      });
    }
  });
}
