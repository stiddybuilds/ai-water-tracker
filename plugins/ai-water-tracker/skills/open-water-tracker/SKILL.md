---
name: open-water-tracker
description: Opens AI Water Tracker, the page that shows how much water the user's Claude Code and Codex use takes. Use when the user asks to open, show, start or bring up the water tracker (or "AI Water Tracker", "the water app", "the lake"), or asks to add or remove its desktop icon.
allowed-tools: Bash(node:*)
---

# Open AI Water Tracker

Run the plugin's own opener. It starts the tracker if it isn't running and opens it in its own window (Edge, Chrome or another Chromium browser in app mode, or the default browser if there is none):

```bash
node "<this skill's base directory>/../../scripts/server.js" --open
```

Use the base directory shown above this text in place of `<this skill's base directory>`. Then tell the user, in one short line, what the command printed.

If that file is missing, the plugin was moved by an update. Run the same command with the newest `scripts/server.js` under `~/.claude/plugins/cache/*/ai-water-tracker/`.

Desktop icon, only when the user asks for it:

- Add it: the same command with `--icon` in place of `--open`.
- Remove it: the same command with `--no-icon`.

The typed command `/ai-water-tracker:open` does the same as asking to open it.
