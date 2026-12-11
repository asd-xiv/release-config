import { fileURLToPath } from "node:url"
import createPreset from "conventional-changelog-conventionalcommits"

import { BUMP_TYPES, COMMIT_TYPES } from "../contract.js"

// The preset's types say it returns `{}`. It returns its parser and writer
// options, among others
const conventionalCommits = /** @type {{ parser: object, writer: object }} */ (
  createPreset({
    // Sections of the release notes, in the order of the contract. The preset
    // leaves out a type with the effect "hidden", unless the commit marks a
    // breaking change. It reads the effect "bump" only in `whatBump`, which
    // `commit-analyzer` does not call.
    types: COMMIT_TYPES.map(({ type, section }) => ({
      type,
      section: section ?? type,
      effect: section ? "bump" : "hidden",
    })),
  })
)

/**
 * Only a type that bumps may mark a breaking change, so `semantic-release`
 * ignores a breaking `chore!:`. `commit-analyzer` falls back to its default
 * rules for a commit no rule here matches, and those release a major for any
 * breaking change. So each type that doesn't bump gets `release: false`.
 */
const RELEASE_RULES = [
  ...BUMP_TYPES.map(type => ({ type, breaking: true, release: "major" })),
  ...COMMIT_TYPES.map(({ type, bump }) => ({
    type,
    release: bump === "none" ? false : bump,
  })),
]

/**
 * Absolute path to `verify-release.sh`. `@semantic-release/exec` runs its
 * command in the project folder, so a relative path would miss the script.
 */
const VERIFY_RELEASE_SCRIPT = fileURLToPath(
  new URL("verify-release.sh", import.meta.url)
)

/**
 * `semantic-release` runs the plugins one step at a time. Within a step, it
 * runs them in their order in `plugins`:
 *
 *   1  verifyConditions  npm, github              check credentials and settings
 *   2  analyzeCommits    commit-analyzer          pick the next version
 *   3  verifyRelease     exec                     stop if the tag or the version exists,
 *                                                 see `verify-release.sh`
 *   4  generateNotes     release-notes-generator  write the notes
 *   5  prepare           npm                      write the version into package.json
 *   6  -                 semantic-release         create and push the tag
 *   7  publish           npm, github              publish to npm, unless `"private": true`,
 *                                                 then publish the GitHub release
 *   8  success, fail     github                   comment on released issues and pull
 *                                                 requests, or open an issue on failure
 *
 * Neither `commit-analyzer` nor `release-notes-generator` loads a preset by
 * name, so both use the preset version this package depends on.
 *
 * @type {import("semantic-release").Options}
 */
const config = {
  plugins: [
    [
      "@semantic-release/commit-analyzer",
      {
        parserOpts: conventionalCommits.parser,
        releaseRules: RELEASE_RULES,
      },
    ],
    [
      "@semantic-release/release-notes-generator",
      {
        parserOpts: conventionalCommits.parser,
        writerOpts: conventionalCommits.writer,
      },
    ],
    [
      "@semantic-release/exec",
      {
        // `exec` fills in each `${nextRelease…}`
        verifyReleaseCmd: `sh "${VERIFY_RELEASE_SCRIPT}" "\${nextRelease.gitTag}" "\${nextRelease.version}"`,
      },
    ],
    "@semantic-release/npm",
    "@semantic-release/github",
  ],
}

export default config
