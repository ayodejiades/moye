"use client";

import { useEffect, useRef, useState } from "react";
import { useAccessibility, type ReadingTint } from "@/lib/accessibility-context";
import { TOTAL_QUESTION_COUNT } from "@/lib/lesson-bank";
import {
  SUPPORTED_VOICE_LANGUAGES,
  getVoicesReady,
  languageCoverageNote,
  languageVoiceNote,
} from "@/lib/multilingual-voice";
import { speak } from "@/lib/speak";
import { CloseIcon } from "@/components/ui/svg-icons";

export function AccessibilitySheet({ lessonControls }: { lessonControls?: React.ReactNode } = {}) {
  const {
    dyslexicFont,
    setDyslexicFont,
    fontChoice,
    setFontChoice,
    readingRuler,
    setReadingRuler,
    readingTint,
    setReadingTint,
    wordHighlight,
    setWordHighlight,
    reducedMotion,
    setReducedMotion,
    largeText,
    setLargeText,
    soundEnabled,
    setSoundEnabled,
    sayChoices,
    setSayChoices,
    speechSpeed,
    setSpeechSpeed,
    narrationLanguage,
    setNarrationLanguage,
    panelOpen,
    setPanelOpen,
  } = useAccessibility();

  // The voices this device really has, so the language picker can say what the child hears.
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    if (!panelOpen) return;
    let live = true;
    getVoicesReady().then((list) => {
      if (live) setVoices(list);
    });
    return () => {
      live = false;
    };
  }, [panelOpen]);

  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!panelOpen || !el) return;
    const opener = document.activeElement;
    el.showModal();
    return () => {
      el.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [panelOpen]);

  if (!panelOpen) return null;

  const tints: { id: ReadingTint; label: string; bgClass: string }[] = [
    { id: "cream", label: "Warm Cream", bgClass: "bg-[#FAF7EE] border-[#DFD3BF] text-[#22143D]" },
    { id: "peach", label: "Soft Peach", bgClass: "bg-[#FDF3EB] border-[#E8D3C3] text-[#22143D]" },
    { id: "mint", label: "Pale Mint", bgClass: "bg-[#EFF7F3] border-[#C8DFD4] text-[#22143D]" },
    { id: "sky", label: "Soft Sky", bgClass: "bg-[#EFF5FA] border-[#C8D7E8] text-[#22143D]" },
    { id: "none", label: "Default", bgClass: "bg-white border-[var(--border)] text-[var(--plum-900)]" },
  ];


  return (
    <dialog ref={dialog} aria-label="Accessibility settings"
      onCancel={(event) => { event.preventDefault(); setPanelOpen(false); }}
      className="m-auto w-full max-w-lg bg-transparent p-4 backdrop:bg-black/40">
      <div className="w-full max-w-lg rounded-2xl bg-white p-4 sm:p-6 shadow-2xl border-2 border-[var(--border)] text-[var(--plum-900)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
          <div>
            <h2 className="text-xl font-bold">Comfort</h2>
          </div>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            aria-label="Close accessibility settings"
            className="min-h-14 min-w-14 rounded-lg p-2 hover:bg-[var(--plum-100)] flex items-center justify-center border border-transparent hover:border-[var(--border)]"
          >
            <CloseIcon size={18} />Close
          </button>
        </div>

        <div className="flex flex-col gap-4 pt-4">
          {lessonControls}
          <Switch label="Reading friendly spacing" on={dyslexicFont} set={setDyslexicFont} demo="a11y-dyslexia" />
          {dyslexicFont && (
            <div className="flex flex-col gap-4 rounded-2xl bg-[var(--plum-100)] p-4">
              <div role="group" aria-label="Letters" className="grid grid-cols-2 gap-3">
                {([["opendyslexic", "OpenDyslexic"], ["lexend", "Lexend"]] as const).map(([id, name]) => (
                  <button key={id} type="button" aria-pressed={fontChoice === id} onClick={() => setFontChoice(id)} className={`btn-3d btn-3d-card text-base ${fontChoice === id ? "selected" : ""}`}>
                    {name}
                  </button>
                ))}
              </div>
              <div role="group" aria-labelledby="tint-name" className="flex flex-col gap-2">
                <p id="tint-name" className="text-base font-semibold">Page colour</p>
                <div className="flex flex-wrap gap-2">
                  {tints.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={readingTint === t.id}
                      onClick={() => setReadingTint(t.id)}
                      className={`min-h-11 rounded-lg border-2 px-3 text-base font-semibold ${t.bgClass} ${readingTint === t.id ? "ring-2 ring-[var(--plum-700)]" : ""}`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <Switch label="Reading ruler" on={readingRuler} set={setReadingRuler} />
              <Switch label="Word highlighting" on={wordHighlight} set={setWordHighlight} />
            </div>
          )}
          <Switch label="Calm Motion" on={reducedMotion} set={setReducedMotion} />
          <Switch label="Extra Large Text" on={largeText} set={setLargeText} />
          <Switch label="Say Answers When Tapped" on={sayChoices} set={setSayChoices} />
          <Switch label="Sound Feedback" on={soundEnabled} set={setSoundEnabled} />

          <label className="flex flex-col gap-2 text-base font-semibold">
            <span className="flex justify-between">
              Read aloud speed <span className="font-normal">{speechSpeed}x</span>
            </span>
            <input
              type="range" aria-label="Read aloud speed"
              min="0.75"
              max="1.25"
              step="0.05"
              value={speechSpeed}
              onChange={(e) => setSpeechSpeed(parseFloat(e.target.value))}
              className="h-11 w-full cursor-pointer accent-[var(--plum-700)]"
            />
          </label>

          <details>
            <summary className="min-h-11 cursor-pointer text-base font-semibold leading-[44px]">Voice language</summary>
            <p className="mb-3 text-base text-[var(--fg-muted)]">English is recorded. Other languages use this device&apos;s voice.</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {SUPPORTED_VOICE_LANGUAGES.map((lang) => {
                const isActive = narrationLanguage === lang.id;
                const voiceNote = isActive ? languageVoiceNote(lang.id, voices) : null;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setNarrationLanguage(lang.id);
                      void speak(lang.sampleGreeting, { language: lang.id, rate: speechSpeed });
                    }}
                    className={`btn-3d btn-3d-card h-auto flex-col items-start justify-start gap-1 text-left text-base ${isActive ? "selected" : ""}`}
                  >
                    <span>{lang.label}</span>
                    <span data-demo={`coverage-${lang.id}`} className="font-normal text-[var(--fg-muted)]">
                      {languageCoverageNote(lang.id, TOTAL_QUESTION_COUNT)}
                    </span>
                    {voiceNote && <span className="font-normal">{voiceNote}</span>}
                  </button>
                );
              })}
            </div>
          </details>

          {/* SPEC section 8: a whole lesson without a mouse */}
          <details>
            <summary className="min-h-11 cursor-pointer text-base font-semibold leading-[44px]">Keyboard shortcuts</summary>
            <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-base">
              {[
                ["1 2 3 4", "Choose an answer"],
                ["Enter", "Check, then next"],
                ["R", "Read aloud"],
                ["P", "Pause"],
                ["Tab", "Move between buttons"],
              ].map(([keys, what]) => (
                <div key={keys} className="contents">
                  <dt className="font-semibold">{keys}</dt>
                  <dd className="text-[var(--fg-muted)]">{what}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>

        <div className="mt-4 pt-4 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            className="w-full btn-3d btn-3d-plum text-base"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}

function Switch({ label, on, set, demo }: { label: string; on: boolean; set: (on: boolean) => void; demo?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="min-w-0 text-base font-semibold">{label}</span>
      <button type="button" data-demo={demo} aria-label={label} aria-pressed={on} onClick={() => set(!on)} className={`btn-3d w-20 shrink-0 text-base ${on ? "btn-3d-teal" : "btn-3d-card"}`}>
        {on ? "On" : "Off"}
      </button>
    </div>
  );
}
