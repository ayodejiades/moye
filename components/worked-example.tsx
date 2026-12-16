import { MoyinStill } from "@/components/landing/moyin-still";
import { SpeakerIcon } from "@/components/ui/svg-icons";
import { exampleIntro, type WorkedExample } from "@/lib/scaffolding";

/**
 * One solved example before the child tries alone (features.md B5, SPEC.md 6.4).
 *
 * It has the screen to itself: the child's own question comes after its one button.
 */
export function WorkedExamplePanel({
  example,
  skillTitle,
  speaking,
  onRead,
  onContinue,
}: {
  example: WorkedExample;
  skillTitle: string;
  speaking: boolean;
  onRead: () => void;
  onContinue: () => void;
}) {
  return (
    <section aria-labelledby="worked-example-heading" data-demo="worked-example" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="h-24 w-[72px] shrink-0">
          <MoyinStill pose="smile" eager className="h-full w-full" />
        </span>
        <h1
          id="worked-example-heading"
          tabIndex={-1}
          className="min-w-0 flex-1 basis-56 text-xl font-bold leading-relaxed outline-none"
        >
          {exampleIntro(skillTitle, true)}
        </h1>
      </div>

      <div className="flex flex-col gap-4 rounded-3xl bg-[var(--plum-100)] p-6">
        <p className="text-2xl font-bold leading-relaxed text-pretty">{example.prompt}</p>
        <ol className="flex flex-col gap-2">
          {example.steps.map((step, i) => (
            <li key={step.label} className="flex items-start gap-3 text-xl">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-base font-bold">
                {i + 1}
              </span>
              <span>{step.label}</span>
            </li>
          ))}
        </ol>
        <p className="text-xl font-bold text-[var(--teal-700)]">The answer is: {example.answer.replace(/\.$/, "")}.</p>
        <button
          type="button"
          data-demo="worked-example-read"
          onClick={onRead}
          aria-pressed={speaking}
          aria-label={speaking ? "Stop reading aloud" : "Read this example aloud"}
          className="btn-3d btn-3d-card btn-3d-header gap-2 self-start"
        >
          <SpeakerIcon size={18} />
          <span>{speaking ? "Stop" : "Hear it"}</span>
        </button>
      </div>

      <button type="button" data-demo="worked-example-continue" onClick={onContinue} className="btn-3d btn-3d-plum w-full text-base sm:w-auto sm:self-center">
        Now I will try one
      </button>
    </section>
  );
}
