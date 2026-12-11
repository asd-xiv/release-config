import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { lintMessage } from "../../_test-utils/commitlint.js"

describe("commitlint/rules/breaking-change-in-trailers :: breakingChangeInTrailers :: valid", () => {
  test("given [a BREAKING-CHANGE trailer last, after other trailers, with a wrapped line] should [pass]", async () => {
    const result = await lintMessage(
      "feat!: update the routes\n\nCo-Authored-By: Ada Lovelace <ada@example.com>\nBREAKING-CHANGE: the routes lost their /v1 prefix. Call /todos, not\n  /v1/todos"
    )

    assert.deepEqual(result, { valid: true, rules: [] })
  })

  test("given [other trailers after the BREAKING-CHANGE trailer] should [pass]", async () => {
    for (const message of [
      "feat!: x\n\nBREAKING-CHANGE: y\nCo-Authored-By: Ada Lovelace <ada@example.com>",
      "feat!: x\n\nBREAKING-CHANGE: y, wrapped\n  on a second line\nRefs: #12",
    ]) {
      assert.deepEqual(
        await lintMessage(message),
        { valid: true, rules: [] },
        message
      )
    }
  })
})

describe("commitlint/rules/breaking-change-in-trailers :: breakingChangeInTrailers :: invalid", () => {
  test("given [a line after the BREAKING-CHANGE trailer that is neither a trailer nor its own indented line] should [fail breaking-change-in-trailers]", async () => {
    for (const message of [
      "feat!: x\n\nBREAKING-CHANGE: y, wrapped\non an unindented line",
      "feat!: x\n\nBREAKING-CHANGE: y\n\nA paragraph",
      "feat!: x\n\nBREAKING-CHANGE: y\n\nCo-Authored-By: Ada Lovelace <ada@example.com>",
    ]) {
      assert.deepEqual(
        await lintMessage(message),
        { valid: false, rules: ["breaking-change-in-trailers"] },
        message
      )
    }
  })
})
