declare module "@semantic-release/commit-analyzer" {
  export function analyzeCommits(
    pluginConfig: object | undefined,
    context: object
  ): Promise<string | null>
}
