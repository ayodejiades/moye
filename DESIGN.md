# Moye design guide

This file is for whoever changes Moye's screens next, including a smaller model working alone. It
describes the landing page as built, then gives exact steps for every other page. Every decision
you need has been made here. Do not stop to ask. If something is missing, use the rule in section 13.

Order of authority: the user's latest message, then `docs/SPEC.md`, then this file, then `AGENTS.md`.
`docs/BOUNTIES.md` and any mention of a dark "aurora" theme are old scaffold text. Ignore them.

Contents

1. What Moye should feel like
2. Rules that are never broken
3. Colour, type, space and motion
4. What we learned from the research
5. Zero friction
6. Explicit state, and how to fix implicit state machines
7. Moyo
8. The 3D code, and how to reuse it
9. Mistakes already made, so you do not repeat them
10. Edge cases every change must survive
11. Page by page instructions
12. How to check your work
13. When this file does not answer something

---

## 1. What Moye should feel like

A soft toy in a quiet meadow. A child of five to ten opens it and wants to poke something. Their
parent looks over and sees that nothing is rushing, selling or counting down.

Three tests for any screen:

- **Logo test.** Cover the word "moye". Could this be another learning app? If yes, it is too plain.
  Moyo, her velvet coat, the honey and the meadow are what make it ours.
- **Squint test.** Blur your eyes. One thing should stand out. If three things do, remove two.
- **Poke test.** A child taps the most interesting thing on the screen. Something kind must happen.

## 2. Rules that are never broken

| Rule | Why |
|---|---|
| One main button per screen section | Children read buttons as instructions. Two means "which one?" |
| No timers, countdowns, lost lives or broken streaks | SPEC. Moye never makes a child feel late |
| Never say "wrong". Say "Almost", then the next step | SPEC |
| Sound is off until the child turns it on | Classrooms, and children who find noise hard |
| Honey colour means a reward and nothing else | Otherwise it stops meaning anything |
| Colour is never the only signal | Add an icon, a word or a shape |
| Tap targets are 44px at the very least, 56px in lessons, about 75px for toys | Small hands |
| A number on screen is computed or is in `evidence/` | Honesty |
| No pills (`rounded-full`), no emoji, no italics, no weight above 700 | House style |
| No gradients, no glass blur, no glow borders, no badge clusters | They are the look of a generated page |
| No small label above a heading, no "01 02 03", no count up numbers, no typing headline | Same reason |
| No row of three or four identical cards with an icon, title and sentence | Same reason |
| No hyphens in visible text, no em dashes | House style. Rewrite the sentence |
| The app works with no network and never needs deAPI | SPEC section 9 |

Say it once, in the fewest words that are still true. If the picture or the button already says it, cut the line.
Copy is plain and says what happens. "The jar fills up, then Moyo goes to bed" is good.
"Build healthy learning habits" is not, because nobody can picture it.

## 3. Colour, type, space and motion

Colours are CSS variables in `app/globals.css`. Use the variables, never Tailwind colour scales
(`amber-50`, `teal-100`, `zinc-200` and `purple-50` are all old leftovers to replace).

| Variable | Use |
|---|---|
| `--paper` | Page background |
| `--plum-900` | Text, outlines, night cards |
| `--plum-700` | The main button, links, selected outline |
| `--plum-500`, `--plum-100` | Support surfaces |
| `--fg-muted` | Second level text |
| `--honey-500`, `--honey-700` | Rewards only. 700 for text |
| `--teal-500`, `--teal-700` | Correct and done. Always with a tick or a word |
| `--rose-400` | Moyo's ears, cheeks and paws, and small accents. Never an error |

Replacement table for old classes:

| Old | New |
|---|---|
| `bg-amber-50`, `border-amber-200` | `bg-[color-mix(in_srgb,var(--honey-500)_16%,var(--paper))]`, no border |
| `bg-teal-50`, `bg-teal-100` | `bg-[color-mix(in_srgb,var(--teal-500)_14%,var(--paper))]` |
| `bg-zinc-50`, `bg-zinc-200`, `border-zinc-200` | `bg-[var(--paper)]`, `border-[var(--border)]` |
| `text-zinc-500`, `text-zinc-600` | `text-[var(--fg-muted)]` |
| `bg-purple-50/60` | `bg-[var(--plum-100)]` |
| `rounded-[2.5rem]` | `rounded-3xl` |
| `transition-all` | Name the property: `transition-colors`, `transition-transform` |
| `uppercase tracking-wider` | Delete both. Use sentence case |

**Type.** Lexend, or OpenDyslexic when the child picks it. Headings 600 or 700 with
`text-wrap: balance`, paragraphs with `text-wrap: pretty`. Body is at least 16px, lesson text at least
20px, and nothing a child reads is below 16px. `text-xs` is allowed only for legal text.

**Space.** Only 0, 0.5, 1, 2, 3, 4, 6, 8, 10, 12, 16, 20 and 24. Cards use `p-6 sm:p-10` and
`rounded-3xl`. Sections use `py-16 sm:py-24`. Leave out a border when the surface already has a colour.

**Buttons.** `btn-3d` plus one of `btn-3d-plum`, `btn-3d-card`, `btn-3d-teal`, `btn-3d-honey`. Their
padding is set in CSS, so never add `py-*` or `px-*` to them. Main buttons are `text-base`.
`btn-3d-night` sits beside `btn-3d-plum` on dark backgrounds.

**Motion.** One shot CSS motion is 300ms or less. Ambient loops last 3 seconds or more and move 6px or
less. At most two CSS loops run at once. Animate only transform and opacity. Everything has a finished
still picture for Calm Motion and for `prefers-reduced-motion`.

## 4. What we learned from the research

Each line is a finding and what it changed here.

**Children's interfaces** (Smashing Magazine's guide to design for children, Google's Building for kids,
Sesame Workshop's touch screen best practices, Nielsen Norman Group)

- Every tap needs an answer the child can see. So bees laugh, eggs hatch, stars light up, Moyo reacts
  differently to nose, ears, tummy and feet.
- A tap is reliable. Double tap, long press and precise drags are not. So every toy works with one tap,
  and dragging Moyo is an extra.
- A hint after six to eight quiet seconds helps. So the next bee hops after seven, three times at most.
- Show the result of a wrong answer kindly, then offer the next step at once.
- Rewards should arrive without a shop or a menu. So counting to five drops a hat on Moyo's head.
- Background music annoys adults, and adults decide. So there is none.

**3D that looks finished** (writing by game artists on shape, light and colour, the twelve principles of
animation, and three.js performance guides)

- Light matters more than detail. One warm key light with soft shadows, a cool sky fill, a light behind
  for the edge, and a soft environment map. Flat light was why the first version looked wrong.
- A character needs a texture you want to touch. Velvet did more than any extra shape.
- Distance is paler. Three layers of hills fading into the sky colour give depth for almost nothing.
- Big head, big low eyes, small nose and mouth close together. That is where cute comes from.
- Nothing moves in a straight line or stops dead. Jumps stretch, landings squash, ears arrive late.
- Round every edge. A sharp edge reads as unfinished.
- The scene must touch itself: grass over feet, shadow under chin, hat pressed on fur.

**Landing pages** (Awwwards, Dribbble and Behance work on mascots, and the Abide project's design rules)

- One idea for each section and one gesture for each idea.
- Reuse one world at two times of day. The page starts in a sunny meadow and ends in the same meadow at
  night, with the visitor's pointer carrying a firefly. That ending is the surprise.
- Fewer links in the header. Anything that is not needed in the first minute goes in the footer.

## 5. Zero friction

Before adding a control, go down this list and stop at the first yes.

1. Can the app decide? Then decide, and show no control. (The next hat is chosen for the child.)
2. Can the thing itself be the control? Then make it tappable. (Tap the jar, not a button under it.)
3. Can picking also mean confirming? Then drop the Continue button. (Tapping a theme moves on.)
4. Is it rarely changed? Then it goes in Comfort settings.
5. Only now may you add a button, and it must replace another one.

Limits: one main button per section, three choices in a row, two taps from landing to a question, one
sentence under a heading. If a screen has more, remove things until it fits.

The header holds the logo, one text link at most, the comfort icon and one button. On phones the text
link goes away because the footer has it.

## 6. Explicit state, and how to fix implicit state machines

This is the most important code rule. **Whenever you touch a component, fix any implicit state machine
you find in it.** An implicit state machine is a set of separate variables that together mean "where we
are", with nothing stopping them from disagreeing.

### How to spot one

Run this on the file you are editing, then look for the patterns below.

```bash
grep -nE "useState|useReducer|useEffect|setTimeout|useRef" app/lesson/page.tsx
```

| Sign | Example | What goes wrong |
|---|---|---|
| Two or more booleans about one thing | `isLoading`, `hasError`, `isDone` | Eight combinations, three of them real |
| Several setters called in a row | `setSelected(null); setFeedback("idle"); setReward(null)` | Someone forgets one in the next handler |
| State copied from other state | `percent` stored beside `total` | They drift apart |
| An effect that only sets state from state | `useEffect(() => setPose(...), [feedback])` | One wrong frame, then a fix |
| A value that only makes sense sometimes | `reward: Reward or null` beside `phase` | `null` checks everywhere |
| A timer that nobody cancels | `setTimeout(() => setX(false), 280)` | Fires after the child has moved on |
| `any` or `string` for a fixed set | `useState<string>("all")` | A typo compiles |

### How to fix it

1. Write down the situations in words. "Waiting for an answer. Answered, almost. Answered, right."
2. Make one type with one name for each, and put data only where it exists.
3. Write one function: current situation plus event gives the next situation. Events that make no sense
   return the same object.
4. Work out everything else while rendering. Delete the extra variables and the effects that kept them
   in step.
5. Start timers in an effect that depends on the situation, and return a cleanup.

### Example 1: overlapping flags

Before:

```tsx
const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
const [feedbackState, setFeedbackState] = useState<"idle" | "wrong" | "correct">("idle");
const [latestReward, setLatestReward] = useState<HoneyRewardResult | null>(null);
const [exampleSeen, setExampleSeen] = useState(false);

// Next question: four setters, and a bug the day somebody forgets one.
setSelectedOptionId(null);
setFeedbackState("idle");
setLatestReward(null);
setExampleSeen(false);
```

After:

```tsx
type Turn =
  | { phase: "example" }
  | { phase: "asking" }
  | { phase: "almost"; optionId: string }
  | { phase: "right"; optionId: string; reward: HoneyRewardResult };

type TurnEvent =
  | { type: "example-read" }
  | { type: "missed"; optionId: string }
  | { type: "solved"; optionId: string; reward: HoneyRewardResult }
  | { type: "next"; hasExample: boolean };

export function nextTurn(turn: Turn, event: TurnEvent): Turn {
  switch (event.type) {
    case "example-read":
      return turn.phase === "example" ? { phase: "asking" } : turn;
    case "missed":
      return turn.phase === "asking" || turn.phase === "almost" ? { phase: "almost", optionId: event.optionId } : turn;
    case "solved":
      return turn.phase === "asking" || turn.phase === "almost" ? { phase: "right", optionId: event.optionId, reward: event.reward } : turn;
    case "next":
      return event.hasExample ? { phase: "example" } : { phase: "asking" };
  }
}

// Read, never stored:
const hintVisible = turn.phase === "almost";
const pose = turn.phase === "right" ? "cheer" : turn.phase === "almost" ? "think" : "body-double";
```

### Example 2: state that copies other state

Before: `const [full, setFull] = useState(false)` beside the jar's total.
After, from `components/landing/jar-toy.tsx`:

```tsx
/** null is an empty jar. Full or not is read from the reward, never stored beside it. */
const [reward, setReward] = useState<HoneyRewardResult | null>(null);
const full = reward?.hitDailyCap ?? false;
```

### Example 3: a timer tied to a situation

From `components/hero-mascot-interactive.tsx`. Changing world sends `again`, the phase stops being
`won`, and the cleanup cancels the wait.

```tsx
useEffect(() => {
  if (game.phase !== "won") return;
  const id = window.setTimeout(() => send({ type: "again" }), 5000);
  return () => window.clearTimeout(id);
}, [game]);
```

Working examples to copy: `play` in the hero, `Climb` in `climb-toy.tsx`, `Mood` in `stage/rig.ts`,
`Mode` in `stage/base.ts`, `SceneStatus` in `use-scene.ts`.

Leave alone: a single boolean that stands by itself (`paused`, `sheetOpen`), and settings a person
changes one at a time. Those are not state machines. When you extract a `next…` function, put it in
`lib/` and add a test that sends each event in each phase.

## 7. Moyo

Moyo is a honey badger cub. She is "she".

Use the right Moyo.

| Component | Where |
|---|---|
| 3D, through a scene in `components/landing/stage/` | One big moment on a page |
| `MoyoStill` in `components/landing/moyo-still.tsx` | Everywhere else. Photographs of the 3D Moyo, also the fallback when 3D cannot run. `StillPose` lists what she can be doing |
| None | The header. The logo is the word "moye" alone |
| `ChildMoyo` and `DressedMoyo` | Wherever the child's own outfit must show. The pose is one picture, and each hat, scarf and pair of glasses is another laid on top, photographed in that same pose |

**There is no flat Moyo.** Every picture of her comes from the one 3D model. If you change how she looks, run
`node scripts/moyo-stills.mjs` and `node scripts/moyo-acts.mjs`. The first also makes `meadow.webp`, three
flowers and the share image. The second makes the poses, everything she wears and the app icon.

**She does something different on each page, and it says what the page is for.** Waves hello on Start and the learning path,
reads through the worked example, thinks on a starting question, sleeps when the child is done, looks through a
magnifying glass on How Moye decides, holds a padlock on Privacy, a chart on Grown ups, a suitcase on Offline and a map on a missing
page. In a story she wears a sun hat, holds a football or wears a space helmet (`lib/story-art.ts`).

**The app icon is the letter m, not her face.** At 16 pixels a face is a blur. The m is cream with her honey stripe down
the middle.

**The landing page island follows the page's day**: a low sun and sunset colours while it grows, then moon and lanterns
once all four things are there. Both lights are drawn by `scripts/land-places.ts`.

**Pictures of things are 3D too**: `public/counters`, `public/shelf`, `public/scenes` and `public/island`, all made by
`node scripts/place-stills.mjs`. `components/ui/svg-icons.tsx` is only for signs such as a tick, a lock or a speaker.

How the 3D Moyo is built, and why each number is what it is:

- The head is 3 wide, the body 2.2. Feet at y = 0, head centre at `HEAD_Y` (2.0).
- **The head must never float.** Dark fur runs unbroken from cheek to shoulder. The cream face stops
  above the chin and the cream belly starts below the neck. If the creams meet, the face becomes a disc
  hanging over a body. This went wrong twice.
- **Her coat is velvet, not long fur.** `PILE` in `stage/kit.ts` keeps strands short and `sheen` lights the
  edges. Long pointed strands are the same shape as blades of grass, and she vanished into the meadow.
  No two materials next to each other may share a texture.
- Her honey stripe narrows to a rounded point. Her arms rest on her tummy. Hanging arms looked like stumps.
- Blush is painted only on cream. On dark fur it looks like a bruise.
- The mouth is two small curves. A smile is the same mouth, wider. **No tongue.**
- Blinking swaps to closed lids (`sleepEyes`). Squashing the glossy eye looks like a glare.
- Hats sit on `hatSlot`, touch the fur all the way round, and leave the eyes clear. Check a new hat from
  the front, from the side and from behind.
- The acorn cap needs rows of overlapping scales, a rim, a stem and two leaves. A plain dome looked like a bowl.
- The four prizes on the landing page are the flower crown, wizard hat, beanie and golden crown.

Moyo's voice: short, warm, never clever at the child's expense. "Boop! You found my nose."

### Art should explain, not decorate

On the landing page the question "2, 4, 6, what comes next?" grows as patches of flowers, each with one
more pair. A miss shows the missing pair faintly. A right answer makes it bloom. Copy that idea: when you
add a picture, let it show the thing being taught (`components/landing/flower-patches.tsx`). Keep the
background free of anything a child might count by mistake.

### State

A screen has one state, written as a union of the things it can be doing (`lib/first-steps-run.ts`,
`lib/profile-desk.ts`, `lib/lesson-controller.ts`). Do not add a second `useState` that only means something while the
first has a certain value: that is how "remove" and "restore" once came to be open together.

## 8. The 3D code, and how to reuse it

Everything is made in code with three.js 0.180. There are no model files, so there is nothing to
download, license or lose offline. It loads with `import()` after the page is usable.

| File | Job |
|---|---|
| `stage/kit.ts` | Colours, materials, shapes, `turned()` for round things, `fur()` |
| `stage/base.ts` | Renderer, studio light, clock, `Spring`, Calm mode, pausing, giving up safely |
| `stage/rig.ts` | Moyo's acting: look, react, hop, cheer, sleep, hats |
| `stage/moyo.ts` | Moyo's body and the hats |
| `stage/worlds.ts` | Meadow (day or night), dinosaurs, space, and the things to count |
| `stage/honey.ts` | The amber material and one drop |
| `stage/index.ts` | The hero |
| `stage/jar.ts`, `climb.ts`, `night.ts` | The jar, the islands, the footer |
| `use-scene.ts` | React side: load near the viewport, size, pause, Calm, fallback |
| `can-run-3d.ts` | Says no to data saver, missing WebGL, and computers with no graphics chip |

### Adding a scene to a page

Use one new 3D scene per page at most, and only where section 11 says so.

1. Write `stage/your-scene.ts`. Copy the shape of `jar.ts`, the simplest one.

```ts
export function createYourScene(canvas: HTMLCanvasElement, onLost: () => void) {
  const base = createBase(canvas, onLost, 5);
  const rig = createRig(base);
  base.step = (dt) => rig.step();      // movement. Never called in Calm mode
  base.settle = () => rig.settle();    // Calm mode: jump to the finished picture
  base.pose = () => rig.pose();        // put shapes where the clock and springs say
  return {
    setCalm: base.setCalm, setActive: base.setActive, dispose: base.dispose,
    resize(w: number, h: number) {
      base.size(w, h);
      const view = Math.max(5.4, 6.7 / (w / h)); // always fits the width, so phones do not crop
      base.frame(w, h, view, 0, view / 2 - 0.75, 1.1);
      base.wake();
      base.draw();
    },
    cheer: rig.cheer,
  };
}
```

2. In the component, keep the loader outside the function and always draw a fallback.

```tsx
const loadScene = () => import("@/components/landing/stage/your-scene").then((m) => m.createYourScene);

const { boxRef, canvasRef, sceneRef, status } = useScene(loadScene);

<div ref={boxRef} aria-hidden="true" data-inview="false" className="relative h-80">
  <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full ${status === "live" ? "" : "invisible"}`} />
  {status !== "live" && <MoyoStill pose="smile" className="w-40" />}
</div>
```

3. React owns the truth. An effect tells the scene what changed, as `jar-toy.tsx` does with `setLevel`.
   A scene never keeps a score.
4. The canvas is hidden from screen readers. Put a real `<button>` around or over it, with a label, and
   put the result in a `role="status"` line.

### Why not Blender

A Blender render is a picture. It cannot follow the pointer, spin, wear a hat or fall asleep. A Blender
model could, but it adds a file to download and keep in step with the hats, and Blender is not installed
here. The problems we had were shape, light and texture, and all three were fixed in code. Revisit this
only if Moyo needs to walk or use her hands.

### Joining two worlds

Never put two unrelated colours edge to edge, and never hide the join with a gradient or a set of
parallel waves. Let one world turn into the other: `components/landing/dusk.tsx` takes the last meadow's
own green through teal to the night sky's own colour, hill by hill, with bigger and darker trees as the
hills come closer. The first and last colours must match their neighbours exactly.

## 9. Mistakes already made, so you do not repeat them

| What happened | Cause | Rule |
|---|---|---|
| Moyo's body vanished, only head and paws showed | A `//` comment at the end of painted fur code swallowed the closing brace, so the shader failed | Closing braces go on their own line in shader text. Shader failure now switches to her photograph |
| Islands and cups looked hollow | `turned()` points were listed top to bottom | List points bottom to top |
| Head floated | Cream chin touching cream belly, narrow shoulders | Section 7 |
| Hat hovered from the side | The head is narrower front to back than side to side | Check three angles |
| Flat disc around the firefly | One see through ball | Several thin ones |
| Moyo's fur looked like the grass | Long spiky strands on both | Short velvet for her, blades for the grass |
| Empty sky at 2200px wide | Scenery built for a laptop | Look at 320, 375, 768, 1280 and 2200 |
| Moon behind the headline | Placed without checking the text | Words win. Keep scenery clear of text |
| Ten controls under the hero | Every feature had a button | Section 5 |
| Drawn Moyo's stripe ran into the eye | Shapes not clipped to the head | Clip paint to its shape |
| Crawling on computers with no graphics chip | 3D drawn by the processor | `canRun3D()` |
| `pnpm` used another machine's store | Old `node_modules` | `CI=true pnpm install --frozen-lockfile` |

## 10. Edge cases every change must survive

- Widths 320, 375, 768, 1280 and 2200. No sideways scroll.
- Calm Motion from Comfort settings, and the system's reduced motion setting. Nothing moves, nothing is
  missing.
- No WebGL, data saver on, graphics lost while the page is open. Her photograph appears and all buttons work.
- Keyboard only. Tab reaches everything, the ring is visible, Enter and Space do what a tap does.
- Extra large text and OpenDyslexic together. Nothing is cut off.
- Tapping very fast, tapping twice, tapping during an animation.
- First visit with empty storage, and a visit with years of it. Names of 1 letter and of 30.
- Zero honey, full honey, no unlocked levels, all levels complete.
- Sound on with no voices installed. The words are always on screen too.
- Leaving the page mid sentence. Speech stops and timers are cancelled.

## 11. Page by page instructions

Do one page at a time, in this order. Finish section 12 for it before starting the next. Keep every
existing `data-demo` attribute on the element that does that job, because the demo test clicks them.
Keep every feature unless the step says to remove it.

### 11.1 Shared header (do this first)

`/learn`, `/hive`, `/grownups` and `/proof` each have their own header with different buttons.

1. Create `components/app-header.tsx`: logo linking to `/learn` (to `/` on `/proof` and `/grownups`),
   an optional `children` slot for one thing, then `<ComfortButton quiet />`. Height `h-16`, same border and
   background as the landing header.
2. The slot holds: honey count linking to `/hive` on `/learn`; honey count on `/hive`; nothing elsewhere.
3. Delete the old headers. Remove the "Deterministic" badge on `/proof`. Remove the Grownups button from
   `/learn`, since parents reach it from the landing page.
4. `/learn` has a "Comfortable reading" quick button with `data-demo="a11y-dyslexia-quick"`. No test
   clicks it. Remove it, because Comfort settings has the same switch.

### 11.2 `/start` (391 lines)

Goal: from landing to the first question in as few taps as possible.

State to fix: `authMode`, `step`, `selectedTheme`, `selectedLens`, `placement` and `selectedProfileId`
describe one journey. Replace them with one reducer in `lib/start-flow.ts`:

```ts
type Start =
  | { at: "name"; draft: Draft }
  | { at: "place"; draft: Draft }
  | { at: "theme"; draft: Draft }
  | { at: "quiz"; draft: Draft }
  | { at: "result"; draft: Draft; placement: PlacementResult }
  | { at: "profiles" };
type Draft = { name: string; curriculum: string; theme: string };
```

`placement-result` with no placement can happen today and shows a blank card. The type above makes that
impossible.

Layout:

1. One question per screen. `MoyoScene` on top (Moyo in a window onto the story the child chose,
   cheering after a choice), the question as the `h1`, the answers below. Nothing sits behind a field.
2. Remove the two tab switcher. Put one text link at the bottom: "I have a profile here" or "New here".
   Today the same switch appears twice.
3. Keep the default name in the field, because the demo types over it. Enter submits it.
4. Picking a country moves on. Remove the "Continue to Story Theme" button. The name screen keeps one
   plum button, "Next".
5. Picking a theme moves on. Make the three themes big picture buttons at least 120px tall with the icon
   at 96px. Remove "Start Learning" from this screen, since the quiz has Skip.
6. Back is a quiet text button at the top left on every screen but the first.
7. In the profile list, a tap opens that profile straight away. Remove the separate Continue button.
   Drop the streak chip. Keep the name and honey.
8. `isAnjola` picks an avatar from the child's name. Replace it: choose by position in the list.
9. Keep the "Profiles stay in this browser" note word for word. It is an honest statement about privacy.

`docs/demo-path.json` types the name and then clicks the country. If you split them into two screens, the
demo needs a click on Next in between. Simplest path that keeps the demo intact: keep name and country
together on the first screen. Do that.

### 11.3 `/learn` (349 lines)

Goal: one obvious thing to do, which is start the next level.

1. The path is the hero: small 3D islands in the child's own world, alternating left and right. Each one carries
   what its level is about (an abacus, coins, a bundle of ten). Steps run between the rows, never behind a word.
2. Moyo stands on the island to do next, beside the one plum button, "Start". Finished islands get a tick and can be
   played again, and the steps behind them turn plum. Later ones carry a lock and are a little faded.
   Islands and objects: `node scripts/place-stills.mjs trail`.
3. Remove: the percentage and bar (the trail shows it), the "Quick Stats" card (a repeat), the "No rush,
   no timers" card (the app should act it out), and the "Visit Hive" button on the outfit card. Make the
   outfit card itself the link to the hive.
4. The trail stands in the open under the land's own sky: no box, no picture above it, so Start is in view at once.
   On a phone it winds down. From 1024px it runs left to right and the whole way fits one screen.
   Under it: the review card when something is due, then three tiles (energy, a moment, dress up Moyo), then the
   install button when the browser offers one.
5. State: `open` is `"energy" | "moment" | null`, so only one tile is ever open.
6. Compute each level once: `type LevelStatus = "done" | "now" | "later"`. Replace `isCompleted`,
   `isUnlocked` and `isActive` with it, in `lib/level-status.ts`, with a test.
7. No 3D here. A child may open this page many times a day on an old phone.

### 11.4 `/lesson` (857 lines)

This is the calm page. Do not add 3D, scenery or new motion. The question is the only bright thing.

State to fix, in this order, with tests passing between each:

1. `selectedOptionId`, `feedbackState`, `latestReward` and `exampleSeen` become `Turn` from section 6.
   Put it in `lib/lesson-turn.ts` with a test.
2. `masteredIds`, `retakeIds`, `questionQueue` and `currentIndex` become one `Run` with a reducer in
   `lib/lesson-run.ts`: `{ queue, index, mastered, retakes }`, events `solved`, `missed`, `next`.
   Keep the behaviour: a missed question joins the end once, and the bar counts mastered questions.
3. `pKnown` and `masteryState.newPKnown` are the same number. Keep the whole `MasteryUpdateResult` or the
   number alone, whichever the screen needs, and delete the other.
4. Done: speech lives in `lib/speak.ts`, the only way Moyo speaks. `Speech` is `quiet`, or `speaking` with its
   source (`recording` or `device`) and the current word. English recordings are in `public/voice`, made by
   `scripts/record-voice.mjs`. After changing any spoken line, run it again.
5. Leave `paused`, `rulerTop` and `deviceVoices` alone.
6. The level unlocks in two places: in `evaluateAnswer` and again in `handleNextQuestion`. Check that
   `completeLevelAndUnlockNext` can run twice safely, then keep only the first call.

Behaviour that must not change: keys 1 to 4, A to D, Enter, R, P and Escape; tapping another answer after
a miss is a retry; after a right answer only Continue moves on; Escape closes the comfort sheet first.

Look:

1. Split the file: `components/lesson/` with `question-card.tsx`, `answer-list.tsx`,
   `feedback-strip.tsx`, `lesson-header.tsx`. Aim for under 300 lines in the page.
2. Header: leave, progress bar, one menu icon. Read aloud sits on the question itself, because that is
   what it reads. Pause, ruler and language go in the menu.
3. Answers are `btn-3d btn-3d-card`, at least 64px tall, one column on phones and two on wide screens.
4. Feedback slides up from the bottom in one strip: icon, one sentence, one button. Honey shows in the
   same strip. Nothing covers the question.
5. Moyo is 96px beside the question, changing pose with the turn.
6. A worked example has the screen to itself, with one button, "Now I will try one". The question and
   its answers come after it, and answer keys do nothing until then.

### 11.5 `/done` (102 lines)

Goal: an ending, so a child can stop. This page gets a 3D moment.

1. Reuse the jar: `useScene` with `createJarScene`, on a `--plum-900` card, level set to
   `Math.min(1, state.honeyBalance / 50)`. A full jar already puts Moyo to sleep. When the jar is not full
   call `setMood("asleep")` as well: add `setMood` to what `jar.ts` returns, passing it to `rig.setMood`.
2. The text: `h1` "Done for today. Rest anytime." keeps its words, then one sentence naming the level.
3. One plum button, "Back to the path", linking to `/learn`. Under it one text link, "See Moyo's hive".
4. Remove the badge, the two stat tiles, and the "Next level ready" box.
5. **Two false statements to fix.** `+{state.honeyBalance}` is the whole balance labelled as if it was
   earned now. The store
   keeps no daily amount, so drop the plus and write "honey in your jar".
   "All 15 questions mastered" is fixed text. Read it from the store or write "Level finished".
6. `levelNames` is a copy of the level list and is missing the later levels. Move `SKILL_NODES`
   out of `app/learn/page.tsx` into `lib/levels.ts` and read names from it on both pages.

### 11.6 `/hive` (about 300 lines)

Goal: dressing up, the most fun page after the landing page. This page gets a 3D moment.

1. Moyo takes the top half in 3D on the meadow. Tapping an item you own puts it on and Moyo cheers.
2. Everything in the shop exists in 3D, both live on the turntable and as pictures. **Never show Moyo missing what the
   child is wearing.** `tests/moyo.test.mjs` fails if any item lacks a picture in any pose.
3. The shop is a grid of square picture tiles, two across on phones and four on wide screens. The tile
   is the button. Picture at 64px, name, price with the honey icon. Tap to buy and wear.
   Remove the Unlock, Equip and Wearing buttons. A worn item has a thick plum outline, a tick and
   `aria-pressed="true"`.
4. Too dear: the tile stays readable and says how many more honey, "4 more honey". Never grey it out.
5. Buying spends honey, so confirm on the tile itself: first tap turns the price into "Tap again to
   get it", second tap buys. One value: `const [asking, setAsking] = useState<string | null>(null)`.
   Keep `data-demo="buy-hat"` and `data-demo="owned"`. The demo then needs a second click step in
   `docs/demo-path.json`. Add it.
6. `activeCategory` is `useState<string>`. Type it from `CATEGORIES`.
7. Replace the 22 case `switch` with a lookup object from id to icon.
8. Keep "Keep a picture" at the bottom, as it is.

### 11.7 `/grownups` (315 lines)

For tired adults. No live 3D, no toys, no mascot above 112px.

1. First screen answers one question: how is this child doing this week? The name as `h1`, then the
   plain sentences from the existing summary in 18px text, then "Copy summary" as the one plum button.
2. The child picker is a row of names above it, only when there is more than one child.
3. Skill details are a table with words ("Getting there", "Solid"). The probability goes in a second,
   muted column for teachers.
4. Classroom tools move below under their own `h2`.
5. Sample data must say it is sample data, in words, beside the name.
6. `selectedChildIndex` breaks when the list changes. Store the child's id.

### 11.8 `/proof` (833 lines)

For judges and teachers. Keep every calculation, and keep every number that comes from `evidence/`.

1. Title in the product's words, "How Moye decides". Keep "Code decides, models suggest." as the sentence
   below it.
2. Lead with the climb: reuse `<ClimbToy />` as the first thing, since it runs the real `updatePKnown`.
3. The three tabs become three sections down the page, so nothing is hidden. Delete `activeTab`.
4. `triggerAudit` waits 280ms to look busy. That is a fake delay. Remove `isRunningAudit` and the timeout,
   run the checks, and show the time.
5. `simulatedHoney` and `lastDropType` change together: one object.
6. Split each section into its own file in `components/proof/`.
7. Remove `font-mono` chips from sentences. One "Where this lives in the code" line per section is enough.

### 11.9 `/privacy` (126 lines)

Light touch. Use the shared header, replace old colour classes from section 3, and check the statements
still match the code (`tests/privacy.test.mjs`). Do not reword promises.

### 11.10 Error, loading and offline

`app/error.tsx` and any empty states: `MoyoStill pose="oops"` or `pose="lost"`, one sentence on what
happened, one button. Never blame the child.

## 12. How to check your work

Never call a page done from reading code. Look at it.

1. Types and lint, with zero warnings: `npx tsc --noEmit` then `npx eslint --max-warnings 0`.
2. Unit tests: `pnpm test`, `pnpm test:features`, `pnpm test:landing`.
3. Production build and server: `pnpm build`, then `DEMO_MODE=1 pnpm start -p 3111`.
4. Browser tests, each with `BASE_URL=http://localhost:3111` in front: `pnpm test:landing:e2e`,
   `pnpm test:a11y`, `pnpm test:keyboard`, `pnpm test:site`, `pnpm test:demo-path`.
5. Take screenshots at 375 and 1280 and open them. Ask the three questions in section 1.
   For 3D, start Chromium with `--use-gl=angle --use-angle=metal --enable-gpu` on a Mac. Without those
   flags the test browser has no graphics chip and correctly shows her photograph, so you would not be
   testing 3D at all.
6. Go through section 10.

`pnpm test:integration` needs a `DATABASE_URL` and refuses to run without one. That is by design.

If a test fails because the page changed on purpose, change the test to check the same promise in the new
place, and say so in the commit. Never delete a promise. Never loosen a limit to get a pass.

Commit after each working page. Do not mix two pages in one commit. Do not add a co-author line.

**A page is done when:** it has one main button per section; no old colour classes from section 3; no implicit
state machine; all suites pass; you have looked at both screenshots; and a child could use it without
reading the paragraph.

## 13. When this file does not answer something

Choose the option with fewer things on the screen. If both have the same number, choose the one that is
kinder to a child who is tired. If that does not settle it, copy what the landing page does. Write your
choice in the commit message and carry on.
