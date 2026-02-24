/**
 * Module Data Store
 * Contains data for all command center modules (Fact Checker, Avatar, VR, PVC)
 */

export interface ModuleInfo {
  title: string;
  specs: string;
  demo: string;
}

export const moduleData: Record<string, ModuleInfo> = {
  A: {
    title: "AI FACT-CHECKER (RAG)",
    specs: `
      > <strong>ENGINE:</strong> Hybrid Search (BM25 + Vector)<br>
      > <strong>THRESHOLD:</strong> < 0.85 triggers Human Review<br>
      > <strong>SESSION:</strong> Twilio/Gupshup State Mgmt<br>
      > <strong>DB:</strong> Pinecone "Source of Truth"
    `,
    demo: `
      <div style="margin-bottom:15px">
        <span class="mod-label">QUERY: "What is the 2024 Budget for Works?"</span>
        <div style="background:#000; padding:10px; border-radius:5px; margin-top:5px; font-family:'Share Tech Mono'; font-size:0.8rem;">
          Processing Semantic Match...<br>
          <span style="color:var(--tech-cyan)">>> Found: "Appropriation Act Vol 2"</span>
        </div>
      </div>
      <span class="mod-label">CONFIDENCE SCORE: 0.92</span>
      <div class="confidence-meter"><div class="confidence-fill" style="width:92%"></div></div>
      <div style="margin-top:10px; font-size:0.75rem; color:#aaa;">
        <i class="fas fa-check-circle" style="color:var(--primary-green)"></i> CITATION APPENDED
      </div>
    `,
  },
  B: {
    title: "AI-AVATAR GENERATOR",
    specs: `
      > <strong>VOICE:</strong> ElevenLabs Multilingual v2<br>
      > <strong>SYNC:</strong> HeyGen API (Lip-Sync)<br>
      > <strong>MIDDLEWARE:</strong> Node.js + Python<br>
      > <strong>SCALE:</strong> 100+ Concurrent Threads
    `,
    demo: `
      <div style="display:flex; gap:10px; margin-bottom:15px;">
        <div style="background:#222; width:50px; height:50px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:1px solid var(--tech-cyan);">
          <i class="fas fa-wave-square" style="color:var(--tech-cyan)"></i>
        </div>
        <div>
          <div style="font-size:0.8rem;">Synthesizing Audio...</div>
          <div style="font-size:0.7rem; color:#888;">Profile: <span style="color:#fff">Hausa Regional Accent</span></div>
        </div>
      </div>
      <div style="background:rgba(0,242,255,0.1); padding:8px; border-radius:4px; font-size:0.75rem; margin-top:10px;">
        <span style="color:var(--tech-cyan)">[PROCESS]</span> Translating GPT-4o Output...<br>
        <span style="color:var(--tech-cyan)">[PROCESS]</span> Generating Waveform...<br>
        <span style="color:var(--primary-green)">[COMPLETE]</span> Video Rendered.
      </div>
    `,
  },
  C: {
    title: "JAGABAN LEGACY VR",
    specs: `
      > <strong>FORMAT:</strong> glTF/GLB Compression<br>
      > <strong>LOD SYSTEM:</strong> Dynamic Poly Count<br>
      > <strong>INTERACTION:</strong> Three.js Raycasting<br>
      > <strong>PLATFORM:</strong> WebXR (Zero-Download)
    `,
    demo: `
      <div style="position:relative; height:100px; background: linear-gradient(45deg, #111, #222); border-radius:8px; overflow:hidden; border:1px solid #444;">
        <div style="position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); color:var(--tech-cyan);">
          <i class="fas fa-cube fa-2x fa-spin"></i>
        </div>
        <div style="position:absolute; bottom:5px; right:5px; font-size:0.6rem; background:black; padding:2px 5px;">LOD: HIGH</div>
      </div>
      <div style="margin-top:15px; display:flex; justify-content:space-between; font-size:0.8rem;">
        <span>Render Load:</span>
        <span style="color:var(--primary-green)">12ms (60 FPS)</span>
      </div>
      <div class="confidence-meter"><div class="confidence-fill" style="width:40%; background:var(--tech-cyan)"></div></div>
      <div style="font-size:0.7rem; color:#888; margin-top:5px;">Optimizing Geometry...</div>
    `,
  },
  D: {
    title: "PVC & PU COMMAND",
    specs: `
      > <strong>API:</strong> INEC Voter Verification<br>
      > <strong>MAPPING:</strong> Google Maps Platform<br>
      > <strong>GEO:</strong> Lat/Long Precision<br>
      > <strong>ANALYTICS:</strong> Ward Heatmaps
    `,
    demo: `
      <div style="margin-bottom:10px;">
        <span class="mod-label">INPUT: VIN / LAST NAME</span>
        <div style="border:1px solid #444; background:#111; padding:8px; color:#fff; font-family:'Share Tech Mono'; font-size:0.9rem;">
          90F5 B221 **** ****
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px;">
        <div style="font-size:0.8rem;">
          PU: <span style="color:var(--tech-cyan)">024 (Lagos Mainland)</span>
        </div>
        <button style="background:var(--primary-green); border:none; color:#fff; padding:5px 10px; font-size:0.7rem; border-radius:3px; cursor:pointer;">
          <i class="fas fa-location-arrow"></i> NAVIGATE
        </button>
      </div>
      <div class="pvc-map-mock">
        [MAP API PREVIEW]
      </div>
    `,
  },
};
