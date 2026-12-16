import assert from "node:assert/strict"
import { test } from "node:test"
import { bridgeToken, bridgeURL, commandPrompt, commands, DEFAULT_URL, repoFromRemote } from "../src/bridge.ts"

const find = (name: string) => commands.find((command) => command.name === name)!

test("reads owner/name from the usual GitHub remotes", () => {
  for (const remote of [
    "git@github.com:acme/my.app.git\n",
    "https://github.com/acme/my.app.git",
    "https://github.com/acme/my.app",
    "https://github.com/acme/my.app/",
    "https://x-access-token:secret@github.com/acme/my.app.git",
    "ssh://git@github.com/acme/my.app.git",
  ]) assert.equal(repoFromRemote(remote), "acme/my.app", remote)
})

test("ignores remotes that aren't GitHub", () => {
  for (const remote of ["", "git@gitlab.com:acme/app.git", "https://github.com.evil.test/acme/app", "/srv/git/app.git", "https://github.com/acme"])
    assert.equal(repoFromRemote(remote), undefined, remote)
})

test("never sends the token over plain http to another machine", () => {
  assert.equal(bridgeURL(undefined), DEFAULT_URL)
  assert.equal(bridgeURL("http://127.0.0.1:8089/mcp"), "http://127.0.0.1:8089/mcp")
  assert.throws(() => bridgeURL("http://bridge.example.com/mcp"), /https/)
  assert.throws(() => bridgeURL("http://localhost.example.com/mcp"), /https/)
  assert.throws(() => bridgeURL(1), /string/)
})

test("prefers the agent key over the GitHub token", () => {
  assert.equal(bridgeToken({ BRIDGE_TOKEN: "bat", BRIDGE_GITHUB_TOKEN: "gh" }), "bat")
  assert.equal(bridgeToken({ BRIDGE_TOKEN: " ", BRIDGE_GITHUB_TOKEN: "gh" }), "gh")
  assert.equal(bridgeToken({}), undefined)
})

test("commands carry the repository and the details", () => {
  const claim = commandPrompt(find("bridge-claim"), " #42 fix the login test ", "acme/app")
  assert.match(claim, /acme\/app/)
  assert.match(claim, /#42/)
  assert.match(claim, /fix the login test/)
  const ask = commandPrompt(find("bridge-ask"), "reviewer is this safe\nto merge?", "acme/app")
  assert.match(ask, /role "reviewer"/)
  assert.match(ask, /is this safe\nto merge\?/)
  assert.match(commandPrompt(find("bridge"), "", undefined), /git remote/)
})

test("incomplete commands explain themselves instead of acting", () => {
  for (const [name, args] of [["bridge-claim", ""], ["bridge-claim", "login"], ["bridge-ask", "reviewer"], ["bridge-handoff", ""]]) {
    const text = commandPrompt(find(name), args, "acme/app")
    assert.match(text, /Usage: \//)
    assert.doesNotMatch(text, /bridge_/)
  }
})

test("watch sets up both watches for one role", () => {
  const text = commandPrompt(find("bridge-watch"), "Fixer", "acme/app")
  assert.match(text, /acme\/app/)
  assert.match(text, /repo\.ci/)
  assert.match(text, /"role": "fixer"/)
  assert.match(text, /\/agent fixer/)
  for (const bad of ["", "two words", 'x"}'])
    assert.match(commandPrompt(find("bridge-watch"), bad, "acme/app"), /Usage: \/bridge-watch/)
})
