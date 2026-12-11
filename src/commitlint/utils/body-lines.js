/**
 * The lines of a commit after its header. They contain git's comment lines,
 * unless `commitlint` reads the message with `--edit`.
 *
 * @param {Parameters<import("@commitlint/types").Rule>[0]} parsed
 * @returns {string[]}
 */
const toBodyLines = parsed =>
  [parsed.body, parsed.footer].filter(Boolean).join("\n").split("\n")

export { toBodyLines }
