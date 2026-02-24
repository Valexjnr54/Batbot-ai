import "../globals.css";
export default function Footer() {
    return (
        <footer>
            <div className="footer-logo-container">
                <img src="/images/logo (2).png" alt="BAT-BOT Logo" className="footer-logo-img" />
            </div>
            <p style={{fontSize: "1.1rem", color: "rgba(255, 255, 255, 0.8)"}}>
                © 2026 BAT-BOT Initiative. Developed and Powered by <a href="https://lyt24tech.com" style={{color: "var(--tech-cyan)", textDecoration: "none"}}>LYT24 TECHNOLOGIES</a>
            </p>
        </footer>
    );
}
        