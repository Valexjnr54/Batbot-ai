"use client";

import { useEffect, useRef, useState } from "react";
import { setupVideoPopup } from "./utils/particlesAndUI";
import "./loading.css";

export default function Loading() {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [count, setCount] = useState(8);
    const [show, setShow] = useState(true);

    useEffect(() => {
        // Initialize the video popup utility
        setupVideoPopup(8);
        if (!show) return;
        if (count === 0) {
            setShow(false);
            return;
        }
        const timer = setTimeout(() => setCount((c) => c - 1), 1000);
        return () => clearTimeout(timer);
    }, [count, show]);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setShow(false);
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, []);

    const handleSkip = () => setShow(false);

    if (!show) return null;

    return (
        <div className="video-popup-overlay">
            <div className="video-popup-container">
                <video className="popup-video" muted playsInline preload="auto" ref={videoRef} id="popup-video">
                    <source
                        src="/videos/WhatsApp Video 2026-02-02 at 5.57.27 PM.mp4"
                        type="video/mp4"
                    />
                    Your browser does not support the video tag.
                </video>
                <button className="skip-video-btn" id="skip-video-btn" onClick={handleSkip}>SKIP INTRO (ESC)</button>
                <div className="video-countdown" id="video-countdown">00:0{count}</div>
            </div>
        </div>
    );
}