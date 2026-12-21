/**
 * Where each answer sits on the screen.
 *
 * The bank is written with the right answer first in most questions. Shown that way, a child who always
 * taps the top choice looks like they know everything, and the mastery estimate means nothing. The order
 * is worked out from the question and the run, so it stays put while the child thinks, on a retry and
 * after a reload, and differs from one question to the next.
 */
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

export function arrangeOptions<T extends { id: string }>(options: readonly T[], questionId: string, run: string): T[] {
  return options
    .map((option) => ({ option, at: hash(`${run}|${questionId}|${option.id}`) }))
    .sort((a, b) => a.at - b.at || (a.option.id < b.option.id ? -1 : 1))
    .map(({ option }) => option);
}
