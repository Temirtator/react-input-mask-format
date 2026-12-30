import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "docs-site", "pages");
const repo = "https://github.com/Temirtator/react-input-mask-format";
const demo = "https://temirtator.github.io/react-input-mask-format/";

const layout = [
  { file: "getting-started", title: "Getting started", sections: ["installation", "quick-start", "why-this-fork"] },
  { file: "properties", title: "Properties", sections: ["properties"] },
  { file: "use-mask", title: "useMask hook", sections: ["usemask-hook"] },
  { file: "presets", title: "Presets", sections: ["presets"] },
  { file: "validators", title: "Validators", sections: ["validators"] },
  { file: "numbers", title: "Numbers & currency", sections: ["numbers--currency--react-input-mask-formatnumber"] },
  { file: "time", title: "Time", sections: ["time--react-input-mask-formattime"] },
  { file: "date", title: "Date", sections: ["date--react-input-mask-formatdate"] },
  { file: "cards", title: "Cards", sections: ["cards--react-input-mask-formatcard"] },
  { file: "typescript", title: "TypeScript", sections: ["typescript"] },
  { file: "known-issues", title: "Known issues", sections: ["known-issues"] },
  { file: "recipes", title: "Recipes", sections: ["recipes"] },
  { file: "migration", title: "Migration", sections: ["migration"] }
];

const skipped = ["contents"];

const features = [
  ["Masks", "Strings or arrays of characters and RegExps, custom tokens, transforms, a hook for your own input.", "properties"],
  ["Country presets", "Phones, documents, IBANs and postal codes for twelve countries, with validators.", "presets"],
  ["Numbers and currency", "Thousand separators, decimals, prefixes and suffixes.", "numbers"],
  ["Dates and time", "Day and month clamping, three field orders, 24-hour time.", "date"],
  ["Cards", "Number with brand detection, expiry and CVC.", "cards"],
  ["Forms and UI kits", "react-hook-form, MUI, Ant Design, and migration guides from other libraries.", "recipes"]
];

function slug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

function splitSections(readme) {
  const sections = [];
  let fenced = false;
  for (const line of readme.split("\n")) {
    if (/^(```|~~~)/.test(line)) fenced = !fenced;
    if (!fenced && line.startsWith("## ")) {
      sections.push({ id: slug(line.slice(3)), title: line.slice(3).replace(/`/g, "").trim(), lines: [] });
    }
    if (sections.length) sections[sections.length - 1].lines.push(line);
  }
  return sections;
}

function outsideCode(line, replace) {
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, index) => (index % 2 ? part : replace(part)))
    .join("");
}

function readSections() {
  return splitSections(readFileSync(join(root, "README.md"), "utf8"));
}

export function listPages(sections = readSections()) {
  const known = layout.flatMap(page => page.sections).concat(skipped);
  const missing = known.filter(id => !sections.some(section => section.id === id));
  if (missing.length) {
    throw new Error(
      `docs-site/generate.mjs: README.md has no "## " section for [${missing.join(", ")}]. ` +
        `Update the page list in docs-site/generate.mjs.`
    );
  }
  const extra = sections
    .filter(section => !known.includes(section.id))
    .map(section => ({ file: section.id, title: section.title, sections: [section.id] }));
  return layout.concat(extra);
}

export function generate() {
  const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const sections = readSections();
  const pages = listPages(sections);

  const anchors = new Map();
  for (const page of pages) {
    for (const id of page.sections) {
      let fenced = false;
      for (const line of sections.find(section => section.id === id).lines) {
        if (/^(```|~~~)/.test(line)) fenced = !fenced;
        const heading = !fenced && /^#{2,6} (.*)$/.exec(line);
        if (heading) anchors.set(slug(heading[1]), page.file);
      }
    }
  }

  function link(target, current) {
    if (/^([a-z]+:|\/\/)/i.test(target)) return target;
    if (target.startsWith("#")) {
      const id = target.slice(1);
      const file = anchors.get(id);
      if (!file) throw new Error(`docs-site/generate.mjs: README.md links to #${id}, which is not a heading`);
      return file === current ? target : `./${file}.md${target}`;
    }
    return `${repo}/blob/master/${target}`;
  }

  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  for (const page of pages) {
    const single = page.sections.length === 1;
    const body = [];
    if (!single) body.push(`# ${page.title}`, "");
    for (const id of page.sections) {
      let fenced = false;
      for (const line of sections.find(section => section.id === id).lines) {
        if (/^(```|~~~)/.test(line)) fenced = !fenced;
        if (fenced || /^(```|~~~)/.test(line)) {
          body.push(line);
          continue;
        }
        const heading = /^(#{2,6}) (.*)$/.exec(line);
        if (heading) {
          const level = single && heading[1] === "##" ? "#" : heading[1];
          body.push(`${level} ${heading[2]} {#${slug(heading[2])}}`);
          continue;
        }
        body.push(
          outsideCode(line, text =>
            text.replace(/\]\(([^)\s]+)\)/g, (match, target) => `](${link(target, page.file)})`)
          )
        );
      }
      body.push("");
    }
    const front = ["---", `title: ${JSON.stringify(page.title)}`, "---", "", "::: v-pre", ""];
    writeFileSync(join(out, `${page.file}.md`), front.concat(body, ":::", "").join("\n"));
  }

  const home = [
    "---",
    "layout: home",
    "hero:",
    `  name: ${JSON.stringify(manifest.name)}`,
    `  tagline: ${JSON.stringify(manifest.description)}`,
    "  actions:",
    "    - theme: brand",
    "      text: Get started",
    "      link: /getting-started",
    "    - theme: alt",
    "      text: Live demo and playground",
    `      link: ${demo}`,
    "    - theme: alt",
    "      text: GitHub",
    `      link: ${repo}`,
    "features:",
    ...features.flatMap(([title, details, file]) => [
      `  - title: ${JSON.stringify(title)}`,
      `    details: ${JSON.stringify(details)}`,
      `    link: /${file}`
    ]),
    "---",
    ""
  ];
  writeFileSync(join(out, "index.md"), home.join("\n"));
}
