import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build, defineConfig } from "tsup";

const clientEntries = ["index", "number", "time", "date", "card"];

const internalProps = [
  "isCharacterAllowedAtPosition", "isCharacterFillingPosition", "isPositionEditable", "isValueEmpty",
  "isValueFilled", "getDefaultSelectionForValue", "getFilledLength", "getStringFillingLengthAtPosition",
  "placeString", "getLeftEditablePosition", "getRightEditablePosition", "countEditablePositionsFrom",
  "getFillingCharacterIndices", "formatValue", "formatControlledValue", "clearRange", "repeatsLiteral",
  "insertCharacterAtPosition", "insertStringAtPosition", "processChange", "maskOptions", "prefixHost",
  "lastEditablePosition", "slots", "fillingIndices", "fillingLengthAt", "maskUtils", "skipped", "getLast",
  "hasLegacyString", "getInputState", "setInputState", "getLastInputState", "getLastSelection",
  "getLastValue", "inputRef", "unbind", "hasSeparator", "thousand", "negative", "frac", "int", "caret", "raw",
  "ranges", "lengths", "gaps", "asciiDigits"
];

const pureEntries: Record<string, string> = {
  index: "src/pure.ts",
  number: "src/number/pure.ts",
  time: "src/time/pure.ts",
  date: "src/date/pure.ts",
  card: "src/card/pure.ts"
};

const mangleProps = new RegExp(`^(${internalProps.join("|")})$`);

async function exportNames(file: string): Promise<string[]> {
  return Object.keys(await import(`${pathToFileURL(resolve(file)).href}?t=${Date.now()}`)).sort();
}

async function writeServerEntries(): Promise<void> {
  await build({
    config: false,
    entry: Object.fromEntries(clientEntries.map(entry => [`${entry}.pure`, pureEntries[entry]])),
    outDir: "dist/rsc",
    format: ["esm"],
    outExtension: () => ({ js: ".js" }),
    splitting: false,
    sourcemap: true,
    clean: false,
    silent: true,
    target: "es2020",
    esbuildOptions(options) {
      options.mangleProps = mangleProps;
    }
  });
  for (const entry of clientEntries) {
    const pure = await exportNames(`dist/rsc/${entry}.pure.js`);
    const client = (await exportNames(`dist/${entry}.js`)).filter(name => !pure.includes(name));
    await writeFile(
      `dist/rsc/${entry}.client.js`,
      `"use client";\nexport { ${client.join(", ")} } from "../${entry}.js";\n`
    );
    await writeFile(
      `dist/rsc/${entry}.js`,
      `export { ${client.join(", ")} } from "./${entry}.client.js";\nexport { ${pure.join(", ")} } from "./${entry}.pure.js";\n`
    );
  }
}

export default defineConfig({
  entry: {
    index: "src/index.tsx",
    presets: "src/presets/index.ts",
    validators: "src/validators/index.ts",
    number: "src/number/index.ts",
    time: "src/time/index.ts",
    date: "src/date/index.ts",
    card: "src/card/index.ts"
  },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  target: "es2020",
  external: ["react"],
  esbuildOptions(options) {
    options.mangleProps = mangleProps;
  },
  onSuccess: writeServerEntries
});
