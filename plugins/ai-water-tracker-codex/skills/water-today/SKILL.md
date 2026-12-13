---
name: water-today
description: Says how much water and electricity the user's Codex and Claude Code use took today, as estimated by AI Water Tracker. Use when the user asks how much water or energy their AI use took today.
---

# Today's water

`<plugin folder>` is the folder two levels above the folder that holds this SKILL.md. Run:

```
node "<plugin folder>/scripts/turn.js" --today
```

It reads the token counts Codex saves on this computer and updates the total in the `.ai-water-tracker` folder in the user's home folder, which the sandbox blocks, so run it outside the sandbox and ask the user to approve it.

Then repeat what it printed in one or two short lines. If `node` isn't found, AI Water Tracker needs Node.js 18 or newer.
