/**
 * Avatar Utilities
 * Handles avatar generation and accent selection
 */

/**
 * Generate AI avatar from text input
 */
export function generateAvatar(): void {
  const text = document.getElementById("avatarText") as HTMLInputElement;
  const preview = document.getElementById("avatarPreview");

  if (!text || !preview) return;

  const textValue = text.value.trim();
  if (!textValue) {
    preview.innerHTML =
      "<span style='color:#ff5555'>[ERROR]: Please enter text for AI avatar</span>";
    return;
  }

  preview.textContent =
    "[GENERATING AVATAR... Processing audio synthesis and lip-sync...]";

  setTimeout(() => {
    preview.innerHTML =
      "<span style='color:#00ffaa'>[SUCCESS]: AI Avatar generated! Ready for playback.</span>";
  }, 2000);
}

/**
 * Change avatar accent selection
 */
export function changeAccent(): void {
  const select = document.getElementById(
    "accentSelect",
  ) as HTMLSelectElement;
  const preview = document.getElementById("avatarPreview");

  if (!select || !preview) return;

  const selectedValue = select.value.split(":")[1]?.trim() || "Standard";
  preview.textContent = `[SELECTED ACCENT: ${selectedValue}]`;
}

/**
 * Display project information in alert
 * @param info - The project information to display
 */
export function showProjectInfo(info: string): void {
  alert("Project Info: " + info);
}
