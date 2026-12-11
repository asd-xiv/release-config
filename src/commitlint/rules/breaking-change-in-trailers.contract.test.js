import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { generateNotes } from "@semantic-release/release-notes-generator"

import { findOptions, toContext } from "../../_test-utils/semantic-release.js"

// Ensure the release notes keep what `breaking-change-in-trailers` allows. The
// rule passes a trailer with indented lines and other trailers after it,
// because `conventional-commits-parser` keeps the indented lines in the note
// and ends the note at the next trailer. A parser update that changes either
// fails here, not in a release note
describe("commitlint/rules/breaking-change-in-trailers :: generateNotes :: valid", () => {
  test("given [a BREAKING-CHANGE trailer with a wrapped line, then another trailer] should [write the trailer's text and its wrapped line into the notes, without the other trailer]", async () => {
    const notes = await generateNotes(
      findOptions("@semantic-release/release-notes-generator"),
      toContext([
        "feat!: drop x\n\nBREAKING-CHANGE: x is gone, wrapped\n  on a second line\nCo-Authored-By: Ada Lovelace <ada@example.com>",
      ])
    )

    assert.match(notes, /x is gone, wrapped/)
    assert.match(notes, /on a second line/)
    assert.doesNotMatch(notes, /Co-Authored-By/)
  })
})
