import type { ReactNode } from "react";
import { ChildMoyo } from "@/components/child-moyo";
import { SpeakerIcon } from "@/components/ui/svg-icons";
import { answerLine, exampleIntro, type WorkedExample } from "@/lib/scaffolding";

/**
 * One solved example before the child tries alone (features.md B5, SPEC.md 6.4).
 *
 * It has the screen to itself: the child's own question comes after its one button.
 */
export function WorkedExamplePanel({
  example,
  skillTitle,
  picture,
  speaking,
  onRead,
}: {
  example: WorkedExample;
  skillTitle: string;
  /** What the example describes, already counted. */
  picture?: ReactNode;
  speaking: boolean;
  onRead: () => void;
}) {
  return (
    <section aria-labelledby="worked-example-heading" data-demo="worked-example" className="lesson-stage">
      <div className="lesson-moyo">
        <ChildMoyo lesson="example" />
        <h1 id="worked-example-heading" tabIndex={-1} className="min-w-0 text-lg font-bold leading-snug outline-none">
          {exampleIntro(skillTitle, true)}
        </h1>
      </div>

      <div className="lesson-bubble">
          <button
            type="button"
            data-demo="worked-example-read"
            onClick={onRead}
            aria-pressed={speaking}
            aria-label={speaking ? "Stop reading aloud" : "Read this example aloud"}
            className={`btn-3d lesson-hear min-w-14 ${speaking ? "btn-3d-plum" : "btn-3d-card"}`}
          >
            <SpeakerIcon size={26} />
          </button>
        <div className="flex min-w-0 flex-1 flex-col gap-4">
        <p className="text-2xl font-bold leading-relaxed text-pretty">{example.prompt}</p>
        {picture}
        <ol className="flex flex-col gap-2">
          {example.steps.map((step, i) => (
            <li key={step.label} className="flex items-start gap-3 text-xl">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--plum-100)] text-base font-bold">
                {i + 1}
              </span>
              <span>{step.label}</span>
            </li>
          ))}
        </ol>
        <p className="text-2xl font-bold text-[var(--teal-700)]">{answerLine(example.answer)}</p>
        </div>
      </div>
    </section>
  );
}
