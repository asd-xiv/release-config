import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { lintMessage } from "../../_test-utils/commitlint.js"

describe("commitlint/rules/breaking-change-trailer :: breakingChangeTrailer :: valid", () => {
  test("given [a breaking feat with ! and a BREAKING-CHANGE trailer] should [pass]", async () => {
    const result = await lintMessage(
      "feat(todos)!: update TodoList, move the filter to the URL\n\nBREAKING-CHANGE: `TodoList` does not take a `filter` prop"
    )

    assert.deepEqual(result, { valid: true, rules: [] })
  })
})

describe("commitlint/rules/breaking-change-trailer :: breakingChangeTrailer :: invalid", () => {
  test("given [a breaking change git cannot parse as a trailer] should [fail breaking-change-trailer]", async () => {
    for (const message of [
      "feat!: x\n\nBREAKING CHANGE: y",
      "feat!: x\n\nBREAKING-CHANGE:",
      "feat: x\n\nbreaking change: y",
      "feat: x\n\nbreaking-change: y",
      "feat: x\n\n* BREAKING CHANGE: y",
    ]) {
      assert.deepEqual(
        await lintMessage(message),
        { valid: false, rules: ["breaking-change-trailer"] },
        message
      )
    }
  })
})
