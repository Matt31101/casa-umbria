import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@next/next/no-img-element": "off",
    },
  },
  {
    // Componentes traídos tal cual del registro de React Bits: sus patrones de
    // refs/efectos son válidos en runtime, pero chocan con las reglas nuevas
    // del compilador de React. No se reescriben para poder actualizarlos.
    files: ["src/components/reactbits/**/*.tsx"],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "site-pages/.next/**",
    "site-pages/out/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
    "scripts/**",
  ]),
]);

export default eslintConfig;
