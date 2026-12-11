---
name: use-asd14-release
description: |
  Lints commit messages and releases npm packages with @asd14/release-config,
  through commitlint, semantic-release and multi-semantic-release. Use when the
  project's package.json has @asd14/release-config, when a .commitlintrc,
  .releaserc or .multi-releaserc extends it or its old name
  @asd14/semantic-release-config, or when the User wants a package released from
  its commit messages.
metadata:
  version: "0.1.0"
---

`@asd14/release-config` is ASD14's `commitlint` and `semantic-release` configs,
which agree on what each commit type releases, for a package or an npm
workspace, like `@commitlint/config-conventional` with a `semantic-release`
preset. It doesn't write a `CHANGELOG.md`, the release notes go to GitHub
releases only.

## Features

<!-- sh41: copied from the features at the top of README.md. Update both
together -->

- Both tools read one list of commit types, eg. `feat` releases a minor and
  `fix` a patch. `commitlint` fails a commit with a type outside it, or with `!`
  on a type that doesn't bump, eg. `chore!:`
- `multi-semantic-release` runs the `semantic-release` config once per package,
  on the commits that touch the package's files
- A release stops before it writes anything if its tag exists on origin, or the
  version of a public package exists on npm

## TL;DR

- Add the configs and the tools they extend:\
  `npm install --save-dev @asd14/release-config @commitlint/cli@^21 semantic-release@^26`
- In an npm workspace, add `multi-semantic-release` too:\
  `npm install --save-dev @anolilab/multi-semantic-release@^4`
- Lint each commit message, in `.commitlintrc`:\
  `{ "extends": ["@asd14/release-config/commitlint"] }`
- Lint the message in the `commit-msg` hook, from the file git passes. Through
  stdin, git's comment lines stay in the message:\
  `npx --no -- commitlint --edit "$1"`
- Lint a message you wrote, before you commit it:\
  `printf '%s\n' "$message" | npx commitlint`
- Pick the type by the release it causes:\
  `feat` a minor; `fix`, `perf`, `refactor`, `revert` a patch
- These types don't bump:\
  `build`, `docs`, `test`, `style`, `ci`, `chore`
- Release a major with `!` on a type that bumps, plus a trailer:\
  `feat!: …`, then `BREAKING-CHANGE: …` in the trailers
- Release a repo with one package, in `.releaserc`. On each release,
  `semantic-release` commits the new version to git, in a release commit, and
  tags it:\
  `{ "branches": ["main"], "extends": "@asd14/release-config/semantic-release/with-release-commit" }`
- Release each package of an npm workspace, in `.releaserc`, without a release
  commit:\
  `{ "branches": ["main"], "extends": "@asd14/release-config/semantic-release" }`
- And in its `.multi-releaserc`:\
  `{ "extends": "@asd14/release-config/multi-semantic-release" }`
- Depend on a package of the same workspace, so `npm` links it:\
  `"@acme/core": "*"`
- Name the GitHub repo in each `package.json`. A trusted publish needs
  `repository.url` to match it exactly:\
  `"repository": { "type": "git", "url": "git+https://github.com/acme/todo.git" }`
- Stage a new package at `"version": "0.1.0"`, from its folder, so `npm trust`
  finds it on the registry. In a workspace, stage each package:\
  `npm stage publish --access public --no-workspaces`
- Let the release workflow publish without an npm token, before its first run.
  It needs an account with 2FA and an interactive login, so the User runs it:\
  `npm trust github @acme/todo --file release.yml --repo acme/todo --allow-publish`
- Release from CI:\
  `npx semantic-release`, or `npx multi-semantic-release` in a workspace
- After CI released `1.0.0`, find and reject the staged `0.1.0`:\
  `npm stage list`, then `npm stage reject <stage-id>`
- Migrate a repo from the old name, in `.releaserc`:\
  `"extends": "@asd14/semantic-release-config"` becomes
  `"extends": "@asd14/release-config/semantic-release/with-release-commit"`
- Change the message of the release commit, at the root of `.releaserc`:\
  `"message": "chore(release): v${nextRelease.version} [skip ci]\n\n${nextRelease.notes}"`
- Turn off one `commitlint` rule, in `.commitlintrc`:\
  `"rules": { "breaking-type-enum": [0] }`

## Index

If you are unsure about a topic, read the docs below that cover it, instead of
answering on a guess.

Paths are relative to the package root: the release-config repo, or
`node_modules/@asd14/release-config/` in a project.

- `README.md`
- `docs/REFERENCE.md`
