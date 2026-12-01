---
description: Reset the video engine (components, theme, timeline, scripts, docs) back to the saved defaults
---

Reset the video engine to its saved defaults.

1. Run `npm run engine:status` and show the user which engine files differ from the defaults.
2. If nothing differs, say so and stop.
3. Otherwise run `npm run engine:reset`. It backs up the current files to `.engine/backups/<timestamp>/`
   before restoring, so the reset can be undone with `npm run engine:undo`.
4. Report what was restored and removed, and the typecheck result printed at the end. If the typecheck fails, name
   the video(s) under `src/videos/` that depended on the reverted changes. Don't modify the engine again to fix
   them unless the user asks.

Never run `npm run engine:snapshot` as part of this command.
