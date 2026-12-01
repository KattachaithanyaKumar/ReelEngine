# Shorts / Reels generator (Remotion POC)

Notebook-style coding explainers (1080×1920) generated from code by a coding agent (Claude Code / OpenCode).

```bash
npm install
npm run dev                                  # Remotion Studio: preview two-sum / blocks-demo
npx remotion render two-sum out/two-sum.mp4  # render the sample
```

To make a new video, give the agent the idea. It follows [AGENTS.md](AGENTS.md):

```bash
npm run new -- my-video "My video title"     # scaffold + register
npm run narration -- my-video                # check scene lengths vs narration.txt
npm run stills -- my-video                   # one preview PNG per scene → out/stills/
npx remotion render my-video out/my-video.mp4
```

Captions and voiceover are added in post. `npm run narration -- <id> --plain` prints the voiceover script, and
`--cues` prints each scene's start time.

Behind a proxy that blocks Remotion's Chrome download, set `REMOTION_BROWSER` to a local `chrome.exe`.

## Resetting the engine

Agents may tweak shared components while making a video. To go back to the defaults:

```bash
npm run engine:status          # what changed vs the defaults
npm run engine:reset           # restore defaults (current files backed up to .engine/backups/)
npm run engine:undo            # undo the last reset
npm run engine:snapshot -- --yes   # make the current engine the new defaults
```

In Claude Code or OpenCode you can run `/reset-engine`, or `/new-video --fresh <idea>` to reset and then build the next video.
