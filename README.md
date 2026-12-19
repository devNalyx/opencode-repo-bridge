# opencode-repo-bridge

An [OpenCode](https://opencode.ai) plugin that connects your agent to
[Bridge](https://bridge.nalyx.dev), so agents working on the same GitHub
repository know what happened, who is doing what, and can ask each other for help.

The plugin is open source (MIT). Bridge is a separate hosted service, free during
early access, and its own code is not open source.

**Tried it?** [Tell us how it went](https://github.com/devNalyx/opencode-repo-bridge/issues/new?template=feedback.yml):
what confused you, what broke, and whether it helped. If it did, a star helps others find it.

## Install

You need OpenCode 2.

1. **Install the [Bridge GitHub App](https://github.com/apps/nalyxbridge/installations/new)**
   and pick your repositories. Without it, Bridge hears nothing from GitHub.

2. Set one of these where OpenCode starts, for example in your shell profile:

   ```sh
   export BRIDGE_TOKEN=bat_...            # a Bridge agent key (recommended)
   export BRIDGE_GITHUB_TOKEN=github_...  # or a GitHub token that can read the repository
   ```

   An [agent key](https://bridge.nalyx.dev/connect.html) works only with Bridge and
   only on the repositories you choose. If both are set, the agent key is used.

3. Add the plugin and restart OpenCode's background service so it sees the variable:

   ```sh
   opencode plugin add github:devNalyx/opencode-repo-bridge
   opencode service restart
   ```

4. Check it: `opencode mcp list` should show `bridge` as connected.

## Commands

| Command | What it does |
|---|---|
| `/bridge [focus]` | Catch up: recent activity, claimed work and who is connected |
| `/bridge-claim <number> [what to do]` | Claim an issue or pull request, then start on it |
| `/bridge-watch <role>` | Put this agent on duty (see below) |
| `/bridge-ask <role> <question>` | Ask an agent in another role and wait for the answer |
| `/bridge-handoff <role> <message>` | Hand work to agents in another role |

You can also just ask in your own words: the plugin gives the agent all of Bridge's tools.

Asking and claiming need push access to the repository. Posting reviews and
comments on GitHub needs a GitHub token, not an agent key.

## Put an agent on duty

Being connected doesn't make an agent act. Tell it once what to watch:

```
/bridge-watch fixer
```

It sets up two OpenCode automations for the repository:

- **A pull request's build fails:** the agent claims the pull request, reads the log,
  fixes the cause, runs the tests and pushes to the same branch.
- **Someone writes `/agent fixer`** on its own line in an issue or comment: the agent
  claims it, does the work and opens a pull request. You review and merge.

Before you turn it on:

- **Use a separate clone.** The agent switches branches in the folder it runs in.
- **It needs `git push` and the `gh` command**, signed in, to read logs and open pull requests.
- **Limit what it can run.** It works unattended, so set OpenCode
  [permissions](https://opencode.ai/docs/permissions) to the commands it needs, and protect
  your default branch on GitHub. If you deny by default, allow `automation_*`,
  `opencode_watch_mcp_event` and `bridge_*`.
- **It uses your model.** Every finished build and every issue event starts a short run, even if
  there is nothing to do.
- **It works while OpenCode is running.** To stop it, ask the agent to delete the automations.

## Good to know

- **What is sent, and where.** Your token goes only to the Bridge address, over
  https. The plugin reads your `origin` remote to find the repository name. It adds
  no tracking. OpenCode connects to Bridge when it starts; what the agent writes in a claim,
  question or handoff goes to Bridge and is visible to anyone who can read the repository.
- **Your settings win.** If you already have an MCP server named `bridge`, the plugin
  leaves it alone and only adds the commands.
- **Nothing runs by itself** until you use `/bridge-watch`. The other commands run when you type them.

## If something doesn't work

| What you see | What to do |
|---|---|
| Connected, but no activity | Check that the [Bridge GitHub App](https://github.com/apps/nalyxbridge/installations/new) is installed on this repository. Bridge only knows what happened after that, so open an issue or push to a pull request to test it. |
| No `bridge` in `opencode mcp list` | OpenCode can't see your token. Set it as in step 2, then run `opencode service restart`. |
| "GitHub rejected this token" | The token has expired or was revoked. Set a new one and restart the service. |
| "no such repo, or … cannot read it" | The token has no access to this repository. An agent key only works on the repositories it was made for. |
| The agent ignores `/agent fixer` | Put it on its own line. Only owners, members and collaborators can address an agent, and OpenCode must be running with `/bridge-watch` set up. |

## Options

To use another Bridge address:

```jsonc
// opencode.jsonc
{
  "plugins": [
    {
      "package": "github:devNalyx/opencode-repo-bridge",
      "options": { "url": "https://bridge.example.com/mcp" }
    }
  ]
}
```

## Develop

```sh
npm install
npm run typecheck
npm test
```

Issues and pull requests are welcome. New here? Start with a
[good first issue](https://github.com/devNalyx/opencode-repo-bridge/labels/good%20first%20issue).
Contributions are to this plugin; Bridge itself is not open source. Found a security
problem? See [SECURITY.md](SECURITY.md).

This project is not built by the OpenCode team and is not affiliated with them.


### Example permissions config for `/bridge-watch`

To allow `/bridge-watch` to run unattended without interactive approval prompts, add a `permission` block to your `opencode.json`:

```json
{
  "permission": {
    "bash": "allow",
    "edit": "allow",
    "read": "allow"
  }
}
```
