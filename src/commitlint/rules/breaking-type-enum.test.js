import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { lintMessage } from "../../_test-utils/commitlint.js"

describe("commitlint/rules/breaking-type-enum :: breakingTypeEnum :: valid", () => {
  test("given [! on a type that bumps] should [pass]", async () => {
    for (const type of ["feat", "fix", "perf", "refactor", "revert"]) {
      const message = `${type}!: x\n\nBREAKING-CHANGE: y`

      assert.deepEqual(
        await lintMessage(message),
        { valid: true, rules: [] },
        message
      )
    }
  })

  test("given [a type that doesn't bump, without !] should [pass]", async () => {
    const result = await lintMessage("chore: update the scripts")

    assert.deepEqual(result, { valid: true, rules: [] })
  })
})

describe("commitlint/rules/breaking-type-enum :: breakingTypeEnum :: invalid", () => {
  test("given [! on a type that doesn't bump] should [fail breaking-type-enum]", async () => {
    for (const type of ["build", "docs", "test", "style", "ci", "chore"]) {
      const message = `${type}!: x\n\nBREAKING-CHANGE: y`

      assert.deepEqual(
        await lintMessage(message),
        { valid: false, rules: ["breaking-type-enum"] },
        message
      )
    }
  })
})
