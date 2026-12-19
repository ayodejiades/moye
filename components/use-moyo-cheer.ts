"use client";

import { useEffect, useState } from "react";

/** Briefly show the happy still after a tap or a new outfit. Repeated taps extend the pose. */
export function useMoyoCheer(outfitChanges = 0) {
  const [taps, setTaps] = useState(0);
  const [settled, setSettled] = useState(0);
  const cue = outfitChanges + taps;
  useEffect(() => {
    if (!cue) return;
    const id = window.setTimeout(() => setSettled(cue), 1300);
    return () => window.clearTimeout(id);
  }, [cue]);

  return { cheering: cue !== settled, cheer: () => setTaps((n) => n + 1) };
}
