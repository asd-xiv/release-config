import { toBodyLines } from "../utils/body-lines.js"

/**
 * A `commitlint` rule: a line that starts with "breaking change" or
 * "breaking-change", in any case and after any spaces, `*` or `-`, is a
 * `BREAKING-CHANGE: <text>` trailer. git parses no other form as a trailer, and
 * `semantic-release` reads each one as a breaking change.
 *
 * @type {import("@commitlint/types").Rule}
 */
const breakingChangeTrailer = parsed => [
  toBodyLines(parsed).every(
    line =>
      !/^[\s*-]*breaking[ -]change\b/i.test(line) ||
      /^BREAKING-CHANGE: \S/.test(line)
  ),
  "a breaking change must be a `BREAKING-CHANGE: <text>` trailer, in capitals and with a hyphen",
]

export { breakingChangeTrailer }
