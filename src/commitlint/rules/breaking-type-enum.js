/**
 * A `commitlint` rule: a header with `!` has one of the types the rule lists.
 *
 * @type {import("@commitlint/types").Rule<string[]>}
 */
const breakingTypeEnum = (parsed, when = "always", value = []) => {
  const isBreaking = /^\w*(?:\(.*\))?!: /.test(parsed.header ?? "")

  if (!isBreaking || !parsed.type) return [true]

  const isListed = value.includes(parsed.type)

  return [
    when === "never" ? !isListed : isListed,
    `a breaking change must have one of the types [${value.join(", ")}]`,
  ]
}

export { breakingTypeEnum }
