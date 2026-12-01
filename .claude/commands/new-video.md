---
description: Generate a new Shorts/Reels video from an idea (add --fresh to reset the engine to defaults first)
argument-hint: [--fresh] <video idea>
---

Video request: $ARGUMENTS

1. If the request contains `--fresh`, first run `npm run engine:reset` (it backs up current files) and report what it
   restored. Otherwise run `npm run engine:status`, and if the engine differs from the defaults, tell the user in one line.
2. Follow the "Workflow: idea → video" in AGENTS.md exactly: scaffold with `npm run new`, write `narration.txt`
   first, size the scenes with `npm run narration`, build `scenes.tsx` from the existing building blocks, then run
   `npm run typecheck`.
3. Keep the house style and rules in AGENTS.md: fade-only scene transitions, code lines sliding in left to right,
   pinned titles in the Scene `header` with zooms in `camera`, safe zones, no captions, no audio, and as long as the explanation needs.
4. Prefer the existing building blocks. If the video needs something new, put it in that video's own folder
   (`src/videos/<id>/`) rather than changing the shared engine, unless the user asks for an engine change.
5. Finish with: the composition id, total length, the scene list, and the commands to preview and render it.
