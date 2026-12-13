# AI Water Tracker

**See how much water your AI coding uses, as it happens.**

Every Claude Code or Codex reply takes electricity, and making electricity takes water. AI Water Tracker turns your use into water you can watch, filling one container after another as you work.

<p align="center"><img src="docs/app.png" alt="A Claude reply filling a 2-liter bottle, with its tokens, electricity and water shown on a card" width="760"></p>

## Install

In Claude Code, type these two lines, then restart Claude Code:

```
/plugin marketplace add stiddybuilds/ai-water-tracker-repo
/plugin install ai-water-tracker@stiddy-builds
```

Type `/ai-water-tracker:open` to open it. It needs Node.js 18 or newer, which most Claude Code setups already have.

## Stream widget

The stream widget is a clean view with just the water and one number in liters, sized for a corner of your stream.

<p align="center"><img src="docs/widget.gif" alt="Water pours into a bottle while the liters count up" width="420"></p>

To add it to OBS or Streamlabs, press the stream widget button at the top of the app, copy the link, and add it as a Browser source. The background is see-through.

<p align="center"><img src="docs/every-container.png" alt="The widget with each container, from a measuring cup to a water tower" width="720"></p>

## Privacy

It reads only the token counts that Claude Code and Codex already save on your computer, never your prompts, code or files. Nothing leaves your computer.

## Remove it

```
/plugin uninstall ai-water-tracker@stiddy-builds
```

Water figures are estimates from published research. Made by [Stiddy Builds](https://github.com/stiddybuilds), MIT License.
