/**
 * Scripts that record or test the demo need to know which button is right. A child's page must not say so.
 * Opening any page once with ?fixture=1 turns the marks on for that tab until it closes.
 */
const KEY = "moye_fixture";

export function fixtureMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("fixture") === "1") window.sessionStorage.setItem(KEY, "1");
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/** The mark on an answer button: plain for learners, right or wrong for a script that asked. */
export function answerMark(isCorrect: boolean): string {
  if (!fixtureMode()) return "answer";
  return isCorrect ? "answer-right" : "answer-wrong";
}
