/** Writes docs/CURRICULUM_MAP.md: every question in the Nigeria course beside the topic and page it was matched to. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COURSE_BANKS, LEVEL_TITLES } from "../lib/lesson-bank.js";
import { renderQuestion } from "../lib/theme-resolver.js";

interface Curriculum {
  framework: string;
  read: string;
  review: string;
  documents: Record<string, { subject: string; class: string; url: string; topics: string[] }>;
  /** Question id to "document-page". Topics are listed in page order, one topic to a page. */
  questions: Record<string, string>;
}

export const readCurriculum = (): Curriculum =>
  JSON.parse(readFileSync(join(process.cwd(), "content/curricula/ng-ube.json"), "utf8"));

export function topicOf(c: Curriculum, questionId: string) {
  const [doc, page] = (c.questions[questionId] ?? "").split("-");
  const document = c.documents[doc];
  const topic = document?.topics[Number(page) - 1];
  return topic ? { ...document, topic, page: Number(page) } : null;
}

export function curriculumMap(): string {
  const c = readCurriculum();
  const levels = COURSE_BANKS["ng-ube"];
  const count = Object.values(levels).flat().length;
  const used = new Set(Object.values(c.questions));
  const out = [
    "# Curriculum map: Nigeria",
    "",
    "Written by `pnpm content:sync`. Do not edit by hand.",
    "",
    `The ${count} questions in the Nigeria course, each beside the topic it was matched to in the ${c.framework}.`,
    `${c.review} Primary 3 was not published in this form when the documents were read on ${c.read}, so nothing here is matched to it.`,
    "",
    "| Document | Link |",
    "|---|---|",
    ...Object.values(c.documents).map((d) => `| ${d.subject}, ${d.class} | ${d.url} |`),
    "",
  ];
  for (const [level, questions] of Object.entries(levels)) {
    out.push(`## ${LEVEL_TITLES[level]}`, "", "| Question | Answer | Class | Topic | Page |", "|---|---|---|---|---|");
    for (const q of questions) {
      const r = renderQuestion(q, "meadow", "en-NG");
      const t = topicOf(c, q.id);
      if (!t) throw new Error(`${q.id} has no topic in content/curricula/ng-ube.json`);
      out.push(`| ${r.prompt} | ${r.options.find((o) => o.isCorrect)?.text} | ${t.class} | ${t.topic} | ${t.page} |`);
    }
    out.push("");
  }
  out.push("## Topics with no question yet", "");
  for (const [key, d] of Object.entries(c.documents)) {
    const gaps = d.topics.filter((_, i) => !used.has(`${key}-${i + 1}`));
    out.push(`- **${d.subject}, ${d.class}:** ${gaps.join("; ")}.`);
  }
  return `${out.join("\n")}\n`;
}
