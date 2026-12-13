# AI Water Tracker for Claude Code

AI Water Tracker turns your real Claude Code and Codex use into water you can see. After each reply, Claude Code shows a short line with the water and electricity that reply took, plus today's total. Run `/ai-water-tracker:open` to open the AI Water Tracker game in its own window: a pump pulls water from a lake and fills containers, from a medicine cup to a public water reserve, live as you code.

## Install

In Claude Code, type each line on its own and press Enter after it. Each one has its own copy button.

1. Add the Stiddy Builds plugin list:

```
/plugin marketplace add stiddybuilds/ai-water-tracker
```

2. Install AI Water Tracker. If the first line already showed you AI Water Tracker with an Install button, press that instead and skip this line.

```
/plugin install ai-water-tracker@stiddy-builds
```

Then close and reopen Claude Code.

AI Water Tracker needs Node.js 18 or newer.

## How it works and where

After each reply, Claude Code and Codex save how many tokens it used in their session logs on your computer. AI Water Tracker reads only those counts, never your prompts or code. It turns them into electricity with published estimates, turns the electricity into water, and pours that water into the containers in the game.

- **It counts:** Claude Code and Codex running on this computer.
- **It doesn't count:** Claude Code on the web, Codex cloud tasks, and chats on claude.ai or ChatGPT. Those run on other computers, so their use never reaches this one. Use from before you installed it doesn't count either.
- **Saving:** your progress saves on this computer as you go, in the `.ai-water-tracker` folder in your home folder. Use while the tracker is closed is added when you open it again. Updating, reinstalling or removing the plugin keeps it. Each computer keeps its own progress.
- **One limit:** Claude Code deletes logs older than 30 days by default, so if the tracker stays closed for over a month, some older Claude use can be missed.
- **Starting over:** press **Reset progress** at the bottom of Details in the game.
- **The numbers are estimates:** no AI company publishes water or electricity per token for these models. How the estimate is made is under [How it's estimated](#how-its-estimated).

## Use

- After each reply: `AI Water Tracker: this reply took about 32 mL of water and 11 Wh. Today: 1.2 L.` Turn it off in the game, under Details > Connection.
- Ask Claude to “open the water tracker”, or type `/ai-water-tracker:open`. It opens the game in its own window (Edge, Chrome or another Chromium browser in app mode; the default browser if you have none of those), at `http://127.0.0.1:47321/`. It runs only on your computer and closes by itself 30 minutes after nothing is showing it, unless you turn on **Keep the stream link ready** under Stream link in the stream view.
- The first time it opens, you can turn on a desktop icon and Keep the stream link ready. Both are off unless you choose them. The icon goes on your desktop on Windows, in Applications and on your desktop on a Mac, and in your apps menu and on your desktop on Linux. Turn it on or off later under Details > Connection.
- Codex shows up on its own green wire in the game, live, with nothing extra to install. Codex doesn't run Claude Code's after-reply line, so its use is added to today's total the next time that line shows.
- `/ai-water-tracker:today` shows today's totals.

## Streaming

Press the stream widget button (top right) or open the page's address with `#stream` on the end. It shows only the water pouring in and one big number in liters, and in its own window the window shrinks to fit. For OBS or Streamlabs, press **Stream link** in the stream view and copy the link (`http://127.0.0.1:47321/#stream`) and add it as a Browser source. Its background is see-through. Press Esc or double-click to go back.

## Why it opens in an Edge window

AI Water Tracker isn't a separate program you have to install. It's a small page that the plugin serves from your own computer, and it opens that page in Edge's app mode: its own window with the water-drop icon, no tabs and no address bar. Edge comes with Windows, and many Windows apps run on the same engine, so there's nothing extra to download and no second install warning. On a Mac or Linux it uses Chrome, Edge or Brave the same way, or your normal browser if you have none of those. It only reads your Claude Code and Codex use on this computer, and your numbers stay there. The first time it opens, it says this in the app too, and it's under **Details** any time.

## Why Claude asks “may include components that run code”

Claude shows that note for every plugin that has hooks, small scripts that run at set moments. It isn't something a plugin can turn off. AI Water Tracker has two:

- **After each reply**, it adds up the token counts Claude Code saved for that reply and shows the line with its water and electricity.
- **When Claude Code starts**, it opens the tracker in the background, but only if you turned on Keep the stream link ready.

Both run only on your computer, read only token counts, and send nothing anywhere. All of the code is in this repository.

## What it runs, reads and writes

Everything AI Water Tracker does happens on your computer. It makes no internet requests: its fonts and sounds come with the plugin.

- **Reads:** Claude Code's and Codex's session logs (`~/.claude/projects`, and `~/.codex/sessions` or your `CODEX_HOME`), and keeps only the token counts from them. Your prompts, code and files are never saved, shown or sent.
- **Writes:** your progress and settings, in the `.ai-water-tracker` folder in your home folder. If you turn on the desktop icon, it also writes that shortcut (on Windows it uses PowerShell to make the shortcut file).
- **Runs:** the two hooks above, both `node` scripts in `scripts/`. `/ai-water-tracker:open` starts a small server that answers only on your own computer (`127.0.0.1`, port 47321) and opens the page in a browser app window.
- **Sends:** nothing. The links under Details in the game are to the published sources for the estimates, and open only if you click them.
- **Who can reach it:** only your own computer. The server listens on `127.0.0.1` and refuses requests from other websites, other pages and other computers. The stream link (`http://127.0.0.1:47321/#stream`) is the same on every computer and points back to the one it's opened on, so showing it on stream doesn't reveal your IP address or let anyone in.

## How it's estimated

AI Water Tracker reads only the token counts Claude Code and Codex save in their session logs (`~/.claude/projects` and `~/.codex/sessions`, or your `CODEX_HOME`). Each model step is counted once: Codex logs the same step again when its rate limits update or a session resumes, and a forked session or a subagent starts with a copy of its parent's log, so those copies are skipped. Electricity uses Simon P. Couch's estimates (January 2026): 390 Wh per million input tokens, 1,950 per million output tokens, 490 per million cache writes and 39 per million cache reads. Water uses OpenAI's ratio of about 2.8 mL per Wh, which includes water used to make the electricity. For Codex, OpenAI publishes energy per query, not per token, so AI Water Tracker uses Epoch AI's GPT-4o estimate: 240 Wh per million input tokens, 24 per million cached input tokens and 600 per million output tokens. Neither company has published per-token figures for these models, so treat all of these as estimates.

## Remove

In Claude Code, type `/plugin`, pick **AI Water Tracker** in the list, and uninstall it there. If the `claude` command works in your terminal, you can do it in one step instead by pasting this into Command Prompt, PowerShell or Terminal:

```
claude plugin uninstall ai-water-tracker@stiddy-builds
```

Your saved water stays in the `.ai-water-tracker` folder in your home folder, so it's still there if you install it again. Delete that folder to clear it.
