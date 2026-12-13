# AI Water Tracker

**A little water game that shows what your AI coding uses.**

Every reply from Claude Code takes some electricity, and making electricity takes water. AI Water Tracker turns your own use into water you can watch: after each reply you see a short line with what it took, and a calm little game fills up as you code, from a medicine cup all the way to a public water reserve.

<p align="center"><img src="docs/widget.gif" alt="Water pours into a bottle while the liters count up" width="480"></p>

## The short version

- **What it reads:** only the token counts that Claude Code already saves on your computer. Never your prompts, your code or your files.
- **What it never does:** no uploads, no accounts, no sign-ups, no tracking, no ads. Nothing leaves your computer.
- **How to remove it:** one line in Claude Code, `/plugin uninstall ai-water-tracker@stiddy-builds`, and it's gone.
- **It's free and open:** every line of code is in this repository, under the MIT License.

## Add it to Claude Code

You add it from inside Claude Code, the same way as any plugin. There's nothing to download and nothing to run.

1. In Claude Code, type:

   ```
   /plugin marketplace add stiddybuilds/ai-water-tracker-repo
   ```

2. Then type:

   ```
   /plugin install ai-water-tracker@stiddy-builds
   ```

3. Close Claude Code and open it again.

That's it. After your next reply you'll see a line like this:

```
AI Water Tracker: this reply took about 32 mL of water and 11 Wh. Today: 1.2 L.
```

To see the game, type `/ai-water-tracker:open`. It opens in your browser. For today's totals, type `/ai-water-tracker:today`.

AI Water Tracker uses Node.js, which many Claude Code setups already have. If `/ai-water-tracker:open` says Node.js is missing, you can get it free from [nodejs.org](https://nodejs.org) (version 18 or newer).

<p align="center"><img src="docs/every-container.png" alt="Every container in the game, from a medicine cup to a water reserve" width="720"></p>

## What you get

- **A line after each reply** with that reply's water and electricity, plus today's total. You can turn it off in the game, under Details.
- **A water works game** in your browser. Fill a container and the next, bigger one unlocks. When a lake runs dry, the pump moves on to the next lake.
- **A stream widget** with just the pour and one big number in liters, for a small box on a stream.
- **Flow rate tiers** from Drip to Tsunami, so a big session feels like one.
- **Claude Code, Codex or both.** The game shows how much water came from each.

## Flow rate tiers

The game also shows your flow rate: the water your AI used in the last minute. Use more at once and the pour changes colour as you climb the tiers.

| Tier | Flow rate | Roughly |
|---|---|---|
| Drip | 1 mL/min | a chat here and there |
| Trickle | 30 mL/min | coding with one agent |
| Stream | 120 mL/min | one agent working hard |
| Rapids | 400 mL/min | a few agents at once |
| Torrent | 1.2 L/min | a team of agents |
| Flood | 4 L/min | a swarm of agents |
| Tsunami | 12 L/min | a swarm on max, flat out |

Most people live between Drip and Rapids. The last tiers take a whole swarm running flat out, and Tsunami shimmers through every colour for anyone who gets there.

<p align="center"><img src="docs/flow-tiers.png" alt="The stream widget at Trickle, Rapids, Torrent, Flood and Tsunami" width="900"></p>

## Put it on your stream (OBS or Streamlabs)

1. Type `/ai-water-tracker:open` in Claude Code.
2. In the game, open **Details**, find **Streaming**, and press **Copy** next to the stream link. It's `http://127.0.0.1:47321/#stream`.
3. In OBS, add a **Browser** source. In Streamlabs, add a **Browser Source**. Paste the link as the URL and set the size to 480 by 300, or any size you like.
4. If you stream often, turn on **Keep the stream link ready** in the same place, so the widget is there whenever Claude Code is open.

The widget's background is see-through, so only the water and the number show. If AI Water Tracker is closed, the widget says it's waiting and picks up again by itself once it's open. If OBS was opened first and the box stays empty, right-click the source and choose **Refresh**.

<p align="center"><img src="docs/on-stream.png" alt="The widget in the corner of a stream layout" width="720"></p>

## Privacy, in plain words

AI Water Tracker reads the token counts that Claude Code and Codex save in their own log folders on your computer (`.claude/projects` and `.codex/sessions` in your home folder). It doesn't look at what you wrote or what the AI wrote back, only the numbers of tokens. It keeps its own small save files in a `.ai-water-tracker` folder in your home folder.

The game runs only on your computer, at the address `127.0.0.1`, which other computers can't reach. It closes by itself 30 minutes after nothing is showing it. It only stays open longer if you turn on **Keep the stream link ready**, and you can turn that off in the same place.

## Remove it

In Claude Code, type:

```
/plugin uninstall ai-water-tracker@stiddy-builds
```

If you also want to clear your saved progress, delete the `.ai-water-tracker` folder in your home folder.

## Update

In Claude Code, type `/plugin`, open **Marketplaces**, pick **stiddy-builds** and choose to update it.

## Codex (optional)

If you use Codex too, the game already counts it. For a line after each Codex reply as well, see [AI Water Tracker for Codex](plugins/ai-water-tracker-codex/README.md). That part takes one command in Codex's own setup, so it's kept separate and fully optional.

## How it's estimated

These are estimates, not meter readings. No AI company publishes per-token figures for its own models yet.

- **Claude electricity:** Simon P. Couch's estimates (January 2026): 390 Wh per million input tokens, 1,950 per million output tokens, 490 per million cache writes, 39 per million cache reads.
- **Codex electricity:** Epoch AI's estimate for GPT-4o: 240 Wh per million input tokens, 600 per million output tokens, 24 per million cached input tokens.
- **Water:** about 2.8 mL per Wh, OpenAI's ratio, which includes the water used to make the electricity.

<p align="center"><img src="docs/lake.png" alt="In the full game, the first lake runs dry and the pump moves on to the next" width="900"></p>

## Made by

[Stiddy Builds](https://github.com/stiddybuilds). The code and the sounds are under the MIT License.
