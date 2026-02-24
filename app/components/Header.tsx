"use client";

import "../globals.css";
import { toggleCommandCenter } from "../utils/modalManager";
import { TypingText } from "./TypingText";

export function Header() {
    return (
        <header>
            <div className="hero-content">
                <TypingText />
                <p
                    style={{
                        fontFamily: '"Share Tech Mono"',
                        color: "var(--tech-cyan)",
                        letterSpacing: "3px",
                        fontSize: "1.2rem",
                        marginBottom: "2rem",
            textShadow: "0 0 15px rgba(0, 242, 255, 0.5)",
          }}
                >
                    Nigeria's AI-Powered Governance Companion
                </p>

    
                <button onClick={() => toggleCommandCenter(true, 'fact')} className="btn">
                    INITIALIZE SYSTEM
                </button>
                <h2 style={{
        fontFamily: '"Share Tech Mono"',
        color: "#fff",
        marginTop: "2.5rem",
        letterSpacing: "4px",
        fontSize: "1.8rem",
        textShadow: "0 0 20px var(--tech-cyan)",
        textTransform: "uppercase",
      }}>
                    BOLA AHMED TINUBU AI BOT
                </h2>
            </div>
        </header>
    );
}