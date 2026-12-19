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
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl border-2 border-[var(--border)] text-[var(--plum-900)] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
          <div>
            <h2 className="text-xl font-bold">Accessibility &amp; Comfort</h2>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">Adjust typography, spacing, and visual calm</p>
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

        <div className="space-y-6 pt-6">
          {lessonControls}
          {/* Primary Dyslexia Spacing & Geometry Toggle */}
          <div className="p-4 rounded-xl border-2 border-[var(--plum-500)]/30 bg-[var(--plum-100)]/40 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="font-bold text-base text-[var(--plum-900)]">Reading friendly spacing</div>
                <div className="text-xs text-[var(--fg-muted)] leading-relaxed">
                  Enhanced letter spacing, word separation, and line height to prevent visual crowding
                </div>
              </div>
              <button
                type="button"
                data-demo="a11y-dyslexia"
                aria-pressed={dyslexicFont}
                aria-label="Reading friendly spacing"
                onClick={() => setDyslexicFont(!dyslexicFont)}
                className={`min-h-14 min-w-14 px-3 py-2 rounded-lg text-sm font-bold border transition-colors shrink-0 ${
                  dyslexicFont
                    ? "bg-[var(--teal-700)] text-white border-[var(--teal-700)] shadow-xs"
                    : "bg-[var(--plum-100)] text-[var(--plum-900)] border-[var(--border)]"
                }`}
              >
                {dyslexicFont ? "ON" : "OFF"}
              </button>
            </div>

            {/* Sub-controls when Dyslexia Mode is active */}
            {dyslexicFont && (
              <div className="pt-3 border-t border-[var(--border)] space-y-4">
                {/* Font Choice */}
                <div>
                  <div className="text-xs font-bold text-[var(--fg-muted)] mb-2">
                    Dyslexia Font Face
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFontChoice("opendyslexic")}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        fontChoice === "opendyslexic"
                          ? "bg-white border-[var(--plum-700)] shadow-xs"
                          : "bg-[var(--paper)] border-[var(--border)] hover:bg-white"
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--plum-900)]">OpenDyslexic</div>
                      <div className="text-xs text-[var(--fg-muted)]">Weighted bottom gravity</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setFontChoice("lexend")}
                      className={`p-3 rounded-xl border text-left transition-colors ${
                        fontChoice === "lexend"
                          ? "bg-white border-[var(--plum-700)] shadow-xs"
                          : "bg-[var(--paper)] border-[var(--border)] hover:bg-white"
                      }`}
                    >
                      <div className="text-xs font-bold text-[var(--plum-900)]">Lexend Calm</div>
                      <div className="text-xs text-[var(--fg-muted)]">Expanded letter counters</div>
                    </button>
                  </div>
                </div>

                {/* Softer reading tint (Irlen relief) */}
                <div>
                  <div className="text-xs font-bold text-[var(--fg-muted)] mb-2">
                    Softer reading tint for visual stress
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {tints.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setReadingTint(t.id)}
                        className={`px-2 py-1 rounded-md text-xs font-medium border transition-colors ${t.bgClass} ${
                          readingTint === t.id
                            ? "ring-2 ring-[var(--plum-700)] font-semibold shadow-2xs"
                            : "opacity-80 hover:opacity-100 hover:border-[var(--plum-500)]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reading Ruler Toggle */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <div className="font-semibold text-sm">Reading Ruler (Line Guide)</div>
                    <div className="text-xs text-[var(--fg-muted)]">Visual guide bar to keep place while reading</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Reading ruler" aria-pressed={readingRuler} onClick={() => setReadingRuler(!readingRuler)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                      readingRuler
                        ? "bg-[var(--teal-700)] text-white border-[var(--teal-700)]"
                        : "bg-[var(--plum-100)] text-[var(--plum-900)] border-[var(--border)]"
                    }`}
                  >
                    {readingRuler ? "ON" : "OFF"}
                  </button>
                </div>

                {/* Read-Aloud Word Tracking Toggle */}
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <div className="font-semibold text-sm">Word Highlight on Speech</div>
                    <div className="text-xs text-[var(--fg-muted)]">Lights up each word as the voice speaks it</div>
                  </div>
                  <button
                    type="button"
                    aria-label="Word highlighting" aria-pressed={wordHighlight} onClick={() => setWordHighlight(!wordHighlight)}
                    className={`px-3 py-2 rounded-lg text-xs font-bold border transition-colors ${
                      wordHighlight
                        ? "bg-[var(--teal-700)] text-white border-[var(--teal-700)]"
                        : "bg-[var(--plum-100)] text-[var(--plum-900)] border-[var(--border)]"
                    }`}
                  >
                    {wordHighlight ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reduced motion toggle */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-base">Calm Motion</div>
              <div className="text-xs text-[var(--fg-muted)]">Turns off bouncing animations and transitions</div>
            </div>
            <button
              type="button"
              aria-label="Calm Motion" aria-pressed={reducedMotion} onClick={() => setReducedMotion(!reducedMotion)}
              className={`min-h-14 min-w-14 px-3 py-2 rounded-lg text-sm font-bold border transition-colors ${
                reducedMotion
                  ? "bg-[var(--teal-700)] text-white border-[var(--teal-700)]"
                  : "bg-[var(--plum-100)] text-[var(--plum-900)] border-[var(--border)]"
              }`}
            >
              {reducedMotion ? "ON" : "OFF"}
            </button>
          </div>

          {/* Large text toggle */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-base">Extra Large Text</div>
              <div className="text-xs text-[var(--fg-muted)]">Increases default text sizing</div>
            </div>
            <button
              type="button"
              aria-label="Extra Large Text" aria-pressed={largeText} onClick={() => setLargeText(!largeText)}
              className={`min-h-14 min-w-14 px-3 py-2 rounded-lg text-sm font-bold border transition-colors ${
                largeText
                  ? "bg-[var(--teal-700)] text-white border-[var(--teal-700)]"
                  : "bg-[var(--plum-100)] text-[var(--plum-900)] border-[var(--border)]"
              }`}
            >
              {largeText ? "ON" : "OFF"}
            </button>
          </div>

          {/* Sound Feedback */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-base">Sound Feedback</div>
              <div className="text-xs text-[var(--fg-muted)]">Gentle encouragement chimes</div>
            </div>
            <button
              type="button"
              aria-label="Sound Feedback" aria-pressed={soundEnabled} onClick={() => setSoundEnabled(!soundEnabled)}
              className={`min-h-14 min-w-14 px-3 py-2 rounded-lg text-sm font-bold border transition-colors ${
                soundEnabled
                  ? "bg-[var(--teal-700)] text-white border-[var(--teal-700)]"
                  : "bg-[var(--plum-100)] text-[var(--plum-900)] border-[var(--border)]"
              }`}
            >
              {soundEnabled ? "ON" : "OFF"}
            </button>
          </div>

          {/* Narration Language & Voice */}
          <div className="space-y-3 pt-3 border-t border-[var(--border)]">
            <div>
              <div className="font-semibold text-base text-[var(--plum-900)]">Narration Language and Voice</div>
              <div className="text-xs text-[var(--fg-muted)] [text-wrap:pretty]">
                Questions are written in English. A few have been written in other languages so far, and
                each card says how many. English is a recorded voice. Other languages use this device.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SUPPORTED_VOICE_LANGUAGES.map((lang) => {
                const isActive = narrationLanguage === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      setNarrationLanguage(lang.id);
                      void speak(lang.sampleGreeting, { language: lang.id, rate: speechSpeed });
                    }}
                    className={`p-3 rounded-xl border-2 text-left transition-colors ${
                      isActive
                        ? "bg-white border-[var(--plum-700)] text-[var(--plum-900)] shadow-xs"
                        : "bg-[var(--paper)] border-[var(--border)] text-[var(--fg-muted)] hover:bg-white"
                    }`}
                  >
                    <div className="font-bold text-sm text-[var(--plum-900)] flex items-center justify-between">
                      <span>{lang.label}</span>
                      {isActive && <span className="text-xs text-[var(--plum-700)] font-semibold">Active</span>}
                    </div>
                    <div className="text-xs opacity-80 mt-1">{lang.nativeLabel}</div>
                    <div data-demo={`coverage-${lang.id}`} className="text-xs text-[var(--fg-muted)] mt-1 [text-wrap:pretty]">
                      {languageCoverageNote(lang.id, TOTAL_QUESTION_COUNT)}
                    </div>
                    {isActive && languageVoiceNote(lang.id, voices) && (
                      <div className="text-xs text-[var(--plum-900)] font-semibold mt-1 [text-wrap:pretty]">
                        {languageVoiceNote(lang.id, voices)}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[var(--fg-muted)]">Tap any language to preview greeting</span>
              <button
                type="button"
                onClick={() => {
                  const current = SUPPORTED_VOICE_LANGUAGES.find((l) => l.id === narrationLanguage);
                  if (current) {
                    void speak(current.sampleGreeting, { language: current.id, rate: speechSpeed });
                  }
                }}
                className="text-xs font-semibold text-[var(--plum-700)] hover:underline inline-flex items-center gap-1"
              >
                Listen
              </button>
            </div>
          </div>

          {/* Keyboard Shortcuts (SPEC section 8: a whole lesson without a mouse) */}
          <div className="space-y-3 pt-3 border-t border-[var(--border)]">
            <div>
              <div className="font-semibold text-base text-[var(--plum-900)]">Keyboard shortcuts</div>
              <div className="text-xs text-[var(--fg-muted)]">A whole lesson can be done without a mouse.</div>
            </div>
            <ul className="flex flex-col gap-2">
              {[
                { keys: "1 2 3 4", what: "Choose an answer" },
                { keys: "Enter", what: "Check the answer, then go to the next question" },
                { keys: "R", what: "Read the question aloud" },
                { keys: "P", what: "Pause and resume" },
                { keys: "Tab", what: "Move between controls" },
              ].map((row) => (
                <li key={row.keys} className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-[var(--plum-900)] bg-[var(--paper)] border border-[var(--border)] rounded-md px-2 py-1 min-h-11 inline-flex items-center shrink-0">
                    {row.keys}
                  </span>
                  <span className="text-xs text-[var(--fg-muted)]">{row.what}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Speech Rate */}
          <div>
            <div className="flex justify-between text-sm font-semibold mb-1">
              <span>Read aloud speed</span>
              <span className="font-mono text-xs">{speechSpeed}x</span>
            </div>
            <input
              type="range" aria-label="Read aloud speed"
              min="0.75"
              max="1.25"
              step="0.05"
              value={speechSpeed}
              onChange={(e) => setSpeechSpeed(parseFloat(e.target.value))}
              className="w-full accent-[var(--plum-700)] cursor-pointer"
            />
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[var(--border)]">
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
