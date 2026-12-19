import LessonPlayerPage from "../page";

import { SKILL_NODES } from "@/lib/levels";

export function generateStaticParams() {
  return SKILL_NODES.map(({ id }) => ({ id }));
}

export default function LessonByIdPage() {
  return <LessonPlayerPage />;
}
