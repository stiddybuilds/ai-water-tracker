---
name: open-water-tracker
description: Opens AI Water Tracker, the page that shows how much water the user's Codex and Claude Code use takes. Use when the user asks to open, show, start or bring up the water tracker (or "AI Water Tracker", "the water app", "the lake"), or asks to add or remove its desktop icon.
---

# Open AI Water Tracker

Run the plugin's own opener with Node.js. `<plugin folder>` is the folder two levels above the folder that holds this SKILL.md (it holds `scripts` and `app`):

```
node "<plugin folder>/scripts/server.js" --open
```

It starts a small server on this computer (127.0.0.1 only) and opens the tracker in its own window (Edge, Chrome or another Chromium browser in app mode, or the default browser). It also keeps the user's progress in the `.ai-water-tracker` folder in their home folder. The sandbox blocks all three, so run this command outside the sandbox and ask the user to approve it. Don't try it in the sandbox first.

Then tell the user, in one short line, what the command printed.

- If it says `node` isn't found or is older than 18: AI Water Tracker needs Node.js 18 or newer. Tell the user, and offer to install the Node.js LTS version (on Windows: `winget install OpenJS.NodeJS.LTS`). Install it only if they say yes, then run the opener again in a new terminal.
- If `scripts/server.js` is missing, the plugin moved in an update. Use the newest `scripts/server.js` under `~/.codex/plugins/cache/*/ai-water-tracker/` (on Windows, `%USERPROFILE%\.codex\plugins\cache\...`).

Desktop icon, only when the user asks for it: the same command with `--icon` in place of `--open` adds it, and `--no-icon` removes it. With the icon, the tracker opens with a click, without Codex. The tracker's first window also offers to add it.
