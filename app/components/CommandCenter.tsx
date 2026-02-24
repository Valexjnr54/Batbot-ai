"use client";

import { useEffect, useState } from "react";
import { setupModalCloseOnClickOutside, switchCmdTab, toggleCommandCenter } from "../utils/modalManager";
import "../globals.css";
import { apiFactCheck, apiVerifyPVC, apiVoting, apiProjects, collectConversationHistory } from "../utils/apiHandlers";

export function CommandCenter() {
  const [categories, setCategories] = useState<{ id: string; name: string; emoji: string }[]>([]);

  useEffect(() => {
    setupModalCloseOnClickOutside();

    // Setup tab button click handlers
    const tabButtons = document.querySelectorAll(".cmd-nav-btn");
    tabButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const tabName = (e.currentTarget as HTMLElement).dataset.tab || "fact";
        switchCmdTab(tabName);
      });
    });

    // Setup close button
    const closeBtn = document.getElementById("cmd-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        toggleCommandCenter(false);
      });
    }

    // Setup Has Image toggle to show/hide file area and hide claim input
    const hasFileToggle = document.getElementById('fact-has-file-toggle') as HTMLInputElement | null;
    const factFileArea = document.getElementById('fact-file-area');
    const factClaimArea = document.getElementById('fact-claim-area');
    const onToggle = (e: Event) => {
      const t = e.target as HTMLInputElement;
      if (factFileArea) factFileArea.style.display = t.checked ? 'block' : 'none';
      if (factClaimArea) factClaimArea.style.display = t.checked ? 'none' : 'block';
    };
    if (hasFileToggle) {
      hasFileToggle.addEventListener('change', onToggle);
      // initialize visibility
      if (factFileArea) factFileArea.style.display = hasFileToggle.checked ? 'block' : 'none';
      if (factClaimArea) factClaimArea.style.display = hasFileToggle.checked ? 'none' : 'block';
    }

    // Fetch categories for Projects tab
    const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    fetch(`${BASE_URL}/projects/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});

    return () => {
      tabButtons.forEach((btn) => {
        btn.removeEventListener("click", () => {});
      });
      if (closeBtn) {
        closeBtn.removeEventListener("click", () => {});
      }
      if (hasFileToggle) {
        hasFileToggle.removeEventListener('change', onToggle);
      }
    };
  }, []);

  return (
    <>
      {/* Command Center Modal */}
          {/* <div id="central-command" className="command-center-modal"> */}
        <div id="central-command" className="command-overlay">
            <div className="command-box">
                <div className="cmd-header">
                <div className="cmd-title">
                    BAT-BOT <span style={{color: "#fff"}}>///</span> COMMAND_CENTER
                </div>
                <button className="cmd-close" onClick={() => toggleCommandCenter(false)}>
                    <i className="fas fa-times"></i>
                </button>
                </div>

                <div className="cmd-body">
                <div className="cmd-sidebar">
                    <button className="cmd-nav-btn active" onClick={() => switchCmdTab("fact")}> 
                    <i className="fas fa-search-location"></i> Fact Check
                    </button>
                    <button className="cmd-nav-btn" onClick={() => switchCmdTab("pvc")}> 
                    <i className="fas fa-id-card"></i> Voting Info
                    </button>
                    <button className="cmd-nav-btn" onClick={() => switchCmdTab("voting") }>
                    <i className="fas fa-vote-yea"></i> PVC Verify
                    </button>
                    <button className="cmd-nav-btn" onClick={() => switchCmdTab("results") }>
                    <i className="fas fa-project-diagram"></i> Projects
                    </button>
                    <button className="cmd-nav-btn" onClick={() => switchCmdTab("vr")}> 
                    <i className="fas fa-vr-cardboard"></i> Legacy VR
                    </button>
                    <button className="cmd-nav-btn" onClick={() => switchCmdTab("avatar")}> 
                    <i className="fas fa-user-astronaut"></i> AI Avatar
                    </button>
                </div>

                <div className="cmd-content">
                    <div id="panel-fact" className="cmd-panel active">
                    <h3 style={{marginBottom: "1rem", color: "#fff"}}>
                        Source of Truth Engine
                    </h3>
                    <div className="cmd-input-group" style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                        <label className="cmd-label" style={{marginRight: '0.5rem'}}>Has File(Image/Video/Audio)</label>
                        <input type="checkbox" id="fact-has-file-toggle" className="cmd-input" style={{width: 'auto'}} />
                    </div>
                    <div id="fact-claim-area" className="cmd-input-group">
                        <label className="cmd-label">SEARCH QUERY / CLAIM</label>
                        <input
                        type="text"
                        id="api-fact-input"
                        className="cmd-input"
                        placeholder="e.g. 'What is the budget for the Blue Line rail?'"
                        />
                    </div>
                        <div id="fact-file-area" style={{display: 'none'}}>
                          <div className="cmd-input-group">
                            <label className="cmd-label">UPLOAD FILE (video/image/audio)</label>
                            <input
                              type="file"
                              id="api-fact-file"
                              className="cmd-input"
                              accept=".mp4,.mov,.webm,.jpg,.jpeg,.png,.gif,.webp,.bmp,.ogg,.mp3,.wav,.m4a,.aac"
                            />
                          </div>
                          <div className="cmd-input-group">
                            <label className="cmd-label">CAPTION</label>
                            <input type="text" id="api-fact-caption" className="cmd-input" placeholder="Short caption or question about the file" />
                          </div>
                        </div>
                    <button
                      className="cmd-btn"
                      id="btn-fact"
                      onClick={() => {
                        const history = collectConversationHistory(5);
                        const toggle = document.getElementById('fact-has-file-toggle') as HTMLInputElement | null;
                        const hasFile = !!(toggle && toggle.checked);
                        if (hasFile) {
                          const fileEl = document.getElementById('api-fact-file') as HTMLInputElement | null;
                          const captionEl = document.getElementById('api-fact-caption') as HTMLInputElement | null;
                          const file = fileEl?.files && fileEl.files.length > 0 ? fileEl.files[0] : null;
                          const caption = captionEl?.value?.trim() ?? "";
                          if (!file) {
                            alert('Please choose a file to upload');
                            return;
                          }
                          apiFactCheck(undefined, { conversation_history: history, file, fileName: file.name, caption });
                        } else {
                          const inputEl = document.getElementById('api-fact-input') as HTMLInputElement | null;
                          const claim = inputEl?.value?.trim() || undefined;
                          apiFactCheck(claim, { conversation_history: history });
                        }
                      }}
                    >
                        INITIATE SEARCH
                    </button>

                    <div id="res-fact" className="cmd-result">
                        <span style={{color: "#666"}}> Reading...</span>
                    </div>
                    </div>

                    <div id="panel-pvc" className="cmd-panel">
                    <h3 style={{marginBottom: "1rem", color: "#fff"}}>
                        Voting Information
                    </h3>

                      <div className="cmd-input-group">
                        <label className="cmd-label">Option</label>
                        <select id="api-pvc-option" className="cmd-input">
                        <option style={{color: "#000"}} value={'check'}>Check</option>
                        <option style={{color: "#000"}} value={'polling'}>Polling</option>
                        <option style={{color: "#000"}} value={'register'}>Register</option>

                        </select>
                    </div>
                    <button className="cmd-btn" id="btn-pvc-option" onClick={() => apiVoting()}>
                        GET INFO
                    </button>

                    <div id="res-voting" className="cmd-result">
                        <span style={{color: "#666"}}> Select an operation and click GET INFO</span>
                    </div>
                    </div>


                    {/* voting tab panel containing legacy VIN/form inputs */}
                    <div id="panel-voting" className="cmd-panel">
                      <h3 style={{marginBottom: "1rem", color: "#fff"}}>
                        Voter Verification & Routing
                      </h3>
                      <div className="cmd-input-group">
                        <label className="cmd-label">VOTER IDENTIFICATION NUMBER (VIN)</label>
                        <input
                          type="text"
                          id="api-pvc-input"
                          className="cmd-input"
                          placeholder="90F5 B221 **** ****"
                        />
                      </div>
                      <div className="cmd-input-group">
                        <label className="cmd-label">STATE (OPTIONAL)</label>
                        <select id="api-pvc-state" className="cmd-input">
                          <option style={{color: "#000"}}>Lagos</option>
                          <option style={{color: "#000"}}>FCT Abuja</option>
                          <option style={{color: "#000"}}>Kano</option>
                          <option style={{color: "#000"}}>Rivers</option>
                          <option style={{color: "#000"}}>Oyo</option>
                          <option style={{color: "#000"}}>Anambra</option>
                          <option style={{color: "#000"}}>Kaduna</option>
                          <option style={{color: "#000"}}>Enugu</option>
                          <option style={{color: "#000"}}>Delta</option>
                          <option style={{color: "#000"}}>Borno</option>
                          <option style={{color: "#000"}}>Ondo</option>
                          <option style={{color: "#000"}}>Ogun</option>
                        </select>
                      </div>
                      <button className="cmd-btn" id="btn-pvc" onClick={() => apiVerifyPVC()}>
                        VERIFY & LOCATE
                      </button>

                      <div id="res-pvc" className="cmd-result">
                        <span style={{color: "#666"}}>&gt; Awaiting VIN data...</span>
                      </div>
                    </div>

                    {/* Projects tab panel */}
                    <div id="panel-results" className="cmd-panel">
                      <h3 style={{marginBottom: "1rem", color: "#fff"}}>
                        Projects
                      </h3>
                      <div className="cmd-input-group">
                        <label className="cmd-label">Category</label>
                        <select id="api-projects-option" className="cmd-input">
                          {categories.length === 0 ? (
                            <option>Loading...</option>
                          ) : (
                            categories.map((cat) => (
                              <option key={cat.id} value={cat.id} style={{color: "#000"}}>
                                {cat.emoji} {cat.name}
                              </option>
                            ))
                          )}
                        </select>
                      </div>
                      <button className="cmd-btn" id="btn-projects" onClick={() => apiProjects()}>
                        GET PROJECT INFO
                      </button>
                      <div id="res-projects" className="cmd-result">
                        <span style={{color: '#666'}}> Select an operation and click GET INFO</span>
                      </div>
                    </div>

                    <div id="panel-vr" className="cmd-panel">
                    <h3 style={{marginBottom: "1rem", color: "#fff"}}>
                        Infrastructure VR Experience
                    </h3>
                    <div className="cmd-input-group">
                        <label className="cmd-label">SELECT PROJECT TO INSPECT</label>
                        <select id="api-vr-select" className="cmd-input">
                        <option value="bridge" style={{color: "#000"}}>2nd Niger Bridge (Asaba End)</option>
                        <option value="rail" style={{color: "#000"}}>Lagos Blue Line (Marina Stn)</option>
                        <option value="refinery" style={{color: "#000"}}>Dangote Refinery Access Road</option>
                        </select>
                    </div>
                    <div
                        className="vr-viewport"
                        style={{
                            height: "250px",
                            border: "1px solid #333",
                            position: "relative",
                            overflow: "hidden"
                        }}
                    >
                        <img
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/Latice_wireframe_sphere.svg/1024px-Latice_wireframe_sphere.svg.png"
                        style={{
                            opacity: 0.2,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover"
                        }}
                        />
                        <div
                        style={{
                            position: "absolute",
                            top: "50%",
                            left: "50%",
                            transform: "translate(-50%, -50%)",
                            textAlign: "center"
                        }}
                        >
                        <i className="fas fa-cube fa-3x" style={{color: "var(--tech-cyan)"}}></i><br />
                        <span
                            style={{fontSize: "0.8rem", marginTop: "10px", display: "block"}}
                            >PREVIEW MODE</span
                        >
                        </div>
                    </div>
                    <button
                        className="cmd-btn"
                        style={{marginTop: "1rem"}}
                        onClick={() => alert('Launching WebXR Session...')}
                    >
                        ENTER IMMERSIVE MODE (VR)
                    </button>
                    </div>

                    <div id="panel-avatar" className="cmd-panel">
                    <h3 style={{marginBottom: "1rem", color: "#fff"}}>
                        Generative AI Avatar
                    </h3>
                    <div className="cmd-input-group">
                        <label className="cmd-label">SCRIPT TEXT</label>
                        <textarea
                        id="api-avatar-text"
                        className="cmd-input"
                        rows={3}
                        placeholder="Type what the avatar should say..."
                        ></textarea>
                    </div>
                    <div className="cmd-input-group">
                        <label className="cmd-label">REGIONAL DIALECT</label>
                        <select className="cmd-input">
                        <option style={{color: "#000"}}>English (Neutral)</option>
                        <option style={{color: "#000"}}>Yoruba</option>
                        <option style={{color: "#000"}}>Hausa</option>
                        <option style={{color: "#000"}}> Igbo</option>
                        </select>
                    </div>
                    <button className="cmd-btn" id="btn-avatar" onClick={() => alert('Generating Avatar...')}>
                        RENDER VIDEO
                    </button>
                    <div id="res-avatar" className="cmd-result">
                        <span style={{color: "#666"}}> Render queue idle...</span>
                    </div>
                    </div>
                </div>
                </div>
            </div>
        </div>

      {/* Module Information Modal */}
      <div id="module-modal" className="module-modal">
        <div className="module-content">
          <button
            className="modal-close"
            onClick={() => {
              const { closeModule } = require("../utils/modalManager");
              closeModule();
            }}
          >
            <i className="fas fa-times"></i>
          </button>
          <h2 id="mod-title"></h2>
          <div id="mod-specs" className="specs-section"></div>
          <div id="mod-demo" className="demo-section"></div>
        </div>
      </div>
    </>
  );
}
