import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

export default tseslint.config(
  {
    ignores: [
      "dist", "dist-demo", "lib", "node_modules", "test-results", "playwright-report",
      "*.config.js", "eslint.config.mjs", "smoke", "examples", "docs-site/pages", "docs-site/.vitepress/cache"
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-hooks/exhaustive-deps": ["warn", { additionalHooks: "useIsomorphicLayoutEffect" }],
      "react-hooks/refs": "off",
      "react-hooks/immutability": "off"
    }
  },
  {
    files: ["tests/**/*.{ts,tsx}"],
    rules: {
      "react-hooks/globals": "off"
    }
  }
);
