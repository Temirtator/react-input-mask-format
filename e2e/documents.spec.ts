import { test, expect } from "@playwright/test";

const cases: Array<[pack: string, name: string, typed: string, shown: string, valid: boolean | null]> = [
  ["US", "usSsn", "123456789", "123-45-6789", true],
  ["US", "usSsn", "666456789", "666-45-6789", false],
  ["US", "usEin", "123456789", "12-3456789", null],
  ["US", "usZipPlus4", "902101234", "90210-1234", null],
  ["TR", "trTckn", "10000000146", "10000000146", true],
  ["TR", "trTckn", "10000000147", "10000000147", false],
  ["TR", "trVkn", "4540536920", "4540536920", true],
  ["TR", "trIban", "330006100519786457841326", "TR33 0006 1005 1978 6457 8413 26", true],
  ["PL", "plPesel", "44051401359", "44051401359", true],
  ["PL", "plNip", "8567346215", "856-734-62-15", true],
  ["PL", "plNip", "8567346216", "856-734-62-16", false],
  ["PL", "plRegon", "192598184", "192598184", true],
  ["PL", "plIban", "61109010140000071219812874", "PL61 1090 1014 0000 0712 1981 2874", true],
  ["PL", "plPostal", "00950", "00-950", null]
];

for (const [pack, name, typed, shown, valid] of cases) {
  test(`${name}: typing ${typed} shows ${shown}`, async ({ page }) => {
    await page.goto("/");
    await page.getByTestId(`documents-${pack}`).click();
    const input = page.getByTestId(name);
    await input.click();
    await page.waitForTimeout(50);
    await input.pressSequentially(typed);
    await expect(input).toHaveValue(shown);
    await expect(page.getByTestId(`${name}-state`)).toHaveAttribute("data-value", shown);
    if (valid === null) {
      await expect(page.getByTestId(`${name}-valid`)).toHaveCount(0);
    } else {
      await expect(page.getByTestId(`${name}-valid`)).toHaveText(valid ? "✓" : "✗");
    }
  });
}

test("plNip: Backspace over a separator deletes the digit before it", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("documents-PL").click();
  const input = page.getByTestId("plNip");
  await input.click();
  await page.waitForTimeout(50);
  await input.pressSequentially("856734");
  await expect(input).toHaveValue("856-734-__-__");
  await input.press("Backspace");
  await expect(input).toHaveValue("856-73_-__-__");
  await input.pressSequentially("46215");
  await expect(input).toHaveValue("856-734-62-15");
});

test("trIban: a pasted IBAN with its prefix is read whole", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "clipboard permissions are a Chromium API");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByTestId("documents-TR").click();
  const input = page.getByTestId("trIban");
  await input.click();
  await page.waitForTimeout(50);
  await page.evaluate(() => navigator.clipboard.writeText("TR33 0006 1005 1978 6457 8413 26"));
  await input.press("ControlOrMeta+v");
  await expect(input).toHaveValue("TR33 0006 1005 1978 6457 8413 26");
  await expect(page.getByTestId("trIban-valid")).toHaveText("✓");
});
