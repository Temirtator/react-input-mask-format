import { test, expect } from "@playwright/test";

test("TimeFormat clamps and inserts the separator while typing", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("time");
  await input.click();
  await input.pressSequentially("2999");
  await expect(input).toHaveValue("23:59");
});

test("TimeFormat shows a trailing separator after two hour digits", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("time");
  await input.click();
  await input.pressSequentially("08");
  await expect(input).toHaveValue("08:");
});

test("useTimeFormat masks a raw input", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("time-hook");
  await input.click();
  await input.pressSequentially("0815");
  await expect(input).toHaveValue("08:15");
});

test("Backspace over the auto-inserted separator deletes the preceding hour digit", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByTestId("time");
  await input.click();
  await input.pressSequentially("2230");
  await expect(input).toHaveValue("22:30");
  await input.press("Backspace");
  await expect(input).toHaveValue("22:3");
  await input.press("Backspace");
  await expect(input).toHaveValue("22:");
  await input.press("Backspace");
  await expect(input).toHaveValue("2");
});

test("Backspace right after the separator in a full time deletes the hour digit", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("time");
  await input.click();
  await input.pressSequentially("1230");
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(3, 3));
  await input.press("Backspace");
  await expect(input).toHaveValue("13:0");
});

test("TimeFormat with seconds types HH:MM:SS, clamps and deletes back over both separators", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("time-seconds");
  await input.click();
  await input.pressSequentially("0930");
  await expect(input).toHaveValue("09:30:");
  await input.pressSequentially("99");
  await expect(input).toHaveValue("09:30:59");
  await input.press("Backspace");
  await expect(input).toHaveValue("09:30:5");
  await input.press("Backspace");
  await expect(input).toHaveValue("09:30:");
  await input.press("Backspace");
  await expect(input).toHaveValue("09:3");
  await input.pressSequentially("015");
  await expect(input).toHaveValue("09:30:15");
});

test("TimeFormat with seconds edits around the second separator in a full time", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("time-seconds");
  await input.click();
  await input.pressSequentially("093015");
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(6, 6));
  await input.press("Backspace");
  await expect(input).toHaveValue("09:31:5");
  await input.pressSequentially("0");
  await expect(input).toHaveValue("09:30:15");
  await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(5, 5));
  await input.press("Delete");
  await expect(input).toHaveValue("09:30:5");
});
