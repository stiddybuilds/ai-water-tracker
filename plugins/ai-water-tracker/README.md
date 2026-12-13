# AI Water Tracker for Claude Code

AI Water Tracker turns your real Claude Code use into water you can see. After each reply, Claude Code shows a short line with the water and electricity that reply took, plus today's total. Run `/ai-water-tracker:open` to open the AI Water Tracker game in your browser: a pump pulls water from a lake and fills containers, from a medicine cup to a public water reserve, live as you code. If you also use Codex, the game counts it too and shows how much water came from each AI; for a line after each Codex reply, see the AI Water Tracker for Codex plugin in this repository.

## Install

In Claude Code, type these two lines, one at a time, then close and reopen Claude Code:

```
/plugin marketplace add stiddybuilds/ai-water-tracker-repo
/plugin install ai-water-tracker@stiddy-builds
```

AI Water Tracker needs Node.js 18 or newer.

## Use

- After each reply: `AI Water Tracker: this reply took about 32 mL of water and 11 Wh. Today: 1.2 L.` Turn it off in the game, under Details > Connection.
- `/ai-water-tracker:open` opens the game at `http://127.0.0.1:47321/`. It runs only on your computer and closes by itself 30 minutes after nothing is showing it, unless you turn on **Keep the stream link ready** under Details > Streaming.
- `/ai-water-tracker:today` shows today's totals.

## Streaming

Press the stream widget button (top right) or open the page's address with `#stream` on the end. It shows only the water pouring in and one big number in liters. For OBS or Streamlabs, copy the stream link from Details > Streaming (`http://127.0.0.1:47321/#stream`) and add it as a Browser source. Its background is see-through. Press Esc or double-click to go back.

## How it's estimated

AI Water Tracker reads only the token counts Claude Code and Codex save in their session logs (`~/.claude/projects` and `~/.codex/sessions`). Nothing is sent anywhere. Electricity uses Simon P. Couch's estimates (January 2026): 390 Wh per million input tokens, 1,950 per million output tokens, 490 per million cache writes and 39 per million cache reads. Water uses OpenAI's ratio of about 2.8 mL per Wh, which includes water used to make the electricity. Anthropic hasn't published Claude's own figures, so treat these as estimates. Codex uses Epoch AI's estimate for GPT-4o: 600 Wh per million output tokens, 240 per million input tokens and 24 per million cached input tokens.

AI Water Tracker counts from when you install it. Your progress is saved on your computer in the `.ai-water-tracker` folder in your home folder.

## Remove

```
/plugin uninstall ai-water-tracker@stiddy-builds
```
