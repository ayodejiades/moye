// app/privacy/page.tsx - what Moye stores, and what it does not (features.md D4).
//
// Every claim on this page is checked by tests/privacy.test.mjs, which greps the repo for
// analytics, cookies, remote storage and outbound requests. If someone adds tracking,
// that test fails and this page stops being true.
import { googleIsOn } from "@/lib/adult-google";
import { LandFoot } from "@/components/land-foot";
import { AppHeader } from "@/components/app-header";
import { MoyoStill } from "@/components/landing/moyo-still";

export const metadata = {
  title: "Privacy: Moye",
  description: "What Moye stores on this device, and what it never sends anywhere.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--plum-900)]">
      <AppHeader home="/" homeDemo="privacy-home" />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 py-6 flex w-full min-w-0 flex-col gap-6 [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-center gap-4">
          <MoyoStill pose="guard" eager className="h-28 w-28 shrink-0" />
          <div className="min-w-0 flex-1 basis-56">
            <h1 className="text-3xl font-bold tracking-tight">What Moye keeps</h1>
            <p className="text-base text-[var(--fg-muted)] mt-1 text-pretty">
              Learning stays in this browser. {googleIsOn ? "Google sign in is optional, for grown ups only." : "The Google buttons are previews and send nothing."}
            </p>
          </div>
        </div>

        <section aria-labelledby="kept-heading" className="flex flex-col gap-2">
          <h2 id="kept-heading" className="text-xl font-bold">
            What Moye stores
          </h2>
          <ul className="flex flex-col gap-2">
            {[
              {
                what: "First Steps practice",
                detail: "Four pictures, their progress and up to 256 recent answers each. In a browser database called moye-first-steps.",
              },
              {
                what: "Learning progress",
                detail:
                  "Names, course, answers, honey and finished levels. Stored as moye_global_state.",
              },
              {
                what: "Comfort settings",
                detail:
                  "Spacing, text size, tint, motion, sound and voice. Stored as moye_a11y_settings.",
              },
              {
                what: "Your last energy check in",
                detail: "Your last answer. Stored as moye_energy_checkin.",
              },
              {
                what: "Pages and voices",
                detail: "Copies of Moye's pages, pictures and recorded voices, so it works offline.",
              },
            ].map((item) => (
              <li key={item.what} className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
                <span className="block font-bold text-[var(--plum-900)]">{item.what}</span>
                <span className="block text-base text-[var(--fg-muted)] mt-1 text-pretty">{item.detail}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="never-heading" className="flex flex-col gap-2">
          <h2 id="never-heading" className="text-xl font-bold">
            What Moye leaves out
          </h2>
          <ul className="flex flex-col gap-2">
            {[
              "No account, email address or password for learners.",
              "No ads or ad trackers.",
              "No analytics or usage tracking.",
              "No cookies set by Moye.",
              "No selling of learning records.",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2 text-base text-[var(--plum-900)]">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-sm bg-[var(--teal-500)] mt-2 shrink-0"
                />
                <span className="text-pretty">{line}</span>
              </li>
            ))}
          </ul>
        </section>

        {googleIsOn && (
          <section aria-labelledby="google-heading" className="flex flex-col gap-2">
            <h2 id="google-heading" className="text-xl font-bold">If a grown up signs in with Google</h2>
            <p className="text-base text-[var(--fg-muted)] text-pretty">
              Google and Supabase, the account service, receive the adult&apos;s name, email address and account id. No
              learner, answer or honey is sent. The sign in lasts for this browser tab, or until the adult signs out.
            </p>
          </section>
        )}

        <section aria-labelledby="child-heading" className="flex flex-col gap-2">
          <h2 id="child-heading" className="text-xl font-bold">
            For grown ups
          </h2>
          <p className="text-base text-[var(--fg-muted)] text-pretty">
            Anyone using this browser can open its profiles. Your browser downloads Moye from its host, and your device
            may use a network voice when you choose to listen. Developers running their own copy can add a Postgres
            database. Moye does not need it.
          </p>
        </section>

        <section aria-labelledby="remove-heading" className="flex flex-col gap-2">
          <h2 id="remove-heading" className="text-xl font-bold">
            Remove everything
          </h2>
          <p className="text-base text-[var(--fg-muted)] text-pretty">
            Clear this browser&apos;s site data for Moye. Everything above goes at once, for good. No other copy exists
            unless you saved one.
          </p>
        </section>

      </main>
      <LandFoot time="sunset" />
    </div>
  );
}
