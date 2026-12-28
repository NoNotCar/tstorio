// @ts-check

import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";
import unicorn from "eslint-plugin-unicorn";
import importPlugin from "eslint-plugin-import-x";
import stylistic from "@stylistic/eslint-plugin";

export default defineConfig({
  files: ["./src/**/*.{js,ts}"],
  extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
  plugins: { import: importPlugin, unicorn, stylistic },
  rules: {
    "prefer-const": ["warn", { destructuring: "all" }],
    "no-console": ["warn", { allow: ["warn", "error"] }],
    "arrow-body-style": ["warn", "as-needed"],
    "object-shorthand": ["warn", "always"],
    "no-else-return": ["warn", { allowElseIf: false }],
    "@typescript-eslint/no-unused-vars": [
      "error",
      {
        args: "all",
        argsIgnorePattern: "^_",
        caughtErrors: "all",
        caughtErrorsIgnorePattern: "^_",
        destructuredArrayIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        ignoreRestSiblings: true,
      },
    ],
    "@typescript-eslint/no-use-before-define": "error",
    "@typescript-eslint/no-shadow": ["error", { allow: ["_"] }],
    "import/consistent-type-specifier-style": ["warn", "prefer-top-level"],
    "import/order": [
      "warn",
      {
        groups: [
          "type",
          "external",
          "internal",
          "unknown",
          "parent",
          "sibling",
        ],
        pathGroups: [
          {
            // Minimatch pattern used to match against specifiers
            pattern: "{.,..}/**/*.{jpg,png,svg}",
            // The predefined group this PathGroup is defined in relation to
            group: "sibling",
            // How matching imports will be positioned relative to "group"
            position: "after",
          },
        ],
        "newlines-between": "always",
        distinctGroup: true,
        alphabetize: {
          order: "asc",
          caseInsensitive: true,
        },
      },
    ],
    "unicorn/no-negated-condition": "warn",
    "stylistic/lines-between-class-members": [
      "warn",
      {
        enforce: [
          { blankLine: "always", prev: "*", next: "method" },
          { blankLine: "always", prev: "method", next: "*" },
          { blankLine: "never", prev: "field", next: "field" },
        ],
      },
    ],
  },
  languageOptions: {
    parserOptions: {
      projectService: true,
    },
  },
});
