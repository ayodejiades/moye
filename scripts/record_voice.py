"""Speaks each line with an open voice model, checks it by listening back, and writes
small mono mp3 files with the time of every word. Run through scripts/record-voice.mjs.

No real person is cloned: each voice is made from a description in words.
"""
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from difflib import SequenceMatcher
from pathlib import Path

import mlx.core as mx
import mlx_whisper
import numpy as np
import soundfile as sf
from mlx_audio.tts.utils import load_model

# Ming 3.0 TTS 0.5B by inclusionAI, MIT licence, fetched with ~/.cache/moye-voice/fetch.py.
MODEL = str(Path.home() / ".cache/moye-voice/models/ming")
# Each voice exists only as this description. One take of REFERENCE is made from it and
# every line is then spoken in that take's voice, so the voice does not drift.
VOICES = {
    "warm": "A warm, calm young woman reading to a small child. Soft, friendly and clear, a little smile in the voice, at a slow pace.",
    "bright": "A cheerful, gentle young woman who teaches little children. Bright, encouraging and clear, at a slow pace.",
    "low": "A kind, relaxed man telling a bedtime story to a child. Warm low voice, clear words, at a slow pace.",
}
# The voice the app ships. Change this one line and run again.
VOICE = "bright"
REFERENCE = "Hello, little friend. Today we will count some honey pots together, nice and slowly."
SAMPLE = "Let us look at one together. Rex found 4 fossil stones, and 2 more. How many altogether?"
EAR = "mlx-community/whisper-small-mlx"
OUT = Path("public/voice")
SAMPLES = Path("/Users/nifemi/Hackathons/moye/docs/voice-samples")


def synth(model, text, seed, **how):
    mx.random.seed(seed)
    parts = list(model.generate(text=text, lang_code="en", **how))
    audio = np.concatenate([np.array(p.audio, dtype=np.float32).reshape(-1) for p in parts])
    return audio, parts[0].sample_rate


def pitch(audio, rate):
    """The middle pitch of the voiced parts, in Hz, or 0 when there are none."""
    found = []
    size, low, high = int(rate * 0.064), rate // 450, rate // 90
    for i in range(0, len(audio) - size, size // 3):
        x = audio[i:i + size]
        if np.sqrt((x * x).mean()) < 0.02:
            continue
        x = x - x.mean()
        c = np.fft.irfft(np.abs(np.fft.rfft(x, size * 2)) ** 2)[:size]
        lag = low + int(np.argmax(c[low:high]))
        if c[lag] > 0.4 * c[0]:
            found.append(rate / lag)
    return float(np.median(found)) if found else 0.0


def reference(model, name, folder):
    """The clip that fixes what a described voice sounds like."""
    audio, rate = synth(model, REFERENCE, 7, instruct=VOICES[name])
    path = folder / f"{name}-reference.wav"
    sf.write(path, audio, rate)
    return {"ref_audio": str(path), "ref_text": REFERENCE}, pitch(audio, rate)


def encode(audio, rate, out):
    """Trims the silence at both ends, evens the loudness and writes a 48 kbit mono mp3."""
    with tempfile.NamedTemporaryFile(suffix=".wav") as wav:
        sf.write(wav.name, audio, rate)
        trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05"
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", wav.name, "-af",
             f"{trim},areverse,{trim},areverse,loudnorm=I=-18:TP=-2:LRA=11",
             "-ac", "1", "-ar", "32000", "-b:a", "48k", str(out)],
            check=True,
        )


NUMBERS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split()


def plain(word):
    word = re.sub(r"[^a-z0-9]", "", word.lower())
    return str(NUMBERS.index(word)) if word in NUMBERS else word


def listen(path):
    heard = mlx_whisper.transcribe(str(path), path_or_hf_repo=EAR, word_timestamps=True, language="en", condition_on_previous_text=False)
    words = [(plain(w["word"]), round(w["start"], 2)) for s in heard["segments"] for w in s["words"]]
    return [w for w in words if w[0]]


def compare(words, heard):
    """How much of the line was heard (0 to 1), and when each word on screen starts."""
    said = [(i, plain(part)) for i, (_, text) in enumerate(words) for part in re.split(r"[\s-]+", text) if plain(part)]
    a = [w for _, w in said]
    b = [w for w, _ in heard]
    score = SequenceMatcher(None, "".join(a), "".join(b), autojunk=False).ratio()
    times = {}
    for tag, i1, i2, j1, j2 in SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        for k in range(i2 - i1):
            if tag in ("equal", "replace") and j1 < j2:
                times.setdefault(said[i1 + k][0], heard[j1 + min(k, j2 - j1 - 1)][1])
    last = 0.0
    marks = []
    for i, (index, _) in enumerate(words):
        last = times.get(i, last)
        marks.append([index, last])
    return score, marks


# Words a child learns to read by their sound. "Set" for "sat" would teach the wrong letter, so nothing but the word will do.
TAUGHT = {"am", "sat", "tent"}


def taught(job):
    return bool(TAUGHT & {plain(word) for _, word in job["words"]})


def record(model, voice, job, tmp):
    """The best of up to six takes, judged by listening back and by staying in the same voice. Taught words get more."""
    how, usual = voice
    text = " ".join(said for _, said in job["words"])
    if text[-1] not in ".!?":
        text += "."
    best = None
    for seed in (7, 23, 101, 555, 901, 1234, *(range(2001, 2025) if taught(job) else ())):
        audio, rate = synth(model, text, seed, **how)
        take = tmp / f"{job['key']}-{seed}.mp3"
        # A silent take leaves an empty file. Try the next one.
        try:
            encode(audio, rate, take)
            score, marks = compare(job["words"], listen(take))
        except (subprocess.CalledProcessError, RuntimeError) as error:
            print(f"retry {text!r}: {str(error).splitlines()[0]}", flush=True)
            continue
        seconds = len(audio) / rate
        # A take that babbles on is worse than one that misheard a word.
        if seconds > 2.5 + len(text) / 8:
            score -= 0.5
        # On very short lines the pitch says nothing about the voice.
        drift = abs(np.log2(pitch(audio, rate) / usual)) if seconds >= 2 and pitch(audio, rate) else 0.0
        value = score - drift
        if best is None or value > best[0]:
            best = (value, score, take, marks)
        if score >= (0.999 if taught(job) else 0.93) and drift < 0.25:
            break
    if best is None:
        raise RuntimeError(f"no usable take of {text!r}")
    return best[1:]


def main():
    jobs = json.loads(Path(sys.argv[1]).read_text())
    model = load_model(MODEL)
    refs = Path.home() / ".cache/moye-voice"
    if "--samples" in sys.argv:
        SAMPLES.mkdir(parents=True, exist_ok=True)
        job = {"key": "sample", "words": [[0, w] for w in SAMPLE.split()]}
        for name in VOICES:
            with tempfile.TemporaryDirectory() as tmp:
                score, take, _ = record(model, reference(model, name, refs), job, Path(tmp))
                (SAMPLES / f"{name}.mp3").write_bytes(take.read_bytes())
            print(f"{name}: heard {score:.2f}", flush=True)
            mx.clear_cache()
        return

    voice = reference(model, VOICE, refs)
    manifest_path = OUT / "manifest.json"
    old = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    done = old.get("lines", {}) if old.get("voice") == VOICE else {}
    lines = {j["key"]: done[j["key"]] for j in jobs if j["key"] in done and (OUT / done[j["key"]][0]).exists()}
    doubtful = []
    for n, job in enumerate(jobs, 1):
        if job["key"] in lines:
            continue
        with tempfile.TemporaryDirectory() as tmp:
            score, take, marks = record(model, voice, job, Path(tmp))
            data = take.read_bytes()
        print(f"{n}/{len(jobs)} {score:.2f}", flush=True)
        # Every take was misheard. The device's voice reads the line better than a wrong word would.
        if score < (0.999 if taught(job) else 0.8):
            doubtful.append((round(score, 2), " ".join(w for _, w in job["words"])))
            continue
        name = f"{job['key']}-{hashlib.sha1(data).hexdigest()[:8]}.mp3"
        (OUT / name).write_bytes(data)
        lines[job["key"]] = [name, marks]
        manifest_path.write_text(json.dumps({"voice": VOICE, "lines": lines}, separators=(",", ":")))
        mx.clear_cache()
    manifest_path.write_text(json.dumps({"voice": VOICE, "lines": lines}, separators=(",", ":")))
    keep = {v[0] for v in lines.values()}
    for stale in OUT.glob("*.mp3"):
        if stale.name not in keep:
            stale.unlink()
    size = sum((OUT / f).stat().st_size for f in keep) / 1e6
    print(f"{len(lines)} recordings, {size:.1f} MB")
    for score, text in sorted(doubtful):
        print(f"left out {score}: {text}")


if __name__ == "__main__":
    main()
