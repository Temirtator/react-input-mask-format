import { test, expect } from "@playwright/test";

test("playground formats a custom mask and shows it in the snippet", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("playground-mask").fill("99-99");
  const input = page.getByTestId("playground-input");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("1234");
  await expect(input).toHaveValue("12-34");
  await expect(page.getByTestId("playground-value")).toHaveAttribute("data-value", "12-34");
  await expect(page.getByTestId("playground-snippet")).toContainText('<InputMask mask="99-99" />');
});

test("playground reformats text on a mask change and unmasks on an empty mask", async ({ page }) => {
  await page.goto("/");
  const mask = page.getByTestId("playground-mask");
  await mask.fill("99-99");
  const input = page.getByTestId("playground-input");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("1234");
  await mask.fill("99/99/9999");
  await expect(input).toHaveValue("12/34/____");
  await expect(page.getByTestId("playground-value")).toHaveAttribute("data-value", "12/34/____");
  await mask.fill("");
  await expect(page.getByTestId("playground-snippet")).toContainText("<InputMask />");
  await input.click();
  await input.press("End");
  await input.pressSequentially("ab");
  await expect(input).toHaveValue("12/34/____ab");
  await expect(page.getByTestId("playground-error")).toHaveCount(0);
});

test("playground preset fills the controls and the field follows it", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("playground-preset").selectOption("kzIban");
  await expect(page.getByTestId("playground-mask")).toHaveValue("KZ99 999* **** **** ****");
  await expect(page.getByTestId("playground-transform")).toHaveValue("uppercase");
  await expect(page.getByTestId("playground-snippet")).toContainText("<InputMask {...kzIban} />");
  const input = page.getByTestId("playground-input");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("86125kzt5004100100");
  await expect(input).toHaveValue("KZ86 125K ZT50 0410 0100");
});

test("playground shows an array preset read-only and masks with it", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("playground-preset").selectOption("ruPhone");
  await expect(page.getByTestId("playground-mask")).toHaveCount(0);
  await expect(page.getByTestId("playground-mask-array")).toContainText("/[3489]/");
  const input = page.getByTestId("playground-input");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("9123456789");
  await expect(input).toHaveValue("+7 (912) 345-67-89");
  await page.getByTestId("playground-preset").selectOption("");
  await expect(page.getByTestId("playground-mask")).toBeVisible();
});

test("playground alwaysShowMask toggles the empty mask", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("playground-input");
  const toggle = page.getByTestId("playground-always-show");
  await expect(input).toHaveValue("");
  await toggle.check();
  await expect(input).toHaveValue("+7 (___) ___-__-__");
  await expect(page.getByTestId("playground-snippet")).toContainText("alwaysShowMask");
  await toggle.uncheck();
  await expect(input).toHaveValue("");
  await expect(page.getByTestId("playground-snippet")).not.toContainText("alwaysShowMask");
});

test("playground maskPlaceholder accepts a full-length string or none", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("playground-mask").fill("99/99/9999");
  const placeholder = page.getByTestId("playground-placeholder");
  await placeholder.fill("dd");
  await expect(page.getByTestId("playground-placeholder-hint")).toBeVisible();
  await placeholder.fill("dd/mm/yyyy");
  await expect(page.getByTestId("playground-placeholder-hint")).toHaveCount(0);
  const input = page.getByTestId("playground-input");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("12");
  await expect(input).toHaveValue("12/mm/yyyy");
  await page.getByTestId("playground-placeholder-none").check();
  await expect(input).toHaveValue("12/");
  await expect(page.getByTestId("playground-snippet")).toContainText("maskPlaceholder={null}");
});

test("playground keeps its settings in the address and restores them from a link", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  await page.getByTestId("playground-mask").fill("aa-99");
  await page.getByTestId("playground-transform").selectOption("uppercase");
  await page.getByTestId("playground-always-show").check();
  await expect(page).toHaveURL(/#playground\?mask=aa-99&always=1&transform=uppercase$/);
  const link = page.url();

  await page.goto("about:blank");
  await page.goto(link);
  await expect(page.getByTestId("playground-mask")).toHaveValue("aa-99");
  await expect(page.getByTestId("playground-transform")).toHaveValue("uppercase");
  await expect(page.getByTestId("playground-always-show")).toBeChecked();
  await expect(page.getByTestId("playground")).toBeInViewport();
  const input = page.getByTestId("playground-input");
  await expect(input).toHaveValue("__-__");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("kz77");
  await expect(input).toHaveValue("KZ-77");
});

test("playground link restores a preset and the changes made to it", async ({ page }) => {
  await page.goto("/#playground?preset=vin&none=1");
  await expect(page.getByTestId("playground-preset")).toHaveValue("vin");
  await expect(page.getByTestId("playground-placeholder-none")).toBeChecked();
  await expect(page.getByTestId("playground-transform")).toHaveValue("preset");
  await expect(page.getByTestId("playground-snippet")).toContainText("{...vin}");
  await expect(page.getByTestId("playground-snippet")).toContainText("maskPlaceholder={null}");
  const input = page.getByTestId("playground-input");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("wvwo");
  await expect(input).toHaveValue("WVW0");

  await page.getByTestId("playground-preset").selectOption("");
  await page.getByTestId("playground-mask").fill("+7 (999) 999-99-99");
  await page.getByTestId("playground-placeholder-none").uncheck();
  await expect(page).toHaveURL(/\/$/);
});

test("playground follows a link opened in the same tab and ignores unknown settings", async ({ page }) => {
  await page.goto("/#playground?preset=nope&transform=shout&mask=99.99");
  await expect(page.getByTestId("playground-preset")).toHaveValue("");
  await expect(page.getByTestId("playground-mask")).toHaveValue("99.99");
  await expect(page.getByTestId("playground-transform")).toHaveValue("");
  await page.evaluate(() => { window.location.hash = "#playground?preset=kzPhone"; });
  await expect(page.getByTestId("playground-preset")).toHaveValue("kzPhone");
  await expect(page.getByTestId("playground-snippet")).toContainText("{...kzPhone}");
});

test("playground copies its link", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are a Chromium API");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByTestId("playground-preset").selectOption("ruSnils");
  await page.getByTestId("playground-share").click();
  await expect(page.getByTestId("playground-share")).toHaveText("Copied");
  await expect(page.getByTestId("playground-copy")).toHaveText("Copy");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/#playground\?preset=ruSnils$/);
});
