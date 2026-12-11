import { fileURLToPath } from "node:url"

import load from "@commitlint/load"
import lint from "@commitlint/lint"

const CONFIG_FILE = fileURLToPath(
  new URL("../commitlint/index.js", import.meta.url)
)

const { rules, plugins, parserPreset } = await load({}, { file: CONFIG_FILE })

// `load` types the preset's parser options as unknown. `commitlint`'s CLI
// passes them to `lint` as they are
const parserOpts =
  /** @type {import("@commitlint/types").LintOptions["parserOpts"]} */ (
    parserPreset?.parserOpts
  )

/**
 * Lint a commit message with this package's `commitlint` config, as
 * `commitlint` does with a message from stdin.
 *
 * @param {string} message
 */
const lintMessage = async message => {
  const { valid, errors } = await lint(message, rules, {
    plugins,
    parserOpts,
  })

  return { valid, rules: errors.map(error => error.name).sort() }
}

export { lintMessage }
