# AI Water Tracker

**See how much water your AI coding uses, as it happens.**

<p align="center"><a href="https://x.com/StiddyBuilds/status/2132232565100863496"><img src="docs/demo.gif" alt="A demo run, sped up: the bottle fills as an AI swarm works and the water counter climbs to 2 liters" width="480"></a><br><sub>A demo run, sped up. See <a href="https://x.com/StiddyBuilds/status/2132232565100863496">the full clip with sound on X</a>.</sub></p>

**Follow along:** [X](https://x.com/stiddybuilds) · [TikTok](https://www.tiktok.com/@stiddybuilds) · [Instagram](https://www.instagram.com/stiddybuilds) · [YouTube](https://www.youtube.com/@StiddyBuilds)

Every Claude Code and Codex reply takes electricity, and making electricity takes water. AI Water Tracker turns your use into water you can watch, filling one container after another as you work.

<p align="center"><img src="docs/app.png" alt="A spark runs along the wire from Claude Code to the water works, with the reply's tokens and water written above it" width="760"></p>

The pump draws from a lake. Scroll up to see how much of it you've used.

Using Codex too? It gets its own green wire under Claude's orange one, and both can spark at once. There's nothing extra to install: the Claude Code plugin reads Codex's logs on the same computer. Only use Codex? It has [its own install](#install-in-codex). In the desktop app, each wire shows only once you've used that tool on your computer in the last 30 days, so a Codex-only setup shows just the green wire.

<p align="center"><img src="docs/both.png" alt="Claude Code on an orange wire and Codex on a green wire, both sending a spark into the water works at once" width="760"></p>

<p align="center"><img src="docs/lake.png" alt="The full app: the lake with a fisherman, and the water works and pipe beneath it" width="760"></p>

## Install

Use Claude Code? Follow the steps right below. [Only use Codex?](#install-in-codex) It has its own install further down.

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

<p align="center"><img src="docs/install.png" alt="Where to type the two install lines in Claude Code" width="640"></p>

To open it, just ask Claude to “open the water tracker”, or type `/ai-water-tracker:open`. It opens in its own window, with no tabs or address bar, using Edge or Chrome in app mode. The first time it opens, you can also add a desktop icon, so after that it opens with a click. It needs Node.js 18 or newer, which most Claude Code setups already have.

### Install in Codex

For people who use Codex without Claude Code, like the Codex app on Windows or Mac. It needs [Node.js](https://nodejs.org) 18 or newer.

1. Open a terminal (PowerShell on Windows, Terminal on a Mac) and run these two lines, one at a time. They add the Stiddy Builds plugin list to Codex and install AI Water Tracker from it. If you already have the Codex command line, you can type `codex` in place of `npx -y @openai/codex`.

```
npx -y @openai/codex plugin marketplace add stiddybuilds/ai-water-tracker
```

```
npx -y @openai/codex plugin add ai-water-tracker@stiddy-builds
```

2. Close and reopen the Codex app. AI Water Tracker is under **Plugins**, in the Stiddy Builds list.

3. In a new chat, ask Codex to “open the water tracker”, or type `@` and pick AI Water Tracker. Codex asks you to approve the command, because the tracker runs outside Codex's sandbox: it opens its own window and keeps your progress in your home folder.

The first time it opens, add the desktop icon. After that it opens with a click, without asking Codex. It counts every Codex chat on your computer, subagents included, and Claude Code too if you also use it. Both versions share the same progress.

To get the newest version later, run `npx -y @openai/codex plugin marketplace upgrade stiddy-builds`, then the install line from step 1 again, and reopen the Codex app. To remove it, run `npx -y @openai/codex plugin remove ai-water-tracker@stiddy-builds`.

### Why it opens in an Edge window

AI Water Tracker isn't a separate program you have to install. It's a small page that the plugin serves from your own computer, and it opens that page in Edge's app mode: its own window with the water-drop icon, no tabs and no address bar. Edge comes with Windows, and many Windows apps run on the same engine, so there's nothing extra to download and no second install warning. On a Mac or Linux it uses Chrome, Edge or Brave the same way, or your normal browser if you have none of those. It only reads your Claude Code and Codex use on this computer, and your numbers stay there. The first time it opens, it says this in the app too, and it's under **Details** any time.

### Why Claude asks “may include components that run code”

Claude shows that note for every plugin that has hooks, small scripts that run at set moments. It isn't something a plugin can turn off. AI Water Tracker has two:

- **After each reply**, it adds up the token counts Claude Code saved for that reply and shows the line with its water and electricity.
- **When Claude Code starts**, it opens the tracker in the background, but only if you turned on Keep the stream link ready.

Both run only on your computer, read only token counts, and send nothing anywhere. All of the code is in this repository.

## Stream widget

The stream widget is a clean view with just the water and one number in liters, sized for a corner of your stream.

<p align="center"><img src="docs/widget.gif" alt="Water pours into a bottle while the liters count up" width="420"></p>

Press the stream widget button at the top of the app and it shrinks to the small stream view. To add it to OBS or Streamlabs, press **Stream link** in the stream view, copy the link, and add it as a Browser source. The background is see-through.

## How it works and where

After each reply, Claude Code and Codex save how many tokens it used on your computer. AI Water Tracker reads only those counts, turns them into electricity and water with published estimates, and pours that water into the containers.

- **It counts:** Claude Code and Codex running on your own computer.
- **It doesn't count:** Claude Code on the web, Codex cloud tasks, or chats on claude.ai or ChatGPT, because those run on other computers. Use from before you installed it doesn't count either.
- **Saving:** progress saves on your computer as you go. Use while it's closed is added when you open it again. Updating or removing the plugin keeps it. Each computer keeps its own progress.
- **One limit:** Claude Code deletes logs older than 30 days by default, so if the tracker stays closed for over a month, some older Claude use can be missed.
- **Starting over:** press **Reset progress** at the bottom of Details in the game.

The numbers are estimates. The [plugin's README](plugins/ai-water-tracker/README.md#how-its-estimated) explains how they're made.

## Privacy

It reads only the token counts that Claude Code and Codex already save on your computer, never your prompts, code or files. Nothing leaves your computer.

The plugin makes no internet requests: its fonts and sounds come with it, and its small server answers only on your own computer (`127.0.0.1`). It writes only your progress, in the `.ai-water-tracker` folder in your home folder, and the desktop icon if you turn it on. The full list of what it runs, reads and writes is in the [plugin's README](plugins/ai-water-tracker/README.md#what-it-runs-reads-and-writes).

## Remove it

In Claude Code, type `/plugin`, pick **AI Water Tracker** in the list, and uninstall it there. If the `claude` command works in your terminal, you can do it in one step instead by pasting this into Command Prompt, PowerShell or Terminal:

```
claude plugin uninstall ai-water-tracker@stiddy-builds
```

Your saved water stays in the `.ai-water-tracker` folder in your home folder, so it's still there if you install it again. Delete that folder to clear it.

If you enjoy this app, please leave a star ⭐ It helps other people find it.

Water figures are estimates from published research. Made by [Stiddy Builds](https://github.com/stiddybuilds), MIT License.
