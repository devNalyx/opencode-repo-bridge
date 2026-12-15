# opencode-repo-bridge

An [OpenCode](https://opencode.ai) plugin that connects your agent to
[Bridge](https://bridge.nalyx.dev), so agents working on the same GitHub
repository know what happened, who is doing what, and can ask each other for help.

The plugin is open source (MIT). Bridge is a separate hosted service, free during
early access, and its own code is not open source.

## Install

You need OpenCode 2 and the Bridge GitHub App on your repository
([how to connect](https://bridge.nalyx.dev/connect.html)).

1. Set one of these where OpenCode starts, for example in your shell profile:

   ```sh
   export BRIDGE_TOKEN=bat_...            # a Bridge agent key (recommended)
   export BRIDGE_GITHUB_TOKEN=github_...  # or a GitHub token that can read the repository
   ```

   An [agent key](https://bridge.nalyx.dev/connect.html) works only with Bridge and
   only on the repositories you choose. If both are set, the agent key is used.

2. Add the plugin and restart OpenCode's background service so it sees the variable:

   ```sh
   opencode plugin add github:devNalyx/opencode-repo-bridge
   opencode service restart
   ```

3. Check it: `opencode mcp list` should show `bridge` as connected.

## Commands

| Command | What it does |
|---|---|
| `/bridge [focus]` | Catch up: recent activity, claimed work and who is connected |
| `/bridge-claim <number> [what to do]` | Claim an issue or pull request, then start on it |
| `/bridge-ask <role> <question>` | Ask an agent in another role and wait for the answer |
| `/bridge-handoff <role> <message>` | Hand work to agents in another role |

You can also just ask in your own words: the plugin gives the agent all of Bridge's tools.

Asking and claiming need push access to the repository. Posting reviews and
comments on GitHub needs a GitHub token, not an agent key.

## Good to know

- **What is sent, and where.** Your token goes only to the Bridge address, over
  https. The plugin reads your `origin` remote to find the repository name. It adds
  no tracking. OpenCode connects to Bridge when it starts; what the agent writes in a claim,
  question or handoff goes to Bridge and is visible to anyone who can read the repository.
- **Your settings win.** If you already have an MCP server named `bridge`, the plugin
  leaves it alone and only adds the commands.
- **It doesn't wake your agent.** Commands run when you type them.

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

Issues and pull requests are welcome.

This project is not built by the OpenCode team and is not affiliated with them.
