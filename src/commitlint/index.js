import { BUMP_TYPES, COMMIT_TYPES } from "../contract.js"
import { breakingChangeInTrailers } from "./rules/breaking-change-in-trailers.js"
import { breakingChangeTrailer } from "./rules/breaking-change-trailer.js"
import { breakingTypeEnum } from "./rules/breaking-type-enum.js"

/**
 * The `commitlint` config: Conventional Commits, with the commit types of the
 * contract. A breaking change needs `!`, a type that bumps, and a
 * `BREAKING-CHANGE:` trailer.
 *
 * @type {import("@commitlint/types").UserConfig}
 */
const config = {
  extends: ["@commitlint/config-conventional"],
  plugins: [
    {
      rules: {
        "breaking-change-trailer": breakingChangeTrailer,
        "breaking-change-in-trailers": breakingChangeInTrailers,
        "breaking-type-enum": breakingTypeEnum,
      },
    },
  ],
  rules: {
    "type-enum": [2, "always", COMMIT_TYPES.map(({ type }) => type)],
    "breaking-change-trailer": [2, "always"],
    "breaking-change-in-trailers": [2, "always"],
    "breaking-change-exclamation-mark": [2, "always"],
    // Only a type that bumps may mark a breaking change
    "breaking-type-enum": [2, "always", BUMP_TYPES],
  },
}

export default config
