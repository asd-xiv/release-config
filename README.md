[![Release](https://github.com/asd-xiv/release-config/actions/workflows/main.yml/badge.svg?branch=main)](https://github.com/asd-xiv/release-config/actions/workflows/main.yml)
[![npm version](https://img.shields.io/npm/v/@asd14/release-config.svg)](https://www.npmjs.com/package/@asd14/release-config)

# @asd14/release-config

> ASD14's `commitlint` and `semantic-release` configs, which agree on what each
> commit type releases, for a package or an npm workspace.

**📏 One set of rules for two tools**\
Both tools read one list of [commit types](docs/REFERENCE.md#commit-types), eg.
`feat` releases a minor and `fix` a patch. `commitlint` fails a commit with a
type outside it, or with `!` on a type that doesn't bump, eg. `chore!:`

**📦 One release per package of an npm workspace**\
`multi-semantic-release` runs the `semantic-release` config once per package, on
the commits that touch the package's files

**🛑 No repeated release**\
A release stops before it writes anything if its tag exists on origin, or the
version of a public package exists on npm

> [!IMPORTANT]\
> Needs a GitHub repo, because the config publishes a GitHub release with
> `@semantic-release/github`. Needs Node.js `>=26.13`

## Table of contents

<!-- vim-markdown-toc GFM -->

- [Install](#install)
- [How to](#how-to)
  - [Lint each commit message](#lint-each-commit-message)
  - [Publish an independent npm package](#publish-an-independent-npm-package)
  - [Publish the packages of an npm workspace](#publish-the-packages-of-an-npm-workspace)
- [More docs](#more-docs)
- [Develop](#develop)
- [License](#license)

<!-- vim-markdown-toc -->

## Install

```sh
npm install --save-dev @asd14/release-config @commitlint/cli@^21
```

## How to

### Lint each commit message

1. **Extend the config**

   In your `.commitlintrc`:

   ```json
   {
     "extends": ["@asd14/release-config/commitlint"]
   }
   ```

2. **Lint each commit in a `commit-msg` hook**

   In `.githook/commit-msg`:

   ```sh
   #!/bin/sh

   npx --no -- commitlint --edit "$1"
   ```

   > [!IMPORTANT]\
   > Do not pipe the message through stdin: git's comment lines stay in the
   > message, after the `BREAKING-CHANGE:` trailer, and `commitlint` fails the
   > commit

   Make the hook run, in this clone and in each clone after `npm install`:

   ```sh
   chmod +x .githook/commit-msg
   npm pkg set scripts.prepare="git config --local core.hooksPath .githook"
   npm run prepare
   ```

   Try it:

   ```sh
   git commit --allow-empty -m "wip: try it"
   # stderr: ✖   type must be one of [feat, fix, perf, refactor, revert, build, docs, test, style, ci, chore] [type-enum]
   ```

3. **Lint the title of each pull request**

   In CI, on each pull request, with its title in `PR_TITLE`:

   ```sh
   printf '%s\n' "$PR_TITLE" | npx commitlint
   ```

   > [!NOTE]\
   > A squash merge of more than one commit takes the PR title as the commit
   > subject, and the hook never sees it. Run the check again when the title
   > changes

### Publish an independent npm package

Do [Lint each commit message](#lint-each-commit-message) first.

A repo with one package. On each release, `semantic-release` commits the new
version to git, in a _release commit_, and tags it. CI releases it, with npm
trusted publishing: no npm token.

1. **Install `semantic-release`**

   ```sh
   npm install --save-dev semantic-release@^26
   ```

2. **Set up `semantic-release`**

   In your `.releaserc`:

   ```json
   {
     "$schema": "https://json.schemastore.org/semantic-release.json",
     "branches": ["main"],
     "extends": "@asd14/release-config/semantic-release/with-release-commit"
   }
   ```

   Without the release commit, `package.json` in git keeps the version you
   wrote. If another repo's npm workspace contains a clone of yours, npm links
   your package only when that version matches the range in each dependent's
   `package.json`.

3. **Name the repo in `package.json`**

   ```json
   {
     "name": "@acme/api",
     "repository": {
       "type": "git",
       "url": "git+https://github.com/acme/api.git"
     }
   }
   ```

   > [!IMPORTANT]\
   > A trusted publish fails unless `repository.url` matches your GitHub repo
   > exactly

4. **Stage the package once, and trust the workflow**

   `npm trust` needs the package on the registry already. The first release is
   `1.0.0`, so stage a lower version, from the folder of the package:

   ```sh
   npm pkg set version=0.1.0
   npm login
   npm stage publish --access public --no-workspaces
   npm trust github @acme/api --file release.yml --repo acme/api --allow-publish
   ```

   - A staged version sits on the registry, not available for public access,
     until a maintainer approves or rejects it
   - Staging a new package creates a placeholder version `0.0.0-stage` on the
     registry, tagged `latest`, until the first release. `npm trust` finds the
     package by it
   - `--no-workspaces`: if your repo sits inside an npm workspace, `npm stage`
     stages the root package of the workspace without it
   - `npm trust` needs an account with 2FA and an interactive login. A token
     that bypasses 2FA does not work

   > [!IMPORTANT]\
   > npm does not check the workflow file when you save the trust. `--file` must
   > name the workflow of the next step

5. **Release from CI**

   On each push to `main`, eg. in `.github/workflows/release.yml`:

   ```sh
   npx semantic-release
   ```

   > [!IMPORTANT]\
   > The job needs an OIDC token for npm trusted publishing, eg.
   > `id-token: write` in GitHub Actions, and a `GITHUB_TOKEN` that may write
   > contents, issues and pull requests, for the GitHub release and its comments

   > [!IMPORTANT]\
   > The release commit goes to `main`. If a ruleset protects it, see
   > [`with-release-commit`](docs/REFERENCE.md#asd14release-configsemantic-releasewith-release-commit)
   > for the token the release needs

6. **Push a `feat` commit**

   ```sh
   git commit -m "feat: add the first feature"
   git push
   ```

   CI publishes the package to npm and a GitHub release. When it ends, get the
   release commit:

   ```sh
   git pull && git log -1 --oneline --decorate
   # => 1a2b3c4 (HEAD -> main, tag: v1.0.0, origin/main) chore(release): 1.0.0 [skip ci]
   ```

7. **Reject the staged `0.1.0`**

   ```sh
   npm stage list
   npm stage reject <stage-id>
   ```

   `<stage-id>` is the id of `0.1.0` in the list.

### Publish the packages of an npm workspace

Do [Lint each commit message](#lint-each-commit-message) first.

A repo with a `workspaces` field:

```text
acme/mono/
├── package.json     # "workspaces": ["packages/*"]
└── packages/
    ├── core/        # @acme/core
    └── api/         # @acme/api, depends on @acme/core
```

`multi-semantic-release` commits no version to git, so the packages of the
workspace depend on each other with `"*"` (step 3). CI releases them, with npm
trusted publishing: no npm token.

1. **Install `semantic-release` and `multi-semantic-release`**

   In the root of the workspace:

   ```sh
   npm install --save-dev semantic-release@^26 @anolilab/multi-semantic-release@^4
   ```

2. **Set up `semantic-release` and `multi-semantic-release`**

   In your `.releaserc`:

   ```json
   {
     "$schema": "https://json.schemastore.org/semantic-release.json",
     "branches": ["main"],
     "extends": "@asd14/release-config/semantic-release"
   }
   ```

   In your `.multi-releaserc`:

   ```json
   {
     "extends": "@asd14/release-config/multi-semantic-release"
   }
   ```

   The config releases every package, private ones too. Each gets a tag and a
   GitHub release. `@semantic-release/npm` skips the publish of a private one.

3. **Depend on a package of the same workspace with `"*"`**

   ```diff
    // @acme/api/package.json, in git (-) and published (+)
    {
      "dependencies": {
   -    "@acme/core": "*"
   +    "@acme/core": "^1.0.0"
      }
    }
   ```

   > [!IMPORTANT]\
   > A range like `^1.0.0` in git makes `npm` install the package from the
   > registry, not link it. The release commits no version, so in git
   > `@acme/core` keeps the version you wrote, eg. `0.1.0`, which `^1.0.0` does
   > not match

4. **Name the repo in each `package.json`**

   ```json
   {
     "name": "@acme/core",
     "repository": {
       "type": "git",
       "url": "git+https://github.com/acme/mono.git"
     }
   }
   ```

   > [!IMPORTANT]\
   > A trusted publish fails unless `repository.url` matches your GitHub repo
   > exactly

5. **Stage each package once, and trust the workflow**

   `npm trust` needs the packages on the registry already. The first release of
   each package is `1.0.0`, so stage `0.1.0` of each package, from its own
   folder:

   ```sh
   npm pkg set version=0.1.0 --workspaces
   npm login
   (cd packages/core && npm stage publish --access public --no-workspaces)
   (cd packages/api && npm stage publish --access public --no-workspaces)
   npm trust github @acme/core --file release.yml --repo acme/mono --allow-publish
   npm trust github @acme/api --file release.yml --repo acme/mono --allow-publish
   ```

   - A staged version sits on the registry, not available for public access,
     until a maintainer approves or rejects it
   - `--no-workspaces`: without it, `npm stage` run in a package's folder stages
     the root package of the workspace
   - Staging a new package creates a placeholder version `0.0.0-stage` on the
     registry, tagged `latest`, until the first release. `npm trust` finds the
     package by it
   - `npm trust` needs an account with 2FA and an interactive login. A token
     that bypasses 2FA does not work

   > [!IMPORTANT]\
   > npm does not check the workflow file when you save the trust. `--file` must
   > name the workflow of the next step

6. **Release from CI**

   On each push to `main`, eg. in `.github/workflows/release.yml`, from the root
   of the workspace:

   ```sh
   npx multi-semantic-release
   ```

   > [!IMPORTANT]\
   > The job needs an OIDC token for npm trusted publishing, eg.
   > `id-token: write` in GitHub Actions, and a `GITHUB_TOKEN` that may write
   > contents, issues and pull requests, for the GitHub release and its comments

7. **Push a `feat` commit to a package**

   ```sh
   git commit -m "feat: add parse to core"
   git push
   ```

   CI publishes `@acme/core` to npm and a GitHub release. `@acme/api` releases
   too, because it depends on `@acme/core`. When it ends, get the tags:

   ```sh
   git fetch --tags && git tag
   # => @acme/api@1.0.0
   # => @acme/core@1.0.0
   ```

   A package that depends on a released package, in its `dependencies`,
   `peerDependencies` or `optionalDependencies`, gets a patch release.

8. **Reject each staged `0.1.0`**

   ```sh
   npm stage list
   npm stage reject <stage-id>
   ```

   `<stage-id>` is the id of a `0.1.0` in the list. Reject each one.

## More docs

- **Reference**: the commit types, the `commitlint` rules, each export and how
  to override it, in [docs/REFERENCE.md](docs/REFERENCE.md)
- **Release history**: what each version added, fixed and removed, in
  [GitHub releases](https://github.com/asd-xiv/release-config/releases)

## Develop

```text
release-config/
├── .ai/
│   └── skills/                   # the use-asd14-release Skill
├── docs/                         # REFERENCE.md
└── src/
    ├── contract.js               # commit types, bumps, sections
    ├── commitlint/               # the commitlint config and its rules
    ├── semantic-release/         # the semantic-release configs, verify-release.sh
    └── multi-semantic-release/   # the multi-semantic-release config
```

| Script              | Does                                   |
| :------------------ | :------------------------------------- |
| `npm run lint`      | Runs ESLint and checks Prettier        |
| `npm run typecheck` | Runs `tsc`                             |
| `npm run unit-test` | Runs the tests with `node --test`      |
| `npm run format`    | Formats the code with Prettier, ESLint |

## License

MIT
