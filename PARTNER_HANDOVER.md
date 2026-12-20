# Moye partner handover

For a school, NGO or local government partner who would run Moye on shared devices. It lists what the partner must provide
and what Moye can and cannot do today. It contains no price, because none has been quoted. The founder does not buy devices
or domains. Anything below marked **needs partner** is a dependency, not something Moye covers.

## What exists now
- A learning app that runs in a browser, stores progress on the device, and works offline after one online visit.
- Local profiles for several children on one device. No account, email or password for a child.
- A page showing what is saved for offline use, with repair (`/offline`).
- A grown ups report built from each child's saved answers.
- Steps for the person looking after the device: `OPERATOR_CARD.md`.

## What does not exist yet
Teacher reviewed lessons beyond a first set, real recorded voices from a consenting speaker, cloud sync, school accounts,
Google sign in, and any test with real children or real phones. No learning outcome has been measured.

## Decisions the partner owns

| Topic | What Moye does today | What the partner must provide |
|---|---|---|
| **Devices and rotation** | Works in a current Chrome or Safari. Not tested on a phone yet | **Needs partner:** the devices, a named person who hands them out, a timetable so each child has a turn. Test one borrowed phone first |
| **Power and loss** | Saves after every answer, so a flat battery loses at most one answer. No online copy | **Needs partner:** charging routine and storage. A lost device loses its children's progress unless a copy was saved |
| **Alternate physical activity** | The report gives each skill a short next step written for a grown up, some of them away from the screen | **Needs partner:** printed or spoken activities that do not need a screen, reviewed by a teacher, for days with no device |
| **Backups and removal** | An adult can save a copy of one child and remove one child. Restore from a saved copy is on the profile screen; it checks the file strictly and refuses anything it does not recognise | **Needs partner:** a rule for who keeps saved copies, where, and for how long. Parental consent for keeping or deleting a child's record |
| **Safeguarding** | Collects no name beyond an optional nickname, no photo, no location. Nothing is sent from the device | **Needs partner:** a named safeguarding lead, an escalation route for a child who seems distressed or at risk, and review before any real child data is collected |
| **Language and accessibility review** | English only, with a device voice fallback. Accessibility checked by automated tools and by hand on a laptop | **Needs partner:** local language review, a review by educators who work with dyslexia and ADHD, and a screen reader check on the real devices |
| **Staffing** | None | **Needs partner:** a facilitator per group, someone who can follow the operator card, and a person to report problems to |
| **Replacement and running cost** | Hosting can be static files on a free tier. No other recurring cost is known | **Needs partner:** a quote for devices, replacement, charging and staff time. Do not use any figure from this repository |

## Before any real child uses it
1. A partner approves the lessons, and a teacher reviews every question and recording.
2. A safeguarding lead and the partner agree consent and data rules in writing.
3. The operator card is run once on a real device, offline, by someone who did not build the app.
4. A person who is not the developer runs the demo path and the report on that device.
5. Decide what you will measure, and who evaluates it independently. Do not claim an outcome before then.

## Simulated and unverified
Everything in this repository was run on one desktop Mac with a simulated network. Treat device behaviour, speed on low end
phones, battery use and offline behaviour on iOS as unknown until tested.
