"use client";

import { useEffect } from "react";
import {
  initializeScrollEffects,
  initializeRevealAnimation,
  initializeTypeWriter,
} from "../utils/scrollAnimations";

/**
 * Initializes all scroll-based effects and animations for the page
 */
export function InitializeEffects() {
  useEffect(() => {
    // Initialize scroll effects (dark mode toggle + parallax)
    initializeScrollEffects();

    // Initialize reveal animations for elements
    initializeRevealAnimation();

    // Initialize typing text animation (if needed as fallback)
    // initializeTypeWriter(".typing-text", "BAT-BOT", 100, 1000);
  }, []);

  return null; // This component doesn't render anything
}
