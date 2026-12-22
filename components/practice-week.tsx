"use client";

import { useState } from "react";
import { CheckIcon } from "@/components/ui/svg-icons";
import { useMoyeStore } from "@/lib/moye-store";
import { newSkillsThisWeek, practiceWeek } from "@/lib/practice";
import { sparkLabel } from "@/lib/streak";

/** This week at a glance, on the night page. A day off looks the same as a day still to come. */
export function PracticeWeek() {
  const { state } = useMoyeStore();
  const [now] = useState(() => new Date());
  if (state.streakDays === 0) return null;
  const skills = newSkillsThisWeek(state.attemptLogs, now);
  return (
    <section aria-label="Your practice" className="flex w-full max-w-sm flex-col gap-3 rounded-3xl bg-[#2E2159] p-4">
      <p data-demo="spark-count" className="text-xl font-bold">{sparkLabel(state.streakDays)}</p>
      <ul className="grid grid-cols-7 gap-1">
        {practiceWeek(state.attemptLogs, now).map((day) => (
          <li key={day.name} className="flex flex-col items-center gap-1">
            <span aria-hidden="true" className="text-base font-semibold text-[var(--plum-100)]">{day.name[0]}</span>
            <span aria-hidden="true" className={`flex h-10 w-10 items-center justify-center rounded-xl ${day.practised ? "bg-[var(--teal-700)]" : "bg-[#43347A]"}`}>
              {day.practised && <CheckIcon size={24} />}
            </span>
            <span className="sr-only">{day.practised ? `${day.name}, practised` : day.name}</span>
          </li>
        ))}
      </ul>
      {skills > 0 && <p className="text-lg font-semibold">{skills} new {skills === 1 ? "skill" : "skills"} this week</p>}
    </section>
  );
}
