import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const dist = dirname(createRequire(import.meta.url).resolve("react-input-mask-format"));
const read = file => readFileSync(join(dist, "rsc", file), "utf8");
const listed = text => [...text.matchAll(/export \{ ([^}]*) \}/g)].flatMap(match => match[1].split(", "));

for (const entry of ["index", "number", "time", "date", "card"]) {
  assert.doesNotMatch(read(`${entry}.pure.js`), /from\s*["']react["']|use client/, `${entry}.pure.js needs no React`);
  assert.ok(read(`${entry}.client.js`).startsWith('"use client";'), `${entry}.client.js is a client boundary`);
  assert.doesNotMatch(read(`${entry}.js`), /use client/, `${entry}.js is a server module`);
  const plain = await import(`react-input-mask-format${entry === "index" ? "" : `/${entry}`}`);
  assert.deepEqual(listed(read(`${entry}.js`)).sort(), Object.keys(plain).sort(), `${entry}: same exports`);
  const pure = await import(pathToFileURL(join(dist, "rsc", `${entry}.pure.js`)).href);
  for (const name of Object.keys(pure)) assert.ok(!/^use[A-Z]|Format$/.test(name) || name === "formatMask", name);
}

const { formatMask, isMaskComplete } = await import(pathToFileURL(join(dist, "rsc", "index.pure.js")).href);
const { formatNumber } = await import(pathToFileURL(join(dist, "rsc", "number.pure.js")).href);
assert.equal(formatMask("9261234567", { mask: "+7 (999) 999-99-99" }), "+7 (926) 123-45-67");
assert.equal(isMaskComplete("926", { mask: "+7 (999) 999-99-99" }), false);
assert.equal(formatNumber(1234.5, { thousandSeparator: "," }), "1,234.5");
console.log("react-server ok");
