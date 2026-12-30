import { test, expect } from "@playwright/test";

test("NumberFormat groups thousands and shows prefix while typing", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("currency");
  await input.click();
  await input.pressSequentially("1234567");
  await expect(input).toHaveValue("$ 1,234,567");
});

test("NumberFormat keeps a decimal and pads on blur-independent typing", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("currency");
  await input.click();
  await input.pressSequentially("12.5");
  await expect(input).toHaveValue("$ 12.5");
});

test("useNumberFormat groups on a raw input", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("numeric-hook");
  await input.click();
  await input.pressSequentially("9999999");
  await expect(input).toHaveValue("9 999 999");
});

test("numberLocale formats a currency the way the locale writes it", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("locale-currency");
  await expect(input).toHaveValue("1.234.567,50\u00a0€");
  await input.click();
  await input.press("ControlOrMeta+a");
  await input.pressSequentially("9876,5");
  await expect(input).toHaveValue("9.876,50\u00a0€");
  await expect(page.getByTestId("locale-currency-value")).toHaveText("9876.5");
});

test("numberLocale keeps the number when the locale changes", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("locale-currency");
  await page.getByTestId("locale-select").selectOption({ label: "en-US · USD" });
  await expect(input).toHaveValue("$1,234,567.50");
  await page.getByTestId("locale-select").selectOption({ label: "ja-JP · JPY" });
  await expect(input).toHaveValue("￥1,234,567");
  await page.getByTestId("locale-select").selectOption({ label: "ru-RU · RUB" });
  await input.click();
  await input.press("ControlOrMeta+a");
  await input.pressSequentially("1500.25");
  await expect(input).toHaveValue("1\u00a0500,25\u00a0₽");
});
