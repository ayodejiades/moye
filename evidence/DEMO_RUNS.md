# Demo path runs

Date: 20 December 2026. Script: `docs/demo-path.json` (26 steps, 89.5 seconds of narration pauses in total).
Driver: Playwright with installed Chrome, desktop viewport 1280 by 800, against the static export served from this Mac
(`node tools/build-pages.mjs`, version `020b2485dd3ff306165a`, then rebuilt with later commits).
The narration pauses are not included in the work times below. They are what a recording adds.

| Run | How | Steps passed | Time doing the work | Browser errors |
|---|---|---|---|---|
| 1, online | fresh browser, network on | 25 of 26 first time, 26 of 26 after the fix below | 17.5 s with the failing step, 9.5 s after | none |
| 2, offline | fresh browser, opened `/offline`, waited for "Ready", then switched the network off | 25 of 26 first time, 26 of 26 after the fix | 17.1 s with the failing step, 9.7 s after | 2 failed background page prefetches, not visible to the learner |

Slowest steps after the fix: step 11 (the placement result, about 1.3 s), then steps 5 to 9 (about 1.1 s each).

## What broke, and what I changed

1. **Steps 20 and 21 could not pass.** The path buys a 15 honey hat after one lesson. A new learner now starts with 0 honey
   and the demo earns about 3, so the hat was never affordable. The earlier version of the path only worked because it used a
   sample profile that already had honey. I did not seed honey to make it pass. I changed the two steps to show the cost
   ("N more honey") and that a tap only previews. The original is kept in `docs/demo-path.before-m08.json`.
   Consequence: the recorded video from the competition shows a purchase this path no longer makes.
2. **Offline, background prefetches fail.** Next prefetches pages that links point to. Offline the worker leaves those
   requests alone and they fail, which logs two console errors. Nothing on screen changes. They would show in developer tools.

## Run again on 21 December 2026

After the landing page, Hive, lesson and answer order changes, all 26 steps passed online and with the network off, on the
same Mac and browser. Step 1 now opens `/?fixture=1`, because a normal visit no longer starts with a sample learner.
The background prefetch errors above are fixed: the worker now answers those requests from its saved files.

## What this does not show

- Not a phone. Not a slow network. Not iOS. One browser, one machine, loopback, and a simulated disconnect.
- Voices were not saved in run 2 beyond what the lesson fetched online first, so offline lines may be read by the device voice.
- Timings here are the time the app took to respond to each scripted action, not the time a child takes.
- The two minute demonstration in `docs/plans/moye/PRODUCT.md` was not run. This is the shorter existing path.
