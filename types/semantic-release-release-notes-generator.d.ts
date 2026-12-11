declare module "@semantic-release/release-notes-generator" {
  export function generateNotes(
    pluginConfig: object | undefined,
    context: object
  ): Promise<string>
}
