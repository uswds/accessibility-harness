import eslint from "@eslint/js";
import prettier from "eslint-config-prettier";
import importPlugin from "eslint-plugin-import-x";
import noUnsanitized from "eslint-plugin-no-unsanitized";
import globals from "globals";

export default [
  {
    ignores: [
      ".uswds/",
      "packages/",
      "dist/",
      "node_modules/",
      ".native-tools/",
      "test-results/",
      "requirements-report/",
    ],
  },
  eslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: {
        ...globals.node,
        // Browser globals used inside page.evaluate callbacks.
        window: "readonly",
        document: "readonly",
        navigator: "readonly",
        getComputedStyle: "readonly",
        customElements: "readonly",
        HTMLElement: "readonly",
        Node: "readonly",
        NodeFilter: "readonly",
        CSS: "readonly",
      },
    },
    plugins: {
      // Registered as "import" so eslint-disable comments keep working.
      import: importPlugin,
      "no-unsanitized": noUnsanitized,
    },
    rules: {
      "no-param-reassign": ["error", { props: false }],
      "no-shadow": "error",
      "no-use-before-define": [
        "error",
        { functions: false, classes: true, variables: true },
      ],
      eqeqeq: ["error", "always", { null: "ignore" }],
      "no-return-assign": ["error", "always"],
      "no-loop-func": "error",
      "no-self-compare": "error",
      "no-unmodified-loop-condition": "error",
      "no-unused-expressions": [
        "error",
        { allowShortCircuit: true, allowTernary: true },
      ],
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-extend-native": "error",
      "no-new-wrappers": "error",
      "no-var": "error",
      "prefer-const": [
        "error",
        { destructuring: "all", ignoreReadBeforeAssign: true },
      ],
      "no-plusplus": ["error", { allowForLoopAfterthoughts: true }],
      curly: ["error", "multi-line"],
      "no-underscore-dangle": "warn",
      "import/no-extraneous-dependencies": ["error", { devDependencies: true }],
      "import/no-unresolved": "error",
      "no-unsanitized/method": "error",
      "no-unsanitized/property": "error",
    },
  },
  prettier,
];
