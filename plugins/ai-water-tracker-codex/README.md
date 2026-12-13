# AI Water Tracker for Codex

The Codex version of [AI Water Tracker](https://github.com/stiddybuilds/ai-water-tracker): a water works game that fills as you use Codex on your computer, with estimates of the water and electricity each reply takes.

Install steps are in the main README, under [Install in Codex](https://github.com/stiddybuilds/ai-water-tracker#install-in-codex).

- **Open it:** ask Codex to "open the water tracker", or type `@` and pick AI Water Tracker. Codex asks you to approve the command, because the tracker opens its own window and keeps your progress in your home folder, which Codex's sandbox doesn't allow.
- **Today's total:** ask Codex how much water your AI use took today.
- **Needs:** Node.js 18 or newer.

It has no hooks: nothing runs unless you open it. It reads only the token counts Codex already saves on your computer (and Claude Code's, if you use it too), keeps your progress in the `.ai-water-tracker` folder in your home folder, shared with the Claude Code version, and sends nothing anywhere. The page, sounds and scripts are the same as the Claude Code version's, in [plugins/ai-water-tracker](../ai-water-tracker).
