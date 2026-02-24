/**
 * Modal Management Utilities
 * Handles opening/closing and tab switching for Command Center modal
 */

/**
 * Toggle the Command Center modal visibility
 * @param show - Whether to show or hide the modal
 * @param defaultTab - The default tab to open when showing the modal (default: "fact")
 */
export function toggleCommandCenter(show: boolean, defaultTab: string = "fact"): void {
  const modal = document.getElementById("central-command");
  if (modal) {
    if (show) {
      modal.classList.add("active");
      // Ensure overlay inside modal is also active for consistent styling
      const overlay = modal.querySelector(".cmd-overlay");
      if (overlay) overlay.classList.add("active");
      // Prevent background scrolling while modal is open
      try {
        document.body.style.overflow = "hidden";
      } catch (e) {}
      switchCmdTab(defaultTab);
    } else {
      modal.classList.remove("active");
      const overlay = modal.querySelector(".cmd-overlay");
      if (overlay) overlay.classList.remove("active");
      try {
        document.body.style.overflow = "";
      } catch (e) {}
    }
  }
}

/**
 * Switch the active tab in the Command Center
 * @param tabName - The name of the tab to switch to ("fact", "pvc", "vr", "avatar")
 */
export function switchCmdTab(tabName: string): void {
  // Update Sidebar Buttons
  document
    .querySelectorAll(".cmd-nav-btn")
    .forEach((btn) => btn.classList.remove("active"));

  // Map tab names to button indices
  // the order must match the sidebar button markup in CommandCenter.tsx
  const map: Record<string, number> = { fact: 0, pvc: 1, voting: 2, vr: 3, avatar: 4 };
  const buttons = document.querySelectorAll(".cmd-nav-btn");
  if (map[tabName] !== undefined && buttons[map[tabName]]) {
    buttons[map[tabName]].classList.add("active");
  }

  // Update Panels
  document
    .querySelectorAll(".cmd-panel")
    .forEach((panel) => panel.classList.remove("active"));

  const panel = document.getElementById(`panel-${tabName}`);
  if (panel) {
    panel.classList.add("active");
  }
}

/**
 * Open a module modal with specific content
 * @param moduleId - The ID of the module to open ("A", "B", "C", "D")
 * @param moduleData - The data object containing module information
 */
export function openModule(
  moduleId: string,
  moduleData: Record<string, any>,
): void {
  const modal = document.getElementById("module-modal");
  const title = document.getElementById("mod-title");
  const specs = document.getElementById("mod-specs");
  const demo = document.getElementById("mod-demo");

  if (modal && title && specs && demo && moduleData[moduleId]) {
    const data = moduleData[moduleId];
    title.innerHTML = data.title;
    specs.innerHTML = data.specs;
    demo.innerHTML = data.demo;
    modal.classList.add("active");
  }
}

/**
 * Close the module modal
 */
export function closeModule(): void {
  const modal = document.getElementById("module-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

/**
 * Setup click-outside modal closing
 */
let __modal_close_listener_attached = false;

export function setupModalCloseOnClickOutside(): void {
  if (__modal_close_listener_attached) return;
  __modal_close_listener_attached = true;

  window.addEventListener("click", (event) => {
    // Close module modal when clicking its backdrop
    const moduleModal = document.getElementById("module-modal");
    if (moduleModal && event.target === moduleModal) {
      closeModule();
      return;
    }

    // Close command center when clicking its overlay/backdrop
    const cmdModal = document.getElementById("central-command");
    const target = event.target as HTMLElement | null;
    if (cmdModal) {
      const overlay = cmdModal.querySelector(".cmd-overlay");
      if (target && (target === cmdModal || target === overlay)) {
        toggleCommandCenter(false);
      }
    }
  });
}
