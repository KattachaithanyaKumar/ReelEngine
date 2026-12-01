# Shorts / Reels video generator (Remotion + React)

You turn a **video idea** into a vertical 1080×1920, 30fps coding explainer video built from the building
blocks in `src/components`. Every video must match the house **notebook style** (see "Style rules").

- **No captions**: they are added in post.
- **No audio**: the voiceover is recorded or generated in post from `narration.txt`. The video must still be
  **paced to that narration**. Scene lengths come from the narration, and animations land on the words they illustrate.

## Workflow: idea → video

1. **Scaffold:** `npm run new -- <kebab-id> "Title"`. This creates `src/videos/<id>/` with `narration.txt`,
   `index.tsx` and `scenes.tsx`, and registers the composition in `src/videos/index.ts`.
2. **Write `narration.txt` first.** One `[scene: <id>]` block per scene, one idea per scene, spoken style, short
   sentences. Open with a hook and close with a CTA. **There is no 1-minute limit.** Let the video run as long as it
   takes to explain the topic properly: show the problem, build the intuition, walk through an example, then the code
   and the takeaway. Split long explanations into more scenes instead of cramming them. The only hard cap is the
   platforms' 3-minute maximum for Shorts/Reels.
3. **Size the scenes:** `npm run narration -- <id>`. Set each scene's `seconds` in `index.tsx` to at least the
   "suggest s" value. Keep each entry as `{ id: "x", seconds: N, component: X, ... }` on one line, because the script parses it.
   It exits with code 1 if any scene is too short for its narration.
4. **Build `scenes.tsx`.** One component per scene. Paste that scene's narration as a comment above it and time
   every beat with `wordAt(n)` (the frame where the n-th word, 0-based, of that scene's narration is spoken).
   Show the thing **when it is said**.
5. **Verify:** `npm run typecheck`, then `npm run stills -- <id>`, which renders one PNG per scene into
   `out/stills/<id>/`. Look at them: nothing should be clipped, nothing in the bottom caption zone, and the style should match.
6. **Render:** `npx remotion render <id> out/<id>.mp4`. Preview interactively with `npm run dev`.
7. **Hand-off for post:** `npm run narration -- <id> --plain` prints the voiceover script, and
   `npm run narration -- <id> --cues` prints each scene's start time with its line, for aligning the voiceover.

## Style rules (must match existing videos)

- Background: `PaperBackground` (off-white graph paper, light-blue grid). It's drawn once by `VideoShell`, so scenes are transparent.
- Fonts: `fonts.hand` (Kalam, handwritten) for titles, labels and notes. `fonts.round` (Nunito 900) for numbers
  and indices. `fonts.mono` (JetBrains Mono bold) for code.
- Colours: only use `colors` / `palette` from `src/theme.ts`. Ink is dark navy. Accents are red (emphasis and
  underlines), blue (indices, keywords), green (correct / found). Boxes use pastel fills with darker strokes.
- Shapes are hand-drawn (`SketchBox`, `SketchArrow`, `CircleMark`, `Bracket`, `Squiggle`). Never use plain CSS boxes or borders.
- Code sits directly on the paper with a `</>` tag. Use a yellow highlighter on the active line, greyed-out other lines and light-grey comments.
- Code always appears **line by line, each line sliding in from left to right** (`CodeBlock` does this, and it's the
  only mode). Never use a typing or typewriter effect for code.
- Scene changes are **always a smooth fade**: the current scene fades out completely, then the next fades in.
  Scenes never overlap and never hard-cut. This is handled by the engine, and there is no per-scene transition option.
- **Safe zones:** keep content inside `SAFE` (top 200px for the player UI, bottom 460px for captions and
  channel info). Always use `<Scene>` as the scene root, because it applies these insets.
- Text sizes: never below 32px. Titles are 120px (`fontSize.title`), notes 56px, body text 60–84px. Keep code lines to 38 characters or fewer at 36px.
- **Titles stay pinned.** A scene's title or note goes in `<Scene header={...}>`, and zooms or pans go in
  `<Scene camera={[...]}>`. The camera then moves only the content below the header, and the title never scales or
  shifts. Don't wrap a scene that has a title in `<Camera>`. Set `headerHeight` to about 150–180 for a one-line Note,
  about 240 for a two-line Note, and about 340 for a two-line Title.
- Motion: something should change every 1–3 seconds. Use the camera (`Camera`, `Punch`) for emphasis, not decoration.
  One main visual per scene.

## Building blocks (`import { ... } from "../../components"`)

All `delay` / `at` values are **scene-local frames**. Use `wordAt(n)` from `src/lib/animation`.

| Block | Use for | Key props |
|---|---|---|
| `Scene` | Root of every scene (safe area + column layout, pinned header, stage camera) | `header`, `headerHeight`, `camera=[{at, scale, focus, duration}]`, `align` start\|center, `justify`, `gap` |
| `Title` | Big handwritten headline with a red squiggle underline | `text`, `highlight={{word: color}}`, `underlineWidth`, `delay` |
| `HandText` | Handwritten text written in word by word | `text`, `size`, `highlight`, `align`, `delay`, `stagger` |
| `Note` | Small red handwritten note with an underline ("index = offset in slots") | `text`, `delay`, `color` |
| `Label` | Small grey caption ("address") | `text`, `delay` |
| `BigNumber` | Big glowing number; changes pop | `value` or `steps=[{at, value}]`, `label`, `color`, `size` |
| `SwapText` | One line of commentary that changes over time | `steps=[{at, text, color}]` |
| `SketchBox` | Hand-drawn pastel box with a label | `width`, `height`, `color` (palette), `label`, `delay`, `lift` 0..1, `dim` 0..1, `seed` |
| `SketchArrow` | Hand-drawn arrow in the parent's coordinates | `from`, `to`, `bow`, `color`, `delay` |
| `CircleMark` | Pen circle around something | `cx`, `cy`, `rx`, `ry`, `delay` |
| `Bracket` | Bracket with a label under an element ("base = 100") | `width`, `label`, `delay` |
| `Highlighter` | Yellow marker swipe behind inline text | `delay` or `progress` |
| `Pointer` / `DottedTrack` | Red pointer and dotted track | used inside `ArrayViz` |
| `CodeBlock` | Code on paper: lines slide in left → right, line highlights, zoom | `code`, `language`, `delay`, `lineStagger`, `steps=[{at, lines:[1-based], zoom}]` (a step without `lines` clears the highlight), `fontSize` |
| `ArrayViz` | Arrays, lists, memory slots | `items` (values or `{label, color, sub}`), `steps=[{at, active, found, dim}]`, `pointer={keys:[{at,index}], label}`, `bracket` |
| `KeyValueTable` | Hash maps, dicts, caches | `title`, `rows=[{at,k,v}]`, `lookups=[{at,k}]`, `headers` |
| `BarChart` | Comparisons, complexity, stats | `data=[{label, value, display, color}]`, `delay`, `stagger` |
| `FlowDiagram` | Boxes and arrows: request flow, architecture, recursion, pipelines | `nodes=[{id,label,x,y,color,at}]`, `edges=[{from,to,at,label}]`, `focus=[{at,id}]` |
| `StepList` | Numbered takeaways or algorithm steps | `items`, `active=[{at,index}]` |
| `Camera` | Smooth zoom or pan. Prefer `Scene`'s `camera` prop, which keeps the header pinned. Use `Camera` directly only for scenes without a title | `keys=[{at, scale, focus:[x,y], duration}]` (`scale: 1` with no focus re-centres) |
| `Punch` | Quick punch-in on a beat ("Done!") | `at`, `amount` |
| `Drift` | Slow constant zoom to keep static scenes alive | `from`, `to`, `frames` |

Lower-level helpers: `tween`, `stepValue`, `useEnter`, `usePop`, `fadeUp`, `wordAt` in `src/lib/animation.ts`,
and the rough geometry functions in `src/lib/sketch.ts`. If you need a new block, build it from these
primitives in `src/components/`, export it from `src/components/index.ts`, and add a row to this table.

Scene transitions: scenes play back to back. Each scene fades in over its first ~0.7s (`FADE_IN_FRAMES`) and fades
out over its last ~0.6s (`FADE_OUT_FRAMES`), both counted inside its `seconds`. The first scene starts visible and
the last one doesn't fade out. The narration checker adds 1s of padding per scene, so the speech finishes before the
fade-out starts. Don't put an important beat in a scene's last 0.6s.

## Engine defaults and reset

The engine (everything except your own `src/videos/<id>/` folders and the registry) has a saved default copy in
`.engine/defaults/`.

- Prefer the existing blocks. If a video needs something custom, build it inside that video's folder. Change shared
  engine files (`src/components`, `src/lib`, `src/theme.ts`, scripts, docs) only when the user asks for an engine change.
- `npm run engine:status` shows what differs from the defaults.
- `npm run engine:reset` restores the defaults. It backs up the current files to `.engine/backups/` first, and
  `npm run engine:undo` reverts the last reset. Use `npm run engine:reset -- --dry` to preview.
- `npm run engine:snapshot -- --yes` makes the current engine the new defaults. **Only run it when the user explicitly asks.**
- Slash commands (Claude Code in `.claude/commands/`, OpenCode in `.opencode/commands/`, kept identical): `/reset-engine`, and `/new-video [--fresh] <idea>` (`--fresh` resets the engine first).

## Reference examples

- `src/videos/two-sum/`: a full ≈62s explainer (hook → problem → brute force → idea → walkthrough → code → compare → CTA).
- `src/videos/blocks-demo/`: `FlowDiagram`, the memory-layout `ArrayViz` with sub-labels, bracket, pointer and `CircleMark`, and `StepList`.
- `src/videos/_template/`: the starting point copied by `npm run new`.
