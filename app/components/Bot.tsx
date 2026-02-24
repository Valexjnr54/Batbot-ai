"use client";

import { useState } from "react";
import { toggleBot } from "../utils/particlesAndUI";
import "../globals.css";

export function Bot() {
    const [isMenuActive, setIsMenuActive] = useState(false);

    const handleToggleBot = () => {
        setIsMenuActive(!isMenuActive);
    };

    return (
        <div className="bot-container">
            <div className={`bot-menu ${isMenuActive ? "active" : ""}`} id="botMenu">
                <a href="https://wa.me/+2347055555329" className="bot-link wa" target="_blank" rel="noopener noreferrer">
                    <i className="fab fa-whatsapp"></i> WhatsApp Bot
                </a>
                <a href="http://t.me/BolaAhmedTinubuBatBot" className="bot-link tg" target="_blank" rel="noopener noreferrer">
                    <i className="fab fa-telegram-plane"></i> Telegram Bot
                </a>
                <a href="https://www.twitter.com/YOUR_PROFILE" className="bot-link tw" target="_blank" rel="noopener noreferrer">
                    <i className="fab fa-twitter"></i> X Bot
                </a>
            </div>
            <div className="bot-trigger" onClick={handleToggleBot}>
                <i className="fas fa-robot" id="botIcon"></i>
            </div>
        </div>
    );
}