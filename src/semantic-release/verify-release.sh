#!/bin/sh
# verify-release.sh <git-tag> <version>
#
# Exit 1 when the tag exists on origin, or a public package's version exists
# on npm. A failed lookup counts as "does not exist".

set -eu

if [ -n "$(git ls-remote origin "refs/tags/$1" 2>/dev/null)" ]; then
  printf 'Tag %s already exists on origin\n' "$1" >&2
  exit 1
fi

# `@semantic-release/npm` never publishes a private package
[ "$(node -p 'require("./package.json").private === true')" = true ] && exit 0

_NAME=$(node -p 'require("./package.json").name')

if [ -n "$(npm view "$_NAME@$2" version 2>/dev/null)" ]; then
  printf 'Version %s of %s already exists on npm\n' "$2" "$_NAME" >&2
  exit 1
fi
