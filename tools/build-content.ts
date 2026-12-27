/**
 * Regenerates lib/content.generated.ts from the JSON in content/.
 *
 *   pnpm content:build
 *
 * content/ is the source of truth that ships. This script validates every file against
 * the zod schemas in lib/content-schema.ts and writes the client safe module the app
 * imports. tests/content-data.test.mjs then proves the two never drift apart.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  CurriculumLensSchema,
  LocalePackSchema,
  ThemeWordBankSchema,
  QuestionSchema,
} from "../lib/content-schema.js";

const ROOT = process.cwd();
const TEMPLATE = join(ROOT, "lib/content.generated.ts");

function readJson(relative: string): Record<string, unknown> {
  return JSON.parse(readFileSync(join(ROOT, "content", relative), "utf8"));
}

const lenses = CurriculumLensSchema.array().parse(
  readJson("lenses/lenses.json").lenses ?? [],
);
const locales = LocalePackSchema.array().parse(
  readJson("locales/locales.json").locales ?? [],
);
const themes = ThemeWordBankSchema.array().parse(
  readJson("skills/themes.json").themes ?? [],
);

const rawLevels = (readJson("skills/levels.json").levels ?? {}) as Record<string, Record<string, unknown>>;
const levels: Record<string, unknown> = {};
for (const [id, value] of Object.entries(rawLevels)) {
  levels[id] = {
    id,
    title: value.title ?? id,
    subject: value.subject === "reading" ? "reading" : "maths",
    skillId: value.skillId ?? "",
    skillTitle: value.skillTitle ?? "",
    questions: QuestionSchema.array().parse(value.questions ?? []),
  };
}

/** Courses with their own list. Every id must be a question that exists, or the build stops here. */
const rawCourses = (readJson("skills/courses.json").courses ?? {}) as Record<string, { levels: Record<string, string[]>; added: unknown[] }>;
const known = new Set(Object.values(rawLevels).flatMap((l) => (l.questions as { id: string }[]).map((q) => q.id)));
const courses = Object.fromEntries(
  Object.entries(rawCourses).map(([id, course]) => {
    const added = QuestionSchema.array().parse(course.added);
    const here = new Set([...known, ...added.map((q) => q.id)]);
    const lost = Object.values(course.levels).flat().filter((q) => !here.has(q));
    if (lost.length) throw new Error(`${id} names questions that do not exist: ${lost.join(", ")}`);
    return [id, { levels: course.levels, added }];
  }),
);

/**
 * The output is built from fixed text, never from the previous output, so running this
 * twice gives the same file and a stale generated file can never be mistaken for fresh.
 * Fixed parts live in tools/content-parts/.
 */
function part(name: string): string {
  return readFileSync(join(ROOT, "tools/content-parts", name), "utf8");
}

function emit(): string {
  return [
    part("prologue.txt"),
    `export const CONTENT_LENSES: CurriculumLens[] = ${JSON.stringify(lenses, null, 2)};\n\n`,
    `export const CONTENT_LOCALES: LocalePack[] = ${JSON.stringify(locales, null, 2)};\n\n`,
    `export const CONTENT_THEMES: ThemeWordBank[] = ${JSON.stringify(themes, null, 2)};\n\n`,
    `export const CONTENT_LEVELS: Record<string, LevelContent> = ${JSON.stringify(levels, null, 2)};\n\n`,
    `export const CONTENT_COURSES: Record<string, CourseContent> = ${JSON.stringify(courses, null, 2)};\n\n`,
    part("epilogue.txt"),
  ].join("");
}

const first = emit();
if (first !== emit()) {
  console.error("Two consecutive generations differ. The output is not deterministic.");
  process.exit(1);
}
if (first.includes("__CONTENT_")) {
  console.error("A placeholder was left in the generated file.");
  process.exit(1);
}
if (process.argv.includes("--check")) {
  const current = readFileSync(TEMPLATE, "utf8");
  if (current !== first) {
    console.error("lib/content.generated.ts is stale. Run pnpm content:build.");
    process.exit(1);
  }
  console.log("content:build --check passed: the generated file matches content/.");
  process.exit(0);
}
writeFileSync(TEMPLATE, first);
console.log(
  `content:build wrote ${lenses.length} lenses, ${locales.length} locales, ${themes.length} themes, ` +
    `${Object.keys(levels).length} levels`,
);
