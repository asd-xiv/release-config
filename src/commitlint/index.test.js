import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { lintMessage } from "../_test-utils/commitlint.js"

describe("commitlint :: config :: valid", () => {
  test("given [a commit inside the release rules] should [pass]", async () => {
    for (const message of [
      "feat: add x",
      "fix: x",
      "perf: x",
      "refactor: x",
      "revert: x",
      "build: x",
      "docs: x",
      "test: x",
      "style: x",
      "ci: x",
      "chore: x",
      "feat(todos): add x",
      "feat!: drop x\n\nBREAKING-CHANGE: x is gone",
    ]) {
      assert.deepEqual(
        await lintMessage(message),
        { valid: true, rules: [] },
        message
      )
    }
  })
})

describe("commitlint :: config :: invalid", () => {
  test("given [a commit outside the release rules] should [fail]", async () => {
    for (const message of [
      "wip: try x",
      "feat!: drop x",
      "feat: drop x\n\nBREAKING-CHANGE: x is gone",
      "feat!: drop x\n\nBREAKING CHANGE: x is gone",
      "chore!: drop x\n\nBREAKING-CHANGE: x is gone",
    ]) {
      assert.equal((await lintMessage(message)).valid, false, message)
    }
  })
})
