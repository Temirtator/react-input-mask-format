import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// package.json has "type": "module" — __dirname недоступен в ESM-конфиге
const dirname = path.dirname(fileURLToPath(import.meta.url));

const { version } = JSON.parse(readFileSync(path.resolve(dirname, "../package.json"), "utf8")) as { version: string };

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
  base: "/react-input-mask-format/",
  build: { outDir: "../dist-demo", emptyOutDir: true },
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^react-input-mask-format\/presets$/, replacement: path.resolve(dirname, "../src/presets/index.ts") },
      { find: /^react-input-mask-format\/validators$/, replacement: path.resolve(dirname, "../src/validators/index.ts") },
      { find: /^react-input-mask-format\/number$/, replacement: path.resolve(dirname, "../src/number/index.ts") },
      { find: /^react-input-mask-format\/time$/, replacement: path.resolve(dirname, "../src/time/index.ts") },
      { find: /^react-input-mask-format\/date$/, replacement: path.resolve(dirname, "../src/date/index.ts") },
      { find: /^react-input-mask-format\/card$/, replacement: path.resolve(dirname, "../src/card/index.ts") },
      { find: /^react-input-mask-format$/, replacement: path.resolve(dirname, "../src/index.tsx") }
    ]
  }
});
