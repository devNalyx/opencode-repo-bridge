import { execFile } from "node:child_process"
import { promisify } from "node:util"
import { Plugin } from "@opencode/plugin"
import { bridgeToken, bridgeURL, commandPrompt, commands, repoFromRemote } from "./bridge.ts"

const run = promisify(execFile)

async function currentRepo(directory: string): Promise<string | undefined> {
  try {
    const { stdout } = await run("git", ["remote", "get-url", "origin"], { cwd: directory, timeout: 5000 })
    return repoFromRemote(stdout)
  } catch {
    return undefined
  }
}

export default Plugin.define({
  id: "repo-bridge",
  async setup(ctx) {
    const url = bridgeURL(ctx.options.url)
    const token = bridgeToken(process.env)

    if (!token) {
      console.warn(
        "opencode-repo-bridge: set BRIDGE_TOKEN (a Bridge agent key) or BRIDGE_GITHUB_TOKEN, then run: opencode service restart",
      )
    }

    await ctx.mcp.transform((editor) => {
      // A "bridge" server in the user's own config wins.
      if (!token || editor.get("bridge")) return
      editor.set("bridge", { type: "remote", url, oauth: false, headers: { Authorization: `Bearer ${token}` } })
    })

    await ctx.command.transform((editor) => {
      for (const command of commands) {
        editor.add({
          name: command.name,
          description: command.description,
          execute: async ({ sessionID, prompt, delivery }) => {
            const repo = await currentRepo(ctx.location.directory)
            await ctx.session.prompt({ ...prompt, sessionID, text: commandPrompt(command, prompt.text, repo), delivery })
          },
        })
      }
    })
  },
})
