# AI Water Tracker for Codex

AI Water Tracker turns your real Codex use into water you can see. After each Codex reply you get a short line with the water and electricity that reply took, plus today's total. Ask Codex to open AI Water Tracker and it opens the game in your browser: a pump pulls water from a lake and fills containers, live as you code. If you also use Claude Code, the game counts both and shows how much water came from each.

## Install

With the ChatGPT desktop app: `codex plugin marketplace add stiddybuilds/ai-water-tracker-repo`, then install AI Water Tracker from the Plugins directory. Codex asks you to review and trust its hook in `/hooks` before it runs.

With the Codex CLI only: download this repository and run `node plugins/ai-water-tracker-codex/scripts/setup-codex.js`. It adds one Stop hook to `~/.codex/hooks.json` and keeps a copy of the file as it was. `--remove` takes it out again.

AI Water Tracker needs Node.js 18 or newer.

## How it's estimated

AI Water Tracker reads only the token counts Codex saves in its session logs (`~/.codex/sessions`). Nothing is sent anywhere. OpenAI publishes energy per query (a median of 0.33 Wh in December 2026), not per token, so AI Water Tracker uses Epoch AI's estimate for GPT-4o: about 0.3 Wh for a 500-token reply and 2.4 Wh for a 10,000-token input. That works out to 600 Wh per million output tokens, 240 per million input tokens, and 24 per million cached input tokens. Water uses OpenAI's ratio of about 2.8 mL per Wh, which includes water used to make the electricity. Treat these as estimates.
