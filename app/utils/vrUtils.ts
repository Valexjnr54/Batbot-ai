/**
 * VR Utilities
 * Handles VR experience launch and level of detail management
 */

/**
 * Launch VR experience
 */
export function launchVR(): void {
  alert(
    "Launching VR Experience... Please put on your VR headset or use mobile device.",
  );
}

/**
 * Change Level of Detail (LOD) for VR rendering
 * @param value - The LOD level ("high", "medium", "low")
 */
export function changeLOD(value: string): void {
  const indicator = document.querySelector(".lod-indicator");

  if (!indicator) return;

  const levels: Record<string, string> = {
    high: "RENDER_QUALITY: ULTRA_HD",
    medium: "RENDER_QUALITY: HIGH_PERF",
    low: "RENDER_QUALITY: MOBILE_OPT",
  };

  indicator.textContent = levels[value] || levels["medium"];
}
