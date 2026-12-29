/** Runs inside the page. Works out the open First Steps question from what is on screen, and returns the buttons to tap, in order. */
export function solveFirstSteps() {
  const title = document.querySelector("main h1")?.textContent.trim() ?? "";
  const label = document.querySelector('main [role="img"][aria-label*="thing"]')?.getAttribute("aria-label") ?? "";
  const [a, b] = (label.match(/\d+/g) ?? []).map(Number);
  const find = (choice) => [...document.querySelectorAll("main [data-choice]")].filter((e) => !e.disabled && e.dataset.choice.toLowerCase() === choice.toLowerCase());
  const says = (pattern) => pattern.exec(title)?.[1];
  if (title === "How many are there?") return find(String(a));
  if (/How many now\?$/.test(title)) return find(String(a + b));
  if (/How many are left\?$/.test(title)) return find(String(a - b));
  if (says(/^Find the (\w+)\.$/)) return find(says(/^Find the (\w+)\.$/));
  if (says(/^Which letter does (\w+) start/)) return find(says(/^Which letter does (\w+) start/)[0]);
  if (says(/^Make the word (\w+)\.$/)) return [...says(/^Make the word (\w+)\.$/)].map((l) => document.querySelector(`main [data-tile="${l}"]:not([disabled])`)).filter(Boolean);
  if (title.startsWith("Read the word.")) return find(document.querySelector("main [data-word]")?.textContent.trim() ?? "");
  return [];
}
