// Shared by the browser checks. MOYE_CHROME points at an installed Chrome when Playwright's own is missing.
import { chromium } from "playwright";

export const launch = () => chromium.launch(process.env.MOYE_CHROME ? { executablePath: process.env.MOYE_CHROME } : {});

/** A new device asks who is learning first. Checks of the screens behind that question start with one learner. */
export async function withLearner(context) {
  await context.addInitScript(() => {
    const key = "moye_global_state_v2";
    if (localStorage.getItem(key)) return;
    const learner = { id: "e2e", name: "Ada", role: "learner", curriculum: "ng-ube", theme: "dinosaurs", honeyBalance: 24, streakDays: 0 };
    localStorage.setItem(key, JSON.stringify({ profiles: [learner], currentProfileId: "e2e", activeProfileName: "Ada", honeyBalance: 24, streakDays: 0 }));
  });
  return context;
}
