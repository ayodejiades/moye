/** The way through one level. A missed question joins the end once. */
export interface Run<Q extends { id: string }> {
  queue: Q[];
  index: number;
  mastered: string[];
  retakes: string[];
}

export type RunEvent = { type: "solved" } | { type: "missed" } | { type: "next" };

export function firstRun<Q extends { id: string }>(questions: Q[]): Run<Q> {
  return { queue: [...questions], index: 0, mastered: [], retakes: [] };
}

export function isLastInRun(run: Run<{ id: string }>): boolean {
  return run.index >= run.queue.length - 1;
}

export function nextRun<Q extends { id: string }>(run: Run<Q>, event: RunEvent): Run<Q> {
  const question = run.queue[run.index];
  if (!question) return run;
  switch (event.type) {
    case "solved":
      return run.mastered.includes(question.id) ? run : { ...run, mastered: [...run.mastered, question.id] };
    case "missed": {
      if (run.retakes.includes(question.id) || run.queue.slice(run.index + 1).some((q) => q.id === question.id)) return run;
      const retakes = run.retakes.includes(question.id) ? run.retakes : [...run.retakes, question.id];
      return { ...run, queue: [...run.queue, question], retakes };
    }
    case "next":
      return isLastInRun(run) ? run : { ...run, index: run.index + 1 };
  }
}

/** True when the current question is its requeued copy, so a miss now is the second one. */
export function isRetakeCopy<Q extends { id: string }>(run: Run<Q>, questionId: string): boolean {
  const first = run.queue.findIndex((q) => q.id === questionId);
  return first !== -1 && first < run.index;
}
