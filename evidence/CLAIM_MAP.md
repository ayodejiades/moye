# Claim map

Every claim the product shows on screen or makes in its docs, with the code that decides it, the check that covers it,
the route where you can see it, and the step in `docs/demo-path.json`. Times are the start of each step, added up from
the narration pauses in that file. They are not read from a rendered video.

Status words: **checked** means a test or script in this repo exercises it and passed on the date in `IMPLEMENTATION_STATUS`.
**shown** means it is visible in the app but only observed by hand. Nothing here is a learning outcome.

| Claim | Route | Decided by | Checked by | Demo step and time |
|---|---|---|---|---|
| A wrong answer gives a hint and loses nothing | `/lesson/s1` | `lib/lesson-commit.ts`, `lib/lesson-turn.ts` | `tests/lesson-commit.test.mjs`, `tests/lesson-controller.test.mjs` | 15, 0:42 |
| One answer pays honey once, even if tapped many times | `/lesson/s1` | idempotency keys in `lib/lesson-commit.ts` (`answerKeys`, `lessonLedger`) | `tests/lesson-commit.test.mjs`; by hand: three clicks in one tick logged one attempt | 16, 0:45 |
| Difficulty follows an estimate per skill | `/lesson/s1`, `/proof` | `lib/mastery.ts`, `lib/next-item.ts` | `tests/next-item.test.mjs`, `tests/next-item-ties.test.mjs`, `tests/proof-checks.test.mjs` | 17, 0:48; 24, 1:16 |
| Six placement questions find a starting level, and can be skipped | `/start` | `lib/placement.ts`, `lib/start-flow.ts` | `tests/placement.test.mjs`, `tests/start-flow.test.mjs` | 4 to 11, 0:09 to 0:30 |
| A worked example comes first, then fades | `/lesson/s1` | `lib/scaffolding.ts` | `tests/scaffolding.test.mjs` | 13, 0:36 |
| Skills that slipped come back for review, capped | `/lesson/s1` | `lib/review.ts`, `lib/next-item.ts` | `tests/review.test.mjs`, `tests/due-review.test.mjs` | not in the demo |
| Honey drops are capped at 50 a day | `/done`, `/proof` | `lib/honey.ts` | `tests/moye-features.test.mjs` | 25 and 26, 1:21 to 1:24 |
| Previewing an outfit never spends honey; buying needs a confirm | `/hive` | `lib/wardrobe.ts`, `lib/honey.ts` | `tests/wardrobe.test.mjs`, `tests/places.test.mjs` | 20 and 21, 0:57 to 1:00 |
| No timer on the lesson path | every lesson route | there is no timing code there | `tests/no-timers.test.mjs` reads the lesson files for `setInterval`, `setTimeout` and countdown words. It covers the lesson path only, not the landing toys | 4, 0:09 |
| Progress stays on this device and nothing is sent | all | `lib/moye-store.ts` | `tests/privacy.test.mjs` | not in the demo |
| A full or blocked disk is reported and never overwrites unreadable saved data | `/lesson/*`, `/start` | `lib/moye-store.ts` (`persistMoyeState`, `setAsideDamagedState`) | `tests/storage-status.test.mjs` | not in the demo |
| Removing a learner leaves other learners untouched | `/signin` | `lib/moye-store.ts` (`removeProfilePatch`) | `tests/storage-safety.test.mjs`; browser check on two learners with the same name | not in the demo |
| A saved learner copy restores only if every field and id is known, never overwrites without a choice, and touches no other learner | `/signin` | `lib/learner-restore.ts` | `tests/learner-restore.test.mjs` (10 tests); browser run: bad file, unknown course, cancel, add, keep both, replace | not in the demo |
| The grown ups report counts only this device's saved answers from the last 7 days | `/grownups` | `lib/grownups-report.ts` | `tests/grownups-report.test.mjs`; browser check with seeded answers | 22, 1:04 |
| The report shows no percentage with fewer than 5 first answers, and no ranking | `/grownups` | `lib/grownups-report.ts` (`MIN_FOR_PERCENT`) | `tests/grownups-report.test.mjs` | 22, 1:04 |
| The example report is separate and labelled | `/grownups` | `app/grownups/page.tsx` | by hand | not in the demo |
| Lessons open with no connection after install | all lesson routes | `tools/pages-cache.js` | `tests/offline-worker.test.mjs`; `tools/verify-cache.mjs`; the demo run in `DEMO_RUNS.md` | whole demo, run offline |
| A failed update keeps the running release; open tabs keep their files | none | `tools/pages-cache.js` | `tests/offline-worker.test.mjs` | not in the demo |
| The device can say what is really saved, and repair it | `/offline` | `tools/pages-cache.js`, `lib/offline-status.ts` | `tests/offline-worker.test.mjs`; browser run: delete two cached files, repair, save voices, go offline | not in the demo |
| Dyslexia font, spacing, contrast and motion options | any lesson, Comfort button | `lib/accessibility-context.tsx` | `tests/a11y.e2e.mjs` (needs a running server); axe sweep with 0 violations at 360 and 1280 px | 18, 0:51 |
| The 3D scenes and fitting room never block learning, and idle draws are zero | `/hive` | `lib/scene-budget.ts`, `components/hive/fitting-stage.ts` | `tests/places.test.mjs`; `tools/smoke.mjs --performance`: 0 idle draws, p95 about 34 ms on a desktop Mac | 20, 0:57 |
| Every counting picture matches the right answer | `/lesson?level=s2` | `lib/counters.ts` | `tests/counters.test.mjs`: every number question in every course and story | |
| Every hive item can be seen on Moyo in every pose | `/hive`, `/lesson` | `components/dressed-moyo.tsx` | `tests/moyo.test.mjs` checks a picture exists for each item and pose | |
| The right answer is not always in the same place | `/lesson/s1` | `lib/option-order.ts` | `tests/answer-order.test.mjs` | not in the demo |

## Not claimed

- No claim that children learn faster or better. There is no study and no outcome data.
- No claim about low end phones. Every timing was measured on a desktop Mac.
- No claim that any report number comes from a real child. Real data exists only if a child used this device.
- `lib/kernel.ts` and `pnpm claim:verify` come from the project scaffold and are not Moye's decision logic.
