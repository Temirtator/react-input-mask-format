import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitepress";
import { generate, listPages } from "../generate.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const readme = join(root, "README.md");
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const repo = "https://github.com/Temirtator/react-input-mask-format";

generate();

export default defineConfig({
  title: manifest.name,
  description: manifest.description,
  base: "/react-input-mask-format/docs/",
  srcDir: "pages",
  outDir: "../dist-demo/docs",
  cacheDir: ".vitepress/cache",
  appearance: "dark",
  lastUpdated: false,
  markdown: { attrs: { disable: false } },
  themeConfig: {
    nav: [
      { text: "Demo and playground", link: "https://temirtator.github.io/react-input-mask-format/", target: "_self" },
      { text: "Changelog", link: `${repo}/blob/master/CHANGELOG.md` },
      { text: "npm", link: "https://www.npmjs.com/package/react-input-mask-format" }
    ],
    sidebar: [{ text: "Guide", items: listPages().map(page => ({ text: page.title, link: `/${page.file}` })) }],
    outline: [2, 3],
    search: { provider: "local" },
    socialLinks: [{ icon: "github", link: repo }],
    editLink: { pattern: `${repo}/edit/master/README.md`, text: "Edit this page in README.md" }
  },
  vite: {
    plugins: [
      {
        name: "readme-pages",
        configureServer(server) {
          server.watcher.add(readme);
          server.watcher.on("change", file => {
            if (file === readme) generate();
          });
        }
      }
    ]
  }
});
