import { test, expect } from "@playwright/test";

const MESSAGE = "Enter all 10 digits of the number";

test("a required masked field blocks the form until the mask is complete", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("validity-phone");
  const submit = page.getByTestId("validity-submit");
  const status = page.getByTestId("validity-status");

  await submit.click();
  await expect(status).toHaveText(MESSAGE);
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("+7 (7__) ___-__-__");
  await page.waitForTimeout(50);
  await input.pressSequentially("0112");
  await expect(input).toHaveValue("+7 (701) 12_-__-__");
  await input.press("Enter");
  await expect(status).toHaveText(MESSAGE);
  expect(await input.evaluate((el: HTMLInputElement) => el.matches(":invalid"))).toBe(true);

  await input.pressSequentially("34567");
  await expect(input).toHaveValue("+7 (701) 123-45-67");
  expect(await input.evaluate((el: HTMLInputElement) => el.matches(":valid"))).toBe(true);
  await input.press("Enter");
  await expect(status).toHaveText("sent +7 (701) 123-45-67");
});

test("a required masked field left with only its prefix stays invalid after blur", async ({ page }) => {
  await page.goto("/");
  const input = page.getByTestId("validity-phone");
  await input.click();
  await expect(input).toHaveValue("+7 (7__) ___-__-__");
  await page.getByTestId("validity-status").click();
  await expect(input).toHaveValue("");
  expect(await input.evaluate((el: HTMLInputElement) => el.validationMessage)).toBe(MESSAGE);
});
