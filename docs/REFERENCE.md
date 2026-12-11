# Reference - @asd14/release-config

## Table of contents

<!-- vim-markdown-toc GFM -->

- [Domain Vocabulary](#domain-vocabulary)
- [Requirements](#requirements)
- [Commit types](#commit-types)
- [Exports](#exports)
  - [`@asd14/release-config/commitlint`](#asd14release-configcommitlint)
    - [Override `commitlint`](#override-commitlint)
  - [`@asd14/release-config/semantic-release`](#asd14release-configsemantic-release)
    - [Override `semantic-release`](#override-semantic-release)
  - [`@asd14/release-config/semantic-release/with-release-commit`](#asd14release-configsemantic-releasewith-release-commit)
    - [Override the release commit](#override-the-release-commit)
  - [`@asd14/release-config/multi-semantic-release`](#asd14release-configmulti-semantic-release)
    - [Override `multi-semantic-release`](#override-multi-semantic-release)
- [`commitlint` rules](#commitlint-rules)
- [`verify-release`](#verify-release)

<!-- vim-markdown-toc -->

## Domain Vocabulary

| Term                | Means                                                                                                                              |
| :------------------ | :--------------------------------------------------------------------------------------------------------------------------------- |
| **Commit type**     | The type at the start of a commit header, eg. `feat` in `feat(todos): add URL filtering`                                           |
| **Bump**            | The version bump a commit of a type causes: `minor`, `patch` or `none`                                                             |
| **Breaking change** | A commit with `!` after its type and a `BREAKING-CHANGE:` trailer                                                                  |
| **Release commit**  | The commit that `@semantic-release/git` makes with the new version of `package.json` and `package-lock.json`. The tag points to it |

## Requirements

| Package                            | Range     | Needed for                                                                |
| :--------------------------------- | :-------- | :------------------------------------------------------------------------ |
| Node.js                            | `>=26.13` | everything                                                                |
| `@commitlint/cli`                  | `^21`     | required, the `commitlint` config                                         |
| `semantic-release`                 | `^26`     | optional, the two `semantic-release` exports and `multi-semantic-release` |
| `@anolilab/multi-semantic-release` | `^4.6.4`  | optional, the `multi-semantic-release` export                             |

## Commit types

| Type       | Bump  | Section of the release notes |
| :--------- | :---- | :--------------------------- |
| `feat`     | minor | Features                     |
| `fix`      | patch | Bug Fixes                    |
| `perf`     | patch | Performance Improvements     |
| `refactor` | patch | Refactors                    |
| `revert`   | patch | Reverts                      |
| `build`    | none  | Build System                 |
| `docs`     | none  | Documentation                |
| `test`     | none  | Tests                        |
| `style`    | none  | Styles                       |
| `ci`       | none  | CI                           |
| `chore`    | none  | -                            |

A commit bumps the version when it changes the code people install. A `build`
commit changes only the build process, and the published files stay the same: a
build change that alters them is a `refactor`. In a package that publishes its
source as written, a formatting commit alters the published files too:

- Bad: `style: format src/`
- Good: `refactor: format src/`

A breaking change:

```text
feat(todos)!: update TodoList, move the filter from a prop to the URL

BREAKING-CHANGE: `TodoList` does not take a `filter` prop. Link to the
  query param instead, eg. `<TodoList filter="active" />` becomes
  `<TodoList />`, rendered at `/todos?filter=active`
```

- Only a type that bumps may mark a breaking change: a commit cannot break its
  consumers without changing what they install
- A breaking change of a type that bumps releases a major
- Indent each line that wraps the trailer's text, so git reads it as one trailer
- `semantic-release` ignores a breaking change on a type that doesn't bump, eg.
  a `chore!:` committed with `--no-verify`

## Exports

### `@asd14/release-config/commitlint`

The `commitlint` config: Conventional Commits, with the commit types of this
package. A breaking change needs `!`, a type that bumps, and a
`BREAKING-CHANGE:` trailer.

```json
{
  "extends": ["@asd14/release-config/commitlint"]
}
```

The config extends `@commitlint/config-conventional`, and sets the
[`commitlint` rules](#commitlint-rules).

#### Override `commitlint`

A `rules` entry in your `.commitlintrc` replaces the config's entry for that one
rule. `[0]` turns the rule off, and the other rules stay.

```json
{
  "extends": ["@asd14/release-config/commitlint"],
  "rules": {
    "breaking-type-enum": [0]
  }
}
```

### `@asd14/release-config/semantic-release`

The `semantic-release` config: the four default plugins of `semantic-release`
with the [commit types](#commit-types) as release rules, plus
`@semantic-release/exec`, which runs [`verify-release`](#verify-release). It
writes no `CHANGELOG.md`: the release notes go to GitHub releases only.

```json
{
  "$schema": "https://json.schemastore.org/semantic-release.json",
  "branches": ["main"],
  "extends": "@asd14/release-config/semantic-release"
}
```

`semantic-release` runs the plugins one step at a time. Within a step, it runs
them in their order in `plugins`:

| Step               | Plugin                    | Does                                                                           |
| :----------------- | :------------------------ | :----------------------------------------------------------------------------- |
| `verifyConditions` | `npm`, `github`           | check credentials and settings                                                 |
| `analyzeCommits`   | `commit-analyzer`         | pick the next version                                                          |
| `verifyRelease`    | `exec`                    | stop if the tag or the version exists, see [`verify-release`](#verify-release) |
| `generateNotes`    | `release-notes-generator` | write the notes                                                                |
| `prepare`          | `npm`                     | write the version into `package.json`                                          |
| -                  | `semantic-release`        | create and push the tag                                                        |
| `publish`          | `npm`, `github`           | publish to npm, unless `"private": true`, then publish the GitHub release      |
| `success`, `fail`  | `github`                  | comment on released issues and pull requests, or open an issue on failure      |

#### Override `semantic-release`

- An option at the root of `.releaserc` reaches every plugin, unless our config
  sets that option on the plugin
  - Works from the root: `message` of `@semantic-release/git`, `npmPublish` of
    `@semantic-release/npm`
  - Does not work from the root: `releaseRules`, `parserOpts` and `writerOpts`
- `plugins` in your config replaces all the plugins of the config

```json
{
  "extends": "@asd14/release-config/semantic-release",
  "npmPublish": false
}
```

### `@asd14/release-config/semantic-release/with-release-commit`

The `semantic-release` config, plus a release commit: `@semantic-release/git`
commits the new version of `package.json` and `package-lock.json`, and the tag
points to that commit.

```json
{
  "$schema": "https://json.schemastore.org/semantic-release.json",
  "branches": ["main"],
  "extends": "@asd14/release-config/semantic-release/with-release-commit"
}
```

Use it for a repo with one package. Without the release commit, `package.json`
in git keeps the version you wrote. If another repo's npm workspace contains a
clone of yours, npm links your package only when that version matches the range
in each dependent's `package.json`.

The config adds `@semantic-release/git` as the last plugin:

```diff
 | `prepare`          | `npm`                     | write the version into `package.json`                                          |
+| `prepare`          | `git`                     | commit the new version, push it to the release branch                          |
 | -                  | `semantic-release`        | create and push the tag                                                        |
```

The commit is `chore(release): <version> [skip ci]`, plus the release notes.

> [!IMPORTANT]\
> If a ruleset protects the release branch, give `semantic-release` a token that
> may bypass it, eg. an admin's. Set it as the `token` of `actions/checkout` and
> as `GITHUB_TOKEN`

#### Override the release commit

`message` of `@semantic-release/git` works from the root of `.releaserc`, see
[Override `semantic-release`](#override-semantic-release):

```json
{
  "extends": "@asd14/release-config/semantic-release/with-release-commit",
  "message": "chore(release): v${nextRelease.version} [skip ci]\n\n${nextRelease.notes}"
}
```

> [!IMPORTANT]\
> At the root of `.releaserc`, `assets` also sets the files
> `@semantic-release/github` attaches to the GitHub release.

To change only the files of the release commit:

```js
// release.config.mjs
import config from "@asd14/release-config/semantic-release/with-release-commit"

export default {
  ...config,
  branches: ["main"],
  plugins: config.plugins.map(plugin =>
    plugin === "@semantic-release/git"
      ? ["@semantic-release/git", { assets: ["package.json"] }]
      : plugin
  ),
}
```

### `@asd14/release-config/multi-semantic-release`

The `multi-semantic-release` config: release each package of an npm workspace on
its own, private ones too.

```json
{
  "extends": "@asd14/release-config/multi-semantic-release"
}
```

| Key             | Value   | Does                                                                                                |
| :-------------- | :------ | :-------------------------------------------------------------------------------------------------- |
| `ignorePrivate` | `false` | Tag and write a GitHub release for a private package too. `@semantic-release/npm` skips its publish |
| `deps.prefix`   | `"^"`   | Write a dependency's new version into its dependents as `^<version>`                                |

- `multi-semantic-release` releases a package when a commit touches its files
- A dependent gets a patch release when a package in its `dependencies`,
  `peerDependencies` or `optionalDependencies` releases
- A package of the same workspace needs the range `"*"` in git

  ```diff
   // @acme/api/package.json, in git (-) and published (+)
   {
     "dependencies": {
  -    "@acme/core": "*"
  +    "@acme/core": "^1.0.0"
     }
   }
  ```

  - A range like `^1.0.0` in git makes `npm` install the package from the
    registry, because git keeps the version the developer wrote, eg. `0.1.0`

#### Override `multi-semantic-release`

The extended config wins over the keys of your `.multi-releaserc`, so you cannot
change `ignorePrivate` or `deps.prefix` there. A command-line flag overrides
them. The keys our config does not set stay open, eg. `deps.release`:

```json
{
  "extends": "@asd14/release-config/multi-semantic-release",
  "deps": { "release": "inherit" }
}
```

```sh
npx multi-semantic-release --deps.prefix=~
```

## `commitlint` rules

The config sets each rule at level 2, an error.

| Rule                               | Fails a commit that                                                                                                            |
| :--------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `type-enum`                        | has a type that is not in the [commit types](#commit-types)                                                                    |
| `breaking-change-trailer`          | writes a breaking change in any form but a `BREAKING-CHANGE: <text>` trailer, eg. `BREAKING CHANGE: …` or `breaking change: …` |
| `breaking-change-in-trailers`      | has a line after the `BREAKING-CHANGE:` trailer that is neither another trailer nor one of the trailer's own indented lines    |
| `breaking-change-exclamation-mark` | has `!` without a `BREAKING-CHANGE:` trailer, or the other way round                                                           |
| `breaking-type-enum`               | has `!` on a type that doesn't bump                                                                                            |

- `breaking-change-trailer`, `breaking-change-in-trailers` and
  `breaking-type-enum` are the config's own
- `breaking-change-in-trailers`: git does not read the trailer of a message that
  breaks the rule. `semantic-release` copies an unindented line or a paragraph
  after the trailer into the release note

  ```text
  feat!: update TodoList

  BREAKING-CHANGE: `TodoList` does not take a `filter` prop.

  Link to the query param instead.
  ```

## `verify-release`

A shell script that `@semantic-release/exec` runs in the `verifyRelease` step:
stop the release when its tag already exists on origin, or the version of a
public package exists on the registry.

```text
verify-release.sh <git-tag> <version>
```

```sh
sh node_modules/@asd14/release-config/src/semantic-release/verify-release.sh v1.0.0 1.0.0
# stderr: Tag v1.0.0 already exists on origin
# exits 1
```

- It runs before any plugin writes or publishes
- It looks up the tag with `git ls-remote origin`
- It looks up the version with `npm view`, which asks the registry that `npm` is
  configured to use
- It skips the registry for a package with `"private": true`, which
  `@semantic-release/npm` never publishes
- A failed lookup counts as "does not exist"
