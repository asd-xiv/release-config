import { toBodyLines } from "../utils/body-lines.js"

/**
 * Whether a line belongs to git's trailer block: a trailer, eg. `Refs: #12`,
 * or an indented line that wraps the trailer above it.
 *
 * @param {string} line
 * @returns {boolean}
 */
const isTrailerLine = line => /^[\w-]+: \S/.test(line) || /^\s+\S/.test(line)

/**
 * A `commitlint` rule: a `BREAKING-CHANGE:` trailer sits in git's trailer
 * block, so only other trailers and its own indented lines follow it. git does
 * not read the trailer of a message that breaks this rule. `semantic-release`
 * copies an unindented line or a paragraph after the trailer into the release
 * note.
 *
 * @type {import("@commitlint/types").Rule}
 */
const breakingChangeInTrailers = parsed => {
  const lines = toBodyLines(parsed)
  const trailerIndex = lines.findIndex(line =>
    line.startsWith("BREAKING-CHANGE:")
  )

  return [
    trailerIndex === -1 || lines.slice(trailerIndex + 1).every(isTrailerLine),
    "a `BREAKING-CHANGE:` trailer must be in the last paragraph, with its wrapped lines indented",
  ]
}

export { breakingChangeInTrailers }
