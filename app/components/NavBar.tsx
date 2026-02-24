export default function NavBar() {
  return (
    <nav id="navbar">
      <div className="logo">
        <img src="/images/logo (2).png" alt="BAT-BOT Logo" className="nav-icon" />
        <div>BAT-<span>BOT</span></div>
      </div>
      <div
        style={{
          color: "var(--tech-cyan)",
          fontFamily: '"Share Tech Mono"',
          fontSize: "0.9rem",
          letterSpacing: "1px",
          textShadow: "0 0 10px rgba(0, 242, 255, 0.3)",
        }}
      >
        <span style={{ animation: "statusPulse 2s infinite" }}>●</span> SYSTEM_STATUS:
        ONLINE
      </div>
    </nav>
  );
}