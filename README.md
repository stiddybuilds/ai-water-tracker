# AI Water Tracker

**See how much water your AI coding uses, as it happens.**

Every Claude Code and Codex reply takes electricity, and making electricity takes water. AI Water Tracker turns your use into water you can watch, filling one container after another as you work.

<p align="center"><img src="docs/app.png" alt="A spark runs along the wire from Claude Code to the water works, with the reply's tokens and water written above it" width="760"></p>

The pump draws from a lake. Scroll up to see how much of it you've used.

Using Codex too? It gets its own green wire under Claude's orange one, and both can spark at once. There's nothing extra to install: the Claude Code plugin reads Codex's logs on the same computer. In the desktop app, each wire shows only once you've used that tool on your computer in the last 30 days, so a Codex-only setup shows just the green wire.

<p align="center"><img src="docs/both.png" alt="Claude Code on an orange wire and Codex on a green wire, both sending a spark into the water works at once" width="760"></p>

<p align="center"><img src="docs/lake.png" alt="The full app: the lake with a fisherman, and the water works and pipe beneath it" width="760"></p>

## Install

In Claude Code, type these two lines where you normally talk to Claude, pressing Enter after each, then restart Claude Code:

```
/plugin marketplace add stiddybuilds/ai-water-tracker
/plugin install ai-water-tracker@stiddy-builds
```

<p align="center"><img src="docs/install.png" alt="Where to type the two install lines in Claude Code" width="640"></p>

To open it, just ask Claude to “open the water tracker”, or type `/ai-water-tracker:open`. The first time it opens, you can also add a desktop icon, so after that it opens with a click. It needs Node.js 18 or newer, which most Claude Code setups already have.

## Stream widget

The stream widget is a clean view with just the water and one number in liters, sized for a corner of your stream.

<p align="center"><img src="docs/widget.gif" alt="Water pours into a bottle while the liters count up" width="420"></p>

To add it to OBS or Streamlabs, press the stream widget button at the top of the app, copy the link, and add it as a Browser source. The background is see-through.

## Privacy

It reads only the token counts that Claude Code and Codex already save on your computer, never your prompts, code or files. Nothing leaves your computer.

## Remove it

```
/plugin uninstall ai-water-tracker@stiddy-builds
```

Water figures are estimates from published research. Made by [Stiddy Builds](https://github.com/stiddybuilds), MIT License.
