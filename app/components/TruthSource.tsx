import "../globals.css"
export default function TruthSource() {
    return (
        <section id="about">
      <h2 className="section-title reveal">BAT Source of Truth</h2>
      <div className="reveal">
        <p
          style={{
            maxWidth: "800px",
            fontSize: "1.3rem",
            lineHeight: 1.8,
            margin: "0 auto"
          }}

        >
          The official
          <span style={{color: "var(--tech-cyan)", fontWeight: 600}}>Source of Truth</span>
          for national progress. Verify supporters, track infrastructure
          projects, and counter misinformation.
        </p>
      </div>
    </section>
    );
}