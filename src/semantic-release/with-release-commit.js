import config from "./index.js"

/**
 * The `semantic-release` config, plus a release commit:
 * `@semantic-release/git` commits the new version of `package.json` and
 * `package-lock.json`, and the tag points to that commit.
 *
 * Use it for a package that other repos depend on. npm workspaces link a
 * package from another repo only when its version in git matches the range.
 *
 * @example
 * // .releaserc
 * { "extends": "@asd14/release-config/semantic-release/with-release-commit" }
 *
 * @type {import("semantic-release").Options}
 */
const withReleaseCommit = {
  ...config,
  plugins: [...(config.plugins ?? []), "@semantic-release/git"],
}

export default withReleaseCommit
