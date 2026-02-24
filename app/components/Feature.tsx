"use client";

import "../globals.css"
import { toggleCommandCenter } from "../utils/commandCenter"

export default function Feature() {
    return (
        <section id="features">
      <h2 className="section-title reveal">Core Modules</h2>

      <div className="feature-grid">
        <div className="card reveal" onClick={() => toggleCommandCenter(true, 'fact')}>
          <i className="fas fa-search-location"></i>
          <h3>AI Fact-Checker</h3>
          <p>
            On site Enabled verification with Source of Truth grounding and
            citation layers.
          </p>
        </div>

        <div className="card reveal" onClick={() => toggleCommandCenter(true, 'avatar')}>
          <i className="fas fa-user-astronaut"></i>
          <h3>AI-Avatar Video</h3>
          <p>
            Hyper-localized content creation with region-specific voice nuances
            and perfectly synced AI presenters.
          </p>
        </div>

        <div className="card reveal" onClick={() => toggleCommandCenter(true, 'vr')}>
          <i className="fas fa-vr-cardboard"></i>
          <h3>Jagaban VR Legacy</h3>
          <p>
            Immersive WebXR experiences for virtual tours of key national
            infrastructure projects.
          </p>
        </div>

        <div className="card reveal" onClick={() => toggleCommandCenter(true, 'pu')}>
          <i className="fas fa-id-card"></i>
          <h3>PVC & PU Command</h3>
          <p>
            Instant Voter ID verification and precise Google Maps polling unit
            routing.
          </p>
        </div>
      </div>
        </section>
    );
}