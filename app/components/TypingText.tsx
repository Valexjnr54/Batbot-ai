"use client";

import { useEffect, useState } from "react";

export function TypingText() {
    const [displayedText, setDisplayedText] = useState("");
    const text = "BAT-BOT";

    useEffect(() => {
        let i = 0;
        const timer = setTimeout(() => {
            const typeInterval = setInterval(() => {
                if (i < text.length) {
                    setDisplayedText(text.substring(0, i + 1));
                    i++;
                } else {
                    clearInterval(typeInterval);
                }
            }, 100);

            return () => clearInterval(typeInterval);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

    return <span className="typing-text">{displayedText}</span>;
}
