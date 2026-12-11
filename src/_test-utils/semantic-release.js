import { analyzeCommits } from "@semantic-release/commit-analyzer"

import config from "../semantic-release/index.js"

/**
 * Split a plugin into its name and its options. A plugin is a name, or a name
 * paired with options.
 *
 * @param {import("semantic-release").PluginSpec} plugin
 */
const splitPlugin = plugin =>
  Array.isArray(plugin)
    ? { name: plugin[0], options: plugin[1] }
    : { name: plugin, options: {} }

/**
 * The options this config gives a plugin.
 *
 * @param {string} name
 */
const findOptions = name =>
  (config.plugins ?? []).map(splitPlugin).find(plugin => plugin.name === name)
    ?.options

/**
 * The context `semantic-release` passes a plugin, with one commit per message.
 *
 * @param {string[]} messages
 */
const toContext = messages => ({
  logger: { log: () => {} },
  commits: messages.map((message, index) => ({ hash: String(index), message })),
  lastRelease: { gitTag: "v1.0.0", version: "1.0.0" },
  nextRelease: { gitTag: "v1.1.0", version: "1.1.0" },
  options: { repositoryUrl: "https://github.com/acme/todo" },
})

/**
 * The bump this package's `semantic-release` config gives commits, newest
 * first.
 *
 * @param {string[]} messages
 * @returns {Promise<string>} `major`, `minor`, `patch` or `none`
 */
const toBump = async messages =>
  (await analyzeCommits(
    findOptions("@semantic-release/commit-analyzer"),
    toContext(messages)
  )) ?? "none"

export { findOptions, toBump, toContext }
