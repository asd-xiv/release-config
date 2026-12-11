// CommonJS, because `multi-semantic-release` loads `extends` with `require()`.
// `require()` of an ES module returns its namespace, eg. `{ default: config }`,
// and `multi-semantic-release` keeps none of that namespace's keys

/**
 * The `multi-semantic-release` config: release each package of an npm
 * workspace on its own, private ones too.
 *
 * @example
 * // .multi-releaserc
 * { "extends": "@asd14/release-config/multi-semantic-release" }
 */
const config = {
  // Tag and write a GitHub release for a private package too.
  // @semantic-release/npm skips its publish
  ignorePrivate: false,
  // Write a dependency's new version into its dependents as `^<version>`
  deps: { prefix: "^" },
}

module.exports = config
