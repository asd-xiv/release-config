import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { generateNotes } from "@semantic-release/release-notes-generator"

import {
  findOptions,
  toBump,
  toContext,
} from "../_test-utils/semantic-release.js"
import { COMMIT_TYPES } from "../contract.js"

describe("semantic-release :: config :: valid", () => {
  test("given [a commit inside the release rules] should [release its bump]", async () => {
    for (const [message, bump] of Object.entries({
      "feat: x": "minor",
      "fix: x": "patch",
      "perf: x": "patch",
      "refactor: x": "patch",
      "revert: x": "patch",
      "build: x": "none",
      "docs: x": "none",
      "test: x": "none",
      "style: x": "none",
      "ci: x": "none",
      "chore: x": "none",
      "feat!: x\n\nBREAKING-CHANGE: y": "major",
      "fix!: x\n\nBREAKING-CHANGE: y": "major",
    })) {
      assert.equal(await toBump([message]), bump, message)
    }
  })

  test("given [a commit of each type in the contract] should [write the contract's sections, in its order]", async () => {
    const notes = await generateNotes(
      findOptions("@semantic-release/release-notes-generator"),
      toContext(COMMIT_TYPES.map(({ type }) => `${type}: change`))
    )

    const sections = [...notes.matchAll(/^### (.+)$/gm)].map(match => match[1])
    const contractSections = COMMIT_TYPES.flatMap(({ section }) =>
      section ? [section] : []
    )

    assert.deepEqual(sections, contractSections)
  })
})

describe("semantic-release :: config :: edge", () => {
  // A commit can skip commitlint, eg. with `git commit --no-verify`
  test("given [a breaking change commitlint rejects] should [release a major only for a type that bumps]", async () => {
    for (const [message, bump] of Object.entries({
      "chore!: x": "none",
      "docs: x\n\nBREAKING CHANGE: y": "none",
      "feat!: x": "major",
    })) {
      assert.equal(await toBump([message]), bump, message)
    }
  })
})
