import js from "@eslint/js"
import globals from "globals"

export default [
  {
    files: ["src/**/*.js", "src/**/*.cjs", "eslint.config.js"],
    ...js.configs.recommended,
    languageOptions: { globals: globals.node },
  },
  {
    files: ["src/**/*.cjs"],
    languageOptions: { sourceType: "commonjs" },
  },
]
