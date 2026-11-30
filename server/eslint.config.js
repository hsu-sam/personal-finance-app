import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import node from "eslint-plugin-n";
import prettier from "eslint-plugin-prettier/recommended";
import globals from "globals";

export default tseslint.config(
  { ignores: ["dist/**", "node_modules/**"] },
  eslint.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      "prettier/prettier": "error",
      "spaced-comment": "off",
      "no-console": "warn",
      "consistent-return": "off",
      "func-names": "off",
      "object-shorthand": "off",
      "no-process-exit": "off",
      "no-param-reassign": "off",
      "no-return-await": "off",
      "no-underscore-dangle": "off",
      "class-methods-use-this": "off",
      "prefer-destructuring": ["error", { object: true, array: false }],
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "req|res|next|val" },
      ],
    },
  },
  {
    ...node.configs["flat/recommended-module"],
    files: ["src/**/*.{js,ts}"],
    rules: {
      ...node.configs["flat/recommended-module"].rules,
      // Type-only imports are erased at compile time, so a devDependency such
      // as openapi-types never has to be installed in production.
      "n/no-unpublished-import": ["error", { ignoreTypeImport: true }],
    },
  },
  prettier,
);
