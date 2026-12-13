---
name: ai-water-tracker
description: Open AI Water Tracker, the water works game that fills live as you use Codex and Claude Code, or show today's water and electricity. Use when the user asks to open AI Water Tracker or asks how much water or electricity their AI use took today.
---
AI Water Tracker's scripts are in the `scripts` folder two levels above this skill's folder (the plugin's root).

- To open the game, run `node <plugin root>/scripts/server.js --open` and tell the user in one short line the address it printed, or why it could not start. It needs Node.js 18 or newer.
- For today's totals, run `node <plugin root>/scripts/turn.js --today` and pass on the line it prints.

Run nothing else. AI Water Tracker reads only token counts from session logs on this computer and sends nothing anywhere.
