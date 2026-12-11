/**
 * @typedef {"minor" | "patch" | "none"} Bump
 *
 * @typedef {object} CommitType
 * @property {string} type The type at the start of a commit header, eg.
 *   `feat` in `feat(todos): add URL filtering`
 * @property {Bump} bump The version bump a commit of this type causes
 * @property {string} [section] The heading of the type's section in the
 *   release notes. A type without one stays out of the notes
 */

/**
 * The commit types, in the order of their sections in the release notes.
 *
 * A commit bumps the version when it changes the code people install. A
 * `build` commit changes only the build process, and the published files stay
 * the same: a build change that alters them is a `refactor`. In a package that
 * publishes its source as written, a formatting commit alters the published
 * files too, so it is a `refactor`, not a `style`.
 *
 * Only a type that bumps may mark a breaking change, with `!` and a
 * `BREAKING-CHANGE:` trailer: a commit cannot break its consumers without
 * changing what they install.
 *
 * @type {readonly CommitType[]}
 */
const COMMIT_TYPES = [
  { type: "feat", bump: "minor", section: "Features" },
  { type: "fix", bump: "patch", section: "Bug Fixes" },
  { type: "perf", bump: "patch", section: "Performance Improvements" },
  { type: "refactor", bump: "patch", section: "Refactors" },
  { type: "revert", bump: "patch", section: "Reverts" },
  { type: "build", bump: "none", section: "Build System" },
  { type: "docs", bump: "none", section: "Documentation" },
  { type: "test", bump: "none", section: "Tests" },
  { type: "style", bump: "none", section: "Styles" },
  { type: "ci", bump: "none", section: "CI" },
  { type: "chore", bump: "none" },
]

/** The types whose commits release a version, eg. `feat` */
const BUMP_TYPES = COMMIT_TYPES.filter(({ bump }) => bump !== "none").map(
  ({ type }) => type
)

export { BUMP_TYPES, COMMIT_TYPES }
