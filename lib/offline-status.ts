/**
 * What this device has really saved for offline use, asked of the service worker.
 * The worker counts files in its own cache. navigator.onLine is never used: it says whether
 * a network is present, not whether the lessons are saved.
 */
export interface PackStatus {
  files: number;
  saved: number;
  bytes: number;
  ready: boolean;
}
export interface WorkerStatus {
  version: string;
  packs: Record<string, PackStatus>;
  failed?: number;
}

export type Readiness =
  | { kind: "unsupported" }
  | { kind: "not-installed" }
  | { kind: "core-missing"; saved: number; files: number }
  | { kind: "ready"; voice: "none" | "some" | "all" };

export function readinessOf(status: WorkerStatus | null, supported: boolean): Readiness {
  if (!supported) return { kind: "unsupported" };
  if (!status || !status.packs.core) return { kind: "not-installed" };
  const core = status.packs.core;
  if (!core.ready) return { kind: "core-missing", saved: core.saved, files: core.files };
  const voice = status.packs.voice;
  return { kind: "ready", voice: !voice || voice.saved === 0 ? "none" : voice.ready ? "all" : "some" };
}

/** One decimal place, in megabytes, the way a person reads a download size. */
export function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function supportsWorker(): boolean {
  return typeof navigator !== "undefined" && "serviceWorker" in navigator;
}

/** Sends one request to the active worker and waits for its answer. Null when there is no worker or no answer. */
export async function askWorker(
  message: { type: "status" } | { type: "fill"; pack: string },
  timeoutMs = message.type === "fill" ? 180_000 : 8_000,
): Promise<WorkerStatus | null> {
  if (!supportsWorker()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  const worker = registration?.active;
  if (!worker) return null;
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), timeoutMs);
    channel.port1.onmessage = (event) => {
      clearTimeout(timer);
      resolve(event.data as WorkerStatus);
    };
    worker.postMessage(message, [channel.port2]);
  });
}
