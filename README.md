# Moye | Product plan and engineering handoff

**19 December 2026 · Lagos · Local proposal for the next product cycle**

Build a learning system for people of different ages, starting with one convincing experience for a beginning reader on a shared device. A learner picks a picture, hears a word, practises with objects, gets help without a timer and can stop. Another learner can use the same phone. When the first learner returns, the correct place and support history are still there. The teacher can see what to try away from the screen.

**Spend ₦0 of new founder money on development.** Use the computer, devices, open source components and internet already available. Make the learning path run in the browser. Use static Cloudflare Pages for distribution when approved. Moye must still work after installation if every optional cloud service is unavailable. Keep Google strictly optional for adults. A larger school deployment needs a costed operating partner.

**Revision 2 includes the full 3D scenery and phone performance changes.** Start with [SCENES.md](SCENES.md) for the patch selector. Each of the 16 environments has 3D geometry. A phone can show a small local render of that geometry without keeping a graphics engine active. Moyo is interactive in the wardrobe on capable devices. Never block learning, an outfit preview or a purchase on the renderer.

## What to open

| File | Purpose |
|---|---|
| [MOYE_DEMO.html](MOYE_DEMO.html) | Open in a normal browser. Choose a profile, see both Google previews, switch settings, try a lesson and rotate Moyo wearing a chosen item. The 3D view needs WebGL. Sample data lasts for this preview only. |
| [MOYO_GALLERY.png](MOYO_GALLERY.png) | A quick overview of the ten settings and six landing renders. No JavaScript needed. |
| [MOYO_SCENES.html](MOYO_SCENES.html) | Ten distinct Moyo settings and six additional landing page illustrations. Compare the models from three angles on supported hardware and review the quiet presentation. |
| [PRODUCT.md](PRODUCT.md) | Market and learner scope, learning model, XPRIZE strategy, proposed dates, a two minute demonstration, assumptions, measurement and full cost scenarios. |
| [UX.md](UX.md) | Current mobile and desktop observations, exact screen changes, accessibility, lesson design, dress up and placement of backdrops. |
| [STATES.md](STATES.md) | Behaviour of 32 subsystems, who owns each write, valid transitions, failure recovery and regression cases. |
| [SCALE.md](SCALE.md) | Hosting, real free limits, local architecture, scale estimates, optional cloud data, migration, operations and recovery. |
| [GOOGLE.md](GOOGLE.md) | Separate adult sign up and sign in implementation templates, approved branding, callbacks, configuration and failure tests. |
| [INVENTORY.md](INVENTORY.md) | All 235 tracked paths in the baseline and 51 local project files, with exclusions, source gaps and audit scope. |
| [BUILD.md](BUILD.md) | Exact implementation sequence, files, commands, fallback choices and ten follow up work packages. |
| [SCENES.md](SCENES.md) | Exact scene placements, rendering code, speed limits, phone checks and fallback rules. |
| [SCENES_UPGRADE.patch](SCENES_UPGRADE.patch) | Use only on the earlier handoff with v1 already applied. Never stack it on the new full patch. |
| [scene-check.mjs](scene-check.mjs) | Called by smoke.mjs with --performance. Checks idle drawing and times 36 preview changes and 36 practice answers per mode. |
| [MOYE.patch](MOYE.patch) | Complete revision 2 application patch for the Moye repository. Includes tests, local learning code, route updates, artwork and the 3D fitting room. Keep it separate until a new product cycle is authorised. |
| [capacity.mjs](capacity.mjs) | Change the fraction of linked learners and new installs. No external services. |
| [verify-cache.mjs](verify-cache.mjs) | Simulate a failed worker update, recovery and offline delivery against the local export. |
| [smoke.mjs](smoke.mjs) | Check static routes in memory, then run the browser flow where Playwright and local loopback are available. |

The transfer archive mirrors this directory under docs/plans/moye. Its reference folder holds copies of the original local specification, earlier XPRIZE notes, feature brief and four authoring inputs for reading in a new checkout. Keep them separate from current working files and reconcile only deliberately. The archive is a handoff for the existing Moye repository. It excludes environment files, credentials, dependency folders, user data and the rest of the repository.

## What to do first

1. **Protect learner identity.** Fix the previous profile placement write, legacy name migration, duplicate events and interrupted saves before introducing any real users. A shared phone makes these real product risks.
2. **Prove the teaching loop.** Show one reviewed sound or word, one number task, one supported retry, another unseen example, a real world transfer task and a truthful teacher summary. The picture demo is a starting point.
3. **Make it reliable offline.** Test cold installation, a new lesson with connectivity off, reload, app closure, profile switching and a failed update on a borrowed baseline phone. Do not promise a download size for a voice pack that does not exist yet.
4. **Prepare the first pitch.** My recommendation is to target [XPRIZE Accelerate Learning](https://www.xprize.org/competitions/accelerate-learning), Last Mile Moonshot, Sub-Saharan Africa. Verify the identity of the lead entry, any fee waiver, implementation partner, assigned site and full competency framework. The working deadline is 15 February 2027 at 8 pm Lagos time. Do not pay or submit automatically.
5. **Grow deliberately.** Reuse the same engine with age appropriate content and a plain visual mode. Start online services only for a demonstrated shared need and within protected limits.

## Copy this into the next coding model

```text
Work in the existing Moye repository. This is a separate future product
candidate. Preserve the original competition demo and any concurrent edits.
Read PROGRESS.md if present, docs/SPEC.md, AGENTS.md and then
docs/plans/moye/README.md, SCENES.md and BUILD.md. If a local spec is missing consult
the transfer archive's reference folder. Do not edit generated automation
state. Respect any active release freeze and use the isolated copy in
BUILD.md when the production tree cannot be changed.

Start at BUILD step 0. In the isolated copy run SCENES section 1.
Use MOYE.patch for fresh source or SCENES_UPGRADE.patch for v1.
Skip a matching revision. Never apply both. Do not replace existing
mascot changes. Run the gates and keep the exact log. Then implement M01
through M10 in order where dependencies exist. Read only the relevant
sections of PRODUCT, UX, STATES, SCALE and GOOGLE for each slice. Use
STATES IDs for tests. Keep a checklist of completed work, proof, failed
checks and outstanding items. Complete each open local task you can safely
perform before reporting a blocked external step.

Keep Moyo as the honey badger. Preserve the original landing hero, header
and footer. Use the 16 supplied 3D models, local WebP views for lessons
and landing sections, and the on demand 3D Hive. Follow SCENES sections
4 to 7. Keep the graphics off the lesson input path. Verify idle draw
counts and p95 interaction times. Mark device results pending until tested. Keep the sign in and sign up actions
for adults optional. Do not infer consent, role or identity from a profile.
Use a numbered local learner when a name is absent. Default to English
practice and a visible course choice. No claims of complete curriculum
coverage. Use synthetic records until review and permission exist.

Make routine decisions from the written defaults. Do not stop to ask for
styling, file, database or hosting preferences. Never spend money, accept
billing, add a card, register, publish, invite participants, contact schools,
start a real study or touch production records. Keep absent cloud services
off and exercise local fixtures instead. If credentials, consent, an
approved asset, real equipment or a partner are absent, record the specific
gap and continue independent work. Do not treat a simulation as production
evidence. Report changed files, tests, measured results, assumptions and
the next unverified case. Never commit someone else's edits.
```

## Verification record

| Check | Observed result and limits |
|---|---|
| Source | Baseline 55b08d7 plus the current mascot work copied into a disposable workspace. The patch passed git apply --check against the active source without modifying it. The source being edited concurrently can change after this snapshot. |
| Upgrade | Full patch and the earlier patch followed by its upgrade produced matching application, component, library, test, tooling and public asset directories on the clean baseline. The 21 new WebP views total 177,240 bytes. |
| Application checks | 204 non-database Node tests passed in isolation. TypeScript and ESLint passed with no warnings. The direct claim verifier passed 40 checks. Three.js tests covered geometry bounds for every catalogue ID, a combined look and price and ownership decisions. |
| Static candidate | Next production export completed using a local Latin Lexend file. The generated precache listed 221 paths totalling 4,670,928 bytes. Ten local route lookups and a cache installation and failure simulation passed. |
| Visual evidence | Reviewed the existing public site at mobile and desktop sizes. Inspected the new 3D renders on a contact sheet. The separate demo ran through 17 simulated actions in a mock DOM. The lesson timing script chose 36 correct answers against the real task functions with a simulated interface. Neither simulation measures browser performance. Browser rendering, real GPU fit, phone latency, idle drawing in a live browser, offline restarts and accessibility of the new candidate still require device checks. |
| Not performed | Production edits, deployment, live Google OAuth, provider account changes, data migration, real database integration, external load tests, school trials, clinical or educational outcome testing, application or payment. The current machine blocked loopback and browser startup. Package manager registry verification and remote font access were unavailable, so the checks used installed packages, Node 22 and the cached font. |

**Honest boundary.** The picture trial and regular app still use separate stores. The new session controller has tests and still needs integration. The standard grown ups report is an example. The optional account variant is supplied as code and instructions. The future teaching sequence, reviewed recordings and school rollout are work to do. No pricing estimate or scale scenario is evidence of achieved reach.
