let answer: boolean | null = null;

/** Asked once per visit, before three.js is downloaded. A computer drawing 3D without a graphics chip says no. False shows the drawn Moyin instead. */
export function canRun3D() {
  if (answer !== null) return answer;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData) return (answer = false);
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return (answer = false);
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const chip = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext(); // Hand it back: phones allow only a few.
    return (answer = !/swiftshader|llvmpipe|software|basic render/i.test(chip));
  } catch {
    return (answer = false);
  }
}
