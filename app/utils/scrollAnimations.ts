/**
 * Scroll and Animation Utilities
 * Handles scroll events, parallax effects, and reveal animations
 */

/**
 * Initialize scroll-based theme switching
 * Toggles dark mode and parallax effects on scroll
 */
export function initializeScrollEffects(): void {
  window.addEventListener("scroll", () => {
    const scrollPos = window.scrollY;
    const body = document.body;
    const nav = document.getElementById("navbar");

    // Dark mode toggle at scroll threshold
    if (scrollPos > 400) {
      body.classList.add("dark-mode");
      if (nav) nav.classList.add("scrolled");
    } else {
      body.classList.remove("dark-mode");
      if (nav) nav.classList.remove("scrolled");
    }

    // Parallax effect for orbs
    const orbs = document.querySelectorAll(".orb");
    orbs.forEach((orb) => {
      (orb as HTMLElement).style.transform = `translateY(${scrollPos * 0.05}px)`;
    });
  });
}

/**
 * Initialize intersection observer for reveal animations
 */
export function initializeRevealAnimation(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
        }
      });
    },
    { threshold: 0.1 },
  );

  document
    .querySelectorAll(".reveal")
    .forEach((el) => observer.observe(el));
}

/**
 * Initialize typing animation for hero text
 * @param elementSelector - CSS selector for the text element
 * @param text - The text to type
 * @param speed - Typing speed in milliseconds (default: 100)
 * @param delay - Initial delay before starting (default: 1000)
 */
export function initializeTypeWriter(
  elementSelector: string,
  text: string,
  speed: number = 100,
  delay: number = 1000,
): void {
  const element = document.querySelector(elementSelector) as HTMLElement;
  if (!element) return;

  let i = 0;

  function typeWriter(): void {
    if (i < text.length) {
      element.textContent = text.substring(0, i + 1);
      i++;
      setTimeout(typeWriter, speed);
    }
  }

  setTimeout(typeWriter, delay);
}
