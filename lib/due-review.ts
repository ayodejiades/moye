/** Due review: a question whose latest attempt was wrong is offered in the first slots of a session.
 * The session length is locked, so review replaces the tail. Pure: the caller passes the attempt log. */
export interface AttemptRecord {
  questionId: string;
  isCorrect: boolean;
}

export const REVIEW_SLOTS = 2;

/** Questions whose most recent attempt, in log order, was wrong. */
export function latestWrong(logs: readonly AttemptRecord[]): Set<string> {
  const latest = new Map<string, boolean>();
  for (const log of logs) latest.set(log.questionId, log.isCorrect);
  return new Set([...latest].filter(([, correct]) => !correct).map(([id]) => id));
}

/** Places up to REVIEW_SLOTS due questions from the bank at the front of the session. Same length as before. */
export function reviewFirst<Q extends { id: string }>(
  session: Q[],
  bank: Q[],
  logs: readonly AttemptRecord[],
  slots: number = REVIEW_SLOTS,
): Q[] {
  const wrong = latestWrong(logs);
  if (wrong.size === 0 || slots < 1) return session;
  const inSession = new Set(session.map((q) => q.id));
  const due = bank.filter((q) => wrong.has(q.id) && !inSession.has(q.id)).slice(0, slots);
  if (due.length === 0) return session;
  return [...due, ...session].slice(0, session.length);
}
