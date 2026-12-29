// Records every English line Moye can speak into public/voice.
//
//   node --import tsx scripts/record-voice.mjs            record what is missing
//   node --import tsx scripts/record-voice.mjs --samples  three voices reading one sentence
//
// Needs a Mac with Apple silicon, ffmpeg and a Python with mlx-audio and mlx-whisper:
//   uv venv -p 3.12 ~/.cache/moye-voice/venv
//   uv pip install -p ~/.cache/moye-voice/venv mlx-audio==0.6.12 mlx-whisper soundfile
// The voice is the VOICE constant in scripts/record_voice.py.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { LEVEL_BANKS } from "../lib/lesson-bank.ts";
import { NIGERIA_ADDED } from "../lib/nigeria-bank.ts";
import { firstStepsLines } from "../lib/first-pack.ts";
import { landingLines } from "../lib/moyo-lines.ts";
import { SUPPORTED_VOICE_LANGUAGES } from "../lib/multilingual-voice.ts";
import { READING_BANKS } from "../lib/reading-bank.ts";
import { buildSteps, exampleLines, SUPPORTED_TIERS } from "../lib/scaffolding.ts";
import { LOCALES, renderQuestion, THEMES } from "../lib/theme-resolver.ts";
import { voiceKey } from "../lib/voice-key.ts";

const lines = new Set([...landingLines(), ...firstStepsLines(), SUPPORTED_VOICE_LANGUAGES[0].sampleGreeting]);
const only = (q) => (NIGERIA_ADDED.includes(q) ? ["en-NG"] : Object.keys(LOCALES));
for (const q of [...Object.values({ ...LEVEL_BANKS, ...READING_BANKS }).flat(), ...NIGERIA_ADDED])
  for (const theme of Object.keys(THEMES))
    for (const locale of only(q)) {
      const r = renderQuestion(q, theme, locale);
      lines.add(r.prompt);
      // Said as the child picks it.
      for (const o of r.options) lines.add(o.text);
      // Only an easy question is ever worked through as an example.
      if (!SUPPORTED_TIERS.includes(q.tier)) continue;
      const answer = r.options.find((o) => o.isCorrect).text;
      for (const line of exampleLines(r.prompt, buildSteps(r.hint), answer)) lines.add(line);
    }

/** How a word on screen is said. */
const COUNT = { 2: "two", 3: "three", 4: "four" };
const spoken = (word, next) =>
  // "2 tens" came out as "tons": said as words it is heard right.
  next === "tens" && COUNT[word]
    ? COUNT[word]
    : word
        .replace(/₦(\d+)/g, "$1 naira")
        .replace(/£(\d+)/g, "$1 pounds")
        .replace(/\$(\d+)/g, "$1 dollars");

const jobs = [...lines].map((line) => ({
  key: voiceKey(line),
  // Each word with where it starts, so the app can light it up as it is said.
  words: [...line.matchAll(/\S+/g)].map((m, i, all) => [m.index, spoken(m[0], all[i + 1]?.[0])]),
}));
if (new Set(jobs.map((j) => j.key)).size !== jobs.length) throw new Error("two lines share a key");

const file = join(tmpdir(), "moye-voice-lines.json");
writeFileSync(file, JSON.stringify(jobs));
mkdirSync("public/voice", { recursive: true });
console.log(`${jobs.length} lines`);
const python = join(homedir(), ".cache/moye-voice/venv/bin/python");
const run = spawnSync(python, ["scripts/record_voice.py", file, ...process.argv.slice(2)], { stdio: "inherit" });
process.exit(run.status ?? 1);
