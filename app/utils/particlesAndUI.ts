/**
 * Particles and UI Utilities
 * Handles particles.js initialization, video popups, and bot menu interactions
 */

/**
 * Initialize particles.js background animation
 * @param containerId - The ID of the container element for particles
 */
export function initializeParticles(containerId: string = "particles-js"): void {
  if (typeof (window as any).particlesJS === "undefined") {
    console.error("particles.js library not loaded");
    return;
  }

  (window as any).particlesJS(containerId, {
    particles: {
      number: { value: 80, density: { enable: true, value_area: 800 } },
      color: { value: "#00f2ff" },
      shape: { type: "circle" },
      opacity: { value: 0.3, random: true },
      size: { value: 3, random: true },
      line_linked: {
        enable: true,
        distance: 150,
        color: "#00f2ff",
        opacity: 0.1,
        width: 1,
      },
      move: {
        enable: true,
        speed: 2,
        direction: "none",
        random: true,
        straight: false,
        out_mode: "out",
        bounce: false,
      },
    },
    interactivity: {
      detect_on: "canvas",
      events: {
        onhover: { enable: true, mode: "repulse" },
        onclick: { enable: true, mode: "push" },
      },
    },
    retina_detect: true,
  });
}

/**
 * Setup video popup with countdown timer
 * @param videoDuration - Duration of the video in seconds (default: 8)
 */
export function setupVideoPopup(videoDuration: number = 8): void {
  const videoPopupOverlay = document.getElementById("video-popup-overlay");
  const popupVideo = document.getElementById("popup-video") as HTMLVideoElement;
  const skipVideoBtn = document.getElementById("skip-video-btn");
  const videoCountdown = document.getElementById("video-countdown");

  if (!videoPopupOverlay || !popupVideo || !skipVideoBtn || !videoCountdown) {
    console.warn("Video popup elements not found");
    return;
  }

  let countdownInterval: NodeJS.Timeout;
  let timeLeft = videoDuration;

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }

  function startCountdown(): void {
    if (!videoCountdown) return;
    
    videoCountdown.textContent = formatTime(timeLeft);

    countdownInterval = setInterval(() => {
      timeLeft--;
      if (videoCountdown) {
        videoCountdown.textContent = formatTime(timeLeft);
      }

      if (timeLeft <= 0) {
        clearInterval(countdownInterval);
        hideVideoPopup();
      }
    }, 1000);
  }

  function hideVideoPopup(): void {
    if (!videoPopupOverlay) return;
    
    videoPopupOverlay.classList.add("hidden");
    popupVideo.pause();
    clearInterval(countdownInterval);

    setTimeout(() => {
      if (videoPopupOverlay) {
        videoPopupOverlay.style.display = "none";
      }
    }, 1000);
  }

  skipVideoBtn.addEventListener("click", hideVideoPopup);

  document.addEventListener("keydown", function (e) {
    if (
      e.key === "Escape" &&
      !videoPopupOverlay.classList.contains("hidden")
    ) {
      hideVideoPopup();
    }
  });

  popupVideo.addEventListener("canplay", function () {
    startCountdown();
    popupVideo.play().catch((e) => {
      console.log("Auto-play prevented, showing skip button");
    });
  });

  popupVideo.addEventListener("ended", hideVideoPopup);

  setTimeout(hideVideoPopup, (videoDuration + 1) * 1000);
}

/**
 * Toggle bot menu visibility
 */
export function toggleBot(): void {
  const menu = document.getElementById("botMenu");
  if (menu) {
    menu.classList.toggle("active");
  }
}
