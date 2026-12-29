# WHAT_IS_REAL.md: Production Maturity & Boundaries

## Built and Verified

| Component | Status | Verification Level | Evidence and Implementation |
|---|---|---|---|
| **Focus Mode and Lesson Player** | Built | **LIVE_IN_BROWSER** | One question at a time, visual progress bar with no timers, read aloud from a recording with the device voice as the fallback, pause state. Lives in `app/lesson/page.tsx` and `lib/lesson-bank.ts`. |
| **First Steps** | Built | **PROVEN_LOCAL_EXECUTION** | For a child who cannot read yet. The question is spoken as soon as a picture is picked. Two paths take turns: counting, adding and taking away up to 10, then finding a picture, first letters, making words and reading words from a, m, s and t. A skill opens after four solved alone in the one before. A miss keeps the same question and lights the answer. Lives in `lib/first-pack.ts` and `app/first-steps/page.tsx`, checked by [its tests](tests/first-pack.test.mjs). No child has tried it and no teacher has checked it. |
| **Letter sounds in First Steps** | Partial | **NOT_WIRED** | The activity is written but stays off. It waits for a person to record four sounds, as [this note](docs/LETTER_SOUNDS.md) explains, because a computer voice gets single sounds wrong. |
| **Moyo** | Built | **PROVEN_LOCAL_EXECUTION** | One 3D model. On the landing page and in the Hive it runs live where the device can. Everywhere else it is photographs of that model, with a different pose on each page, and the child's own outfit laid over it through examples, questions, hints, cheers and pauses. See the [pose sheet](evidence/moyo-poses.png) and [component and movement tests](tests/moyo.test.mjs). |
| **Landing Page Island** | Built | **LIVE_IN_BROWSER** | Each of the four toys a visitor finishes adds something to an island below them, and night falls on it when all four are there. It is worked out from taps on this page only and is forgotten on reload. The app itself has no island. Lives in `lib/landing-day.ts` and `components/landing/island.tsx`, tested in `tests/landing-day.test.mjs`. |
| **Counting Pictures** | Built | **PROVEN_LOCAL_EXECUTION** | Number questions show coins, acorns, fossil stones, stars, blocks or shapes to tap and count. `tests/counters.test.mjs` checks every picture against the right answer in every course and story. Using the picture does not mark an answer as helped. |
| **Landing Page Day** | Built | **LIVE_IN_BROWSER** | Five scenes from morning to twilight run between the hero and the night footer. The Meadow, Dinosaurs and Space switch in the hero changes all five and the footer. They are 3D models drawn ahead of time into pictures by `scripts/land-stills.mjs`, not live 3D. Lives in `components/landing/lands.tsx` and `scripts/land-scenes.ts`. |
| **Offline readiness** | Built | **PROVEN_LOCAL_EXECUTION** | The static worker saves the app and lessons as a core pack (about 6.2 MB) and recordings as an optional voice pack (about 5.2 MB). The landing page's dinosaur and space pictures (about 2.6 MB) are a third, optional pack that saves as they are seen. Until then the meadow pictures stand in offline. `/offline` counts what is really saved, repairs missing files and saves the voices. A failed install keeps the running release, and the previous release stays for open tabs. Checked in Chrome on a desktop Mac with a simulated disconnect and a deleted cache entry, and by [worker tests](tests/offline-worker.test.mjs). Not tried on a real phone, iOS, or a slow connection. |
| **Local Profiles and Adult Sign In Preview** | Built | **LIVE_IN_BROWSER** | Children use local profiles with an optional nickname. No account, email or password is needed. Learners with the same name are told apart by number. A grown up can save a copy of one learner, restore one from a saved copy (strict check, then choose keep both or replace), or remove one. Google sign in for grown ups is written (`lib/adult-google.ts`) and off: with no keys set the buttons are disabled and send nothing. It has never been run against Google. Lives in `components/profile-entry.tsx`, `lib/moye-store.ts` and `components/adult-access.tsx`. |
| **Adaptive Difficulty and BKT Engine** | Built | **PROVEN_LOCAL_EXECUTION** | Bayesian Knowledge Tracing updates $p_{known}$ per attempt, moving struggling learners to tier 1 and strong learners to tier 3. Verified by unit tests in `lib/mastery.ts`. |
| **Honey Economy, Shop, and Daily Cap** | Built | **PROVEN_LOCAL_EXECUTION** | One Hive page: a tap previews, a confirm spends. Seeded deterministic drop rewards, cosmetic item unlocks, 50 drop daily limit with Done for Today screen. Lives in `lib/honey.ts`, `app/hive/page.tsx`, and `app/done/page.tsx`. |
| **Days of Practice** | Built | **PROVEN_LOCAL_EXECUTION** | Each new day of practice adds one, in the child's own time zone. A missed day changes nothing and the count never resets. The done page shows this week's days and new skills. No leaderboard. Lives in `lib/streak.ts` and `lib/practice.ts`. |
| **Curriculum Lenses and Theme Resolver** | Built | **LIVE_IN_BROWSER** | Dynamic question templating adapting to regional curricula (`ng-ube`, `common-core`, `england-nc`) and story themes (`dinosaurs`, `meadow`, `space`). Lives in `lib/theme-resolver.ts`. England and the US share the same 90 questions in the same order, with their own currency and wording, and have not been matched to a curriculum document. |
| **Nigeria Course** | Built | **PROVEN_LOCAL_EXECUTION** | 99 questions, 43 of them written for it, each matched to a topic and page of the NERDC curriculum for Primary 1 and 2 (September 2025). It is not full coverage: `docs/CURRICULUM_MAP.md` lists the topics with no question yet, among them length, time, weight and multiplication. We made the matches; no teacher has checked them, and it is not an official NERDC course. Lives in `lib/nigeria-bank.ts` and `content/curricula/ng-ube.json`, tested by `tests/nigeria-course.test.mjs`. |
| **Grown Ups Report** | Built | **LIVE_IN_BROWSER** | Reads this device's saved answers from the last 7 days per learner and groups them by skill: asked, on their own, with help, come back to. A percentage shows only with 5 or more first answers. Each skill gets a plain next step. The class list and the example children are a separate, labelled example view. Focus minutes are not measured, so the copied summary leaves them out. Lives in `app/grownups/page.tsx` and `lib/grownups-report.ts`. |
| **Accessibility and Dyslexia Panel** | Built | **LIVE_IN_BROWSER** | OpenDyslexic font toggle, letter spacing options, high contrast palette, calm motion toggle, voice speed controls. Lives in `components/accessibility-sheet.tsx`. Saved settings are applied right after the page mounts (`lib/accessibility-context.tsx`), so the server render and the first browser render match and a returning visitor sees no hydration error. |
| **Onboarding Placement Check** | Built | **PROVEN_LOCAL_EXECUTION** | Six skippable questions score a starting level with the same BKT estimator the lessons use, and seed `skill_mastery`. Lives in `lib/placement.ts`, `components/placement-quiz.tsx`, verified by 12 tests. |
| **Reading and Phonics Subject** | Built | **PROVEN_LOCAL_EXECUTION** | 10 skills and 30 questions across 4 reading levels: letter sounds, blending, segmenting, sight words, rhyme, syllables, vocabulary, sentence reading, alphabet order and fluency. Every question has read aloud text and a hint. Lives in `lib/reading-bank.ts`. |
| **Worked Example Then Fade** | Built | **PROVEN_LOCAL_EXECUTION** | One solved example of the same kind as the question, read aloud. Some examples are our own drafts and no teacher has reviewed them (`lib/worked-examples.ts`). It comes with the steps listed, then the steps are withdrawn. Lives in `lib/scaffolding.ts` and `components/worked-example.tsx`. |
| **Spaced Review of Weak Skills** | Built | **PROVEN_LOCAL_EXECUTION** | Skills that slipped below 0.5 or have been quiet for 7 days are offered once more, capped so one hard skill cannot fill a session. No streak pressure. Lives in `lib/review.ts`. |
| **Focus and Feelings** | Built | **PROVEN_LOCAL_EXECUTION** | Guided breathing with a long exhale, a feelings picker and a break planner. Ungraded, no score, no timer. Lives in `lib/focus-feelings.ts`. |
| **Energy Check In** | Built | **PROVEN_LOCAL_EXECUTION** | Three plain choices at the start of a session. Today's answer sets the lesson length: Tired asks 3 questions and does not mark the level finished, Okay asks up to 8, and Full of energy asks up to 12, starting past the gentlest ones. Lives in `lib/energy.ts`. |
| **Teacher Classroom Mode** | Built | **LIVE_IN_BROWSER** | Class list, a who needs help today list, one click to a child report, and a printable plain text summary. Local only, no server. Lives in `lib/classroom.ts`. |
| **Copyable Weekly Summary** | Built | **LIVE_IN_BROWSER** | Copies plain language text a grown up can send on. Copy only, nothing is sent. Lives in `lib/parent-summary.ts`. |
| **Hive Share Image** | Built | **LIVE_IN_BROWSER** | Draws the hive as the page shows it, in 3D where the device allows, to a PNG. Phones open their own share sheet, computers download it. The phone share sheet has not been tried on a real phone. Nothing uploaded. Lives in `components/hive-share-image.tsx`. |
| **Content as Validated Data** | Built | **PROVEN_LOCAL_EXECUTION** | Lenses, locales, themes and all 133 questions live in `content/` as JSON validated by zod. A combinatorial test renders every question in every theme and locale. `pnpm content:build` generates the client module. |
| **Installable App and Offline Cache** | Built | **LIVE_IN_BROWSER** | Web app manifest with 192, 512 and maskable icons. On the Vercel site a cache first worker at `public/sw.js` precaches the main screens. The static export (`tools/build-pages.mjs`) uses the pack based worker in `tools/pages-cache.js` described under Offline readiness. |
| **Self Hosted Fonts** | Built | **LIVE_IN_BROWSER** | Lexend and OpenDyslexic are served from this app, so there are zero requests to any third party and dyslexia spacing works offline. The OpenDyslexic files live in `public/fonts/`. |
| **Offline DEMO_MODE and Local Fixtures** | Built | **LIVE_FALLBACK** | Operates with Wi Fi disconnected using local in memory fixtures and deterministic logic. Verified by `DEMO_MODE=1` health tests. |
| **How Moye Decides Page** | Built | **PROVEN_LOCAL_EXECUTION** | `/proof` runs the same `lib/mastery.ts`, `lib/honey.ts` and `lib/streak.ts` functions the app uses, on cases built into the page, and shows the input, the working and the result in plain language. |
| **Multilingual Voice Audio** | Built | **LIVE_IN_BROWSER** | English is played from recordings in `public/voice`: 674 of 679 lines, 8.3 MB. The device voice reads the other 5, where every take was misheard. They were made ahead of time on a Mac with Ming 3.0 TTS 0.5B (inclusionAI, MIT licence) from a written description of a voice, so no real person is cloned; `scripts/record-voice.mjs` makes them again. Each was checked by transcribing it (Whisper small); no person has listened to all of them. A level's recordings are saved when it opens. A line with no recording, and Nigerian Pidgin, Yoruba, Hausa and Igbo, use the voices this device already has. Lives in `lib/speak.ts` and `lib/multilingual-voice.ts`. |

## Partial or Roadmap Features

| Feature | Current State | Production Plan |
|---|---|---|
| **Optional Postgres Sync** | **PARTIAL** | The app runs entirely on local storage and never needs a database. A Postgres database through Drizzle is wired in `db/` and is used when `DATABASE_URL` is set. There is no cloud account, no hosted sync, and no auth provider. |

## Not Part of Moye

`lib/kernel.ts`, `evidence/campaign-report.json` and `pnpm claim:verify` come from the shared
project scaffold. They implement a reconciliation kernel for a different domain (integer cent
arithmetic, evidence excerpt binding, drift detection). They are not Moye's decision logic, and no
Moye number or claim comes from them. Moye's rules are `lib/mastery.ts`, `lib/honey.ts` and
`lib/streak.ts`, verified by `pnpm test` and shown on `/proof`.

## Not Yet Measured

- **No efficacy claim.** We have no study, no control group and no learning outcome data. Nothing
  in this repository shows an effect on attainment, focus or confidence.
- **Classroom mode is local only.** There is no server, so a teacher's class cannot be shared between
  devices, and a join code labels a classroom rather than opening one.
- **Reading and phonics is a first pass.** 10 skills and 30 questions, not a full curriculum, and it is
  in English only.

## What The App Does Not Do (Boundaries)

- **No Timers or Countdown Clocks:** Learning is unhurried. There are no per question timers, countdown buzzers, or stress signals.
- **No Runtime LLM Dependency:** Core lessons run from deterministic, pre verified lesson banks without needing live external API keys.
- **No Monetization or Paid Upgrades:** Honey drops are earned purely through practice; zero microtransactions, subscriptions, or paywalls exist.
- **No Shame or Guilt Framing:** Incorrect answers offer hints, and a missed day never lowers the count of days practised.

## Stopping a lesson

Built. A "Stop for now" control sits beside Pause on every question and on the paused
screen, and `Escape` leaves the lesson. Every answer is written to the store as it is
given, so leaving keeps the honey and the mastery already earned. It lands on the path
map. There is no quit confirmation, no "are you sure" gate and no lost-streak warning,
because a child who cannot walk away from a lesson is being held, and that would
contradict the no time pressure rule in SPEC.md section 2.

## Next product cycle (on main since 20 December 2026)

Built and checked on a desktop Mac: the local learning code from `MOYE.patch`, the lesson controller and idempotent answer commit, storage failure handling (M02), the grown ups report from real answers (M06), the pack based offline worker with a readiness page (M07), a layout and axe sweep (M05), and the content generator fix (M01).
Evidence: `evidence/CLAIM_MAP.md`, `evidence/DEMO_RUNS.md`, `tests/` (325 non database tests), and `docs/plans/moye/IMPLEMENTATION_STATUS.md` (local only).

Not built, or built but not verified:
- Any real device: no phone, no iOS, no slow network, no screen reader, no 400 percent zoom.
- The importer for old (version 1) saved data, and restore tested with two tabs open.
- Teacher reviewed lessons, real recordings from a consenting speaker, and any educator or safeguarding review (M04).
- Google sign in, school accounts and cloud sync (M09). The sign in code exists and is tested only against a stand in. It is off, and linking a child to an adult is not built.
- Content beyond the first maths and reading levels (M10).
- The 2 minute demonstration in PRODUCT.md. The shorter path in `docs/demo-path.json` was run twice, see `evidence/DEMO_RUNS.md`.
- The competition video no longer matches the demo path: steps 20 and 21 now show a hat preview, not a purchase.
