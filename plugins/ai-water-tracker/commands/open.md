---
description: Open AI Water Tracker, the water works game that fills live as you use Claude Code and Codex
allowed-tools: Bash(node:*)
---
Run this command with the Bash tool, exactly as written, and nothing else:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/server.js" --open
```

Then tell the user in one short line what it printed: the address AI Water Tracker opened at, or the reason it could not start. If it says Node.js is missing or too old, say AI Water Tracker needs Node.js 18 or newer.
