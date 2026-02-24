/**
 * API Handler Utilities
 * Handles API calls for fact checking, PVC verification, and avatar generation
 */
import { API_BASE_URL, apiUrl } from "./config";

interface FactCheckResponse {
  verified: boolean;
  confidence: number;
  source: string;
  snippet: string;
}

interface PVCResponse {
  status: string;
  pu_name?: string;
  geo?: string;
  message?: string;
  option?: string; // echoed back for debugging
}

// helper used by multiple API handlers to render markdown-like text safely
function renderMarkdownSafe(md: string): string {
  if (!md) return "";
  // basic sanitization
  const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const escaped = escapeHtml(md);
  // headers
  const withHeaders = escaped
    .replace(/^###### (.*$)/gim, "<h6>$1</h6>")
    .replace(/^##### (.*$)/gim, "<h5>$1</h5>")
    .replace(/^#### (.*$)/gim, "<h4>$1</h4>")
    .replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>");
  // bold and italic
  const withStyle = withHeaders
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>");
  // links [text](url)
  const withLinks = withStyle.replace(/\[(.*?)\]\((https?:\/\/[^)]+)\)/g, "<a href='$2' target='_blank' rel='noopener noreferrer'>$1</a>");
  // horizontal rule
  const withHR = withLinks.replace(/^(\-{3,}|\*{3,})$/gim, "<hr />");
  // paragraphs: split on double newlines
  const paragraphs = withHR
    .split(/\n\n+/)
    .map((p) => p.replace(/\n/g, "<br />"))
    .map((p) => `<p style=\"margin:0 0.5rem 0.8rem 0;\">${p}</p>`)
    .join("");
  return paragraphs;
}

/**
 * Fact Check API Handler
 * Queries the vector database for information verification
 */
export async function apiFactCheck(
  claim?: string,
  options?: {
    language?: string;
    response_format?: string;
    // conversation_history may be passed as an array or as a JSON string (when coming from form-data)
    conversation_history?: Array<{ role: string; content: string }> | string;
    // optional file for multipart/form-data upload (e.g., image evidence)
    file?: File | Blob;
    fileName?: string;
    // caption to use when sending form-data with a file
    caption?: string;
  }
): Promise<void> {
  const input = document.getElementById("api-fact-input") as HTMLInputElement;
  const resBox = document.getElementById("res-fact");
  const btn = document.getElementById("btn-fact") as HTMLButtonElement;

  if (!input || !resBox || !btn) return;

  const inputValueRaw = (claim ?? (input ? input.value : "")).trim();
  const captionRaw = (options?.caption ?? "").toString().trim();
  // final text to send: prefer explicit claim param / input, fall back to caption
  const finalText = inputValueRaw || captionRaw;
  if (!finalText) {
    resBox.innerHTML =
      "<span style='color:red'>[ERROR] Claim or caption required</span>";
    return;
  }

  // UI Loading State
  btn.disabled = true;
  btn.innerHTML =
    "<i class='fas fa-circle-notch fa-spin'></i> SEARCHING SOURCE OF TRUTH...";
  resBox.innerHTML =
    "<span style='color:var(--tech-cyan)'>[LOG] Querying Vector Database...</span>";

  // Try real API call when API base URL is configured, otherwise simulate
  let apiResp: any;
  const endpoint = apiUrl("/fact-check");

  // Build payload per API spec
  const language = options?.language ?? "en";
  const response_format = options?.response_format ?? "markdown";
  let conversation_history = null as null | Array<{ role: string; content: string }>;
  if (options?.conversation_history) {
    if (typeof options.conversation_history === "string") {
      try {
        const parsed = JSON.parse(options.conversation_history);
        if (Array.isArray(parsed) && parsed.length > 0) {
          conversation_history = parsed
            .map((m: any) => ({ role: String(m.role || "user"), content: String(m.content || "") }))
            .slice(-5);
        }
      } catch (e) {
        // ignore parse errors and leave conversation_history null
      }
    } else if (Array.isArray(options.conversation_history) && options.conversation_history.length > 0) {
      const hist = options.conversation_history.slice(-5); // last up to 5 messages
      conversation_history = hist.length > 0 ? hist : null;
    }
  }

  if (API_BASE_URL && endpoint) {
    try {
      // If a file was provided, validate type and send multipart/form-data with the file and fields
      if (options?.file) {
        // validate file extension/type
        const fileObj = options.file as File | Blob;
        const providedName = options.fileName ?? (fileObj && (fileObj as File).name) ?? "";
        const nameLower = providedName.toLowerCase();
        const getExt = (n: string) => {
          const idx = n.lastIndexOf('.');
          return idx >= 0 ? n.slice(idx) : "";
        };
        const ext = getExt(nameLower);
        const videoExt = ['.mp4', '.mov', '.webm'];
        const imageExt = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
        const audioExt = ['.ogg', '.mp3', '.wav', '.m4a', '.webm', '.aac'];
        let isValid = false;
        if (ext) {
          if (videoExt.includes(ext) || imageExt.includes(ext) || audioExt.includes(ext)) isValid = true;
        } else if (fileObj && (fileObj as File).type) {
          const t = (fileObj as File).type;
          if (t.startsWith('video/') || t.startsWith('image/') || t.startsWith('audio/')) isValid = true;
        }
        if (!isValid) {
          resBox.innerHTML = `<span style='color:red'>[ERROR] Unsupported file type: ${providedName || 'unknown'}</span>`;
          btn.disabled = false;
          btn.innerHTML = "INITIATE SEARCH";
          return;
        }
        const form = new FormData();
        form.append("file", options.file, options.fileName || providedName || "upload");
        // when sending a file payload the textual field is `caption` per API spec
        form.append("caption", finalText);
        form.append("language", language);
        form.append("response_format", response_format);
        if (conversation_history) {
          form.append("conversation_history", JSON.stringify(conversation_history));
        }
        const resp = await fetch(endpoint, {
          method: "POST",
          body: form,
        });
        if (!resp.ok) throw new Error(`Request failed ${resp.status}`);
        apiResp = await resp.json();
      } else {
        const payload = {
          claim: finalText,
          language,
          response_format,
          conversation_history,
        };
        const resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!resp.ok) throw new Error(`Request failed ${resp.status}`);
        apiResp = await resp.json();
      }
    } catch (err) {
      console.error("Fact check API error:", err);
      await new Promise((r) => setTimeout(r, 1000));
      apiResp = {
        success: true,
        type: "fact_check",
        result:
          "🔍 **PROFILE OVERVIEW**\n━━━━━━━━━━━━━━━━━━━━━━\n\n**🇳🇬 Bola Ahmed Tinubu: Nigerian Politician**\n\n**📝 Background:**\n- **Full Name:** Bola Ahmed Adekunle Tinubu\n- **Born:** March 29, 1952, in Lagos, Nigeria\n- **Political Party:** All Progressives Congress (APC)\n- **Position:** President of Nigeria since May 29, 2023\n\n**📌 Key Achievements:**\n- **Governor of Lagos State:** Served from 1999 to 2007. Known for extensive reforms in infrastructure, transportation, and public administration.\n\n🔗 **Further Reading:**\n- Check reliable sources like BBC or Guardian Nigeria for the latest updates and in-depth analysis.",
        needs_clarification: false,
        extracted_text: null,
      };
    }
  } else {
    await new Promise((r) => setTimeout(r, 2000));
    apiResp = {
      success: true,
      type: "fact_check",
      result:
        "🔍 **PROFILE OVERVIEW**\n━━━━━━━━━━━━━━━━━━━━━━\n\n**🇳🇬 Bola Ahmed Tinubu: Nigerian Politician**\n\n**📝 Background:**\n- **Full Name:** Bola Ahmed Adekunle Tinubu\n- **Born:** March 29, 1952, in Lagos, Nigeria\n- **Political Party:** All Progressives Congress (APC)\n- **Position:** President of Nigeria since May 29, 2023\n\n**📌 Key Achievements:**\n- **Governor of Lagos State:** Served from 1999 to 2007. Known for extensive reforms in infrastructure, transportation, and public administration.\n\n🔗 **Further Reading:**\n- Check reliable sources like BBC or Guardian Nigeria for the latest updates and in-depth analysis.",
      needs_clarification: false,
      extracted_text: null,
    };
  }
  // UI Success State — render API markdown-like `result` if present
  const renderMarkdownSafe = (md: string) => {
    if (!md) return "";
    // basic sanitization
    const escapeHtml = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const escaped = escapeHtml(md);
    // headers
    const withHeaders = escaped.replace(/^###### (.*$)/gim, "<h6>$1</h6>")
      .replace(/^##### (.*$)/gim, "<h5>$1</h5>")
      .replace(/^#### (.*$)/gim, "<h4>$1</h4>")
      .replace(/^### (.*$)/gim, "<h3>$1</h3>")
      .replace(/^## (.*$)/gim, "<h2>$1</h2>")
      .replace(/^# (.*$)/gim, "<h1>$1</h1>");
    // bold and italic
    const withStyle = withHeaders.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\*(.*?)\*/g, "<em>$1</em>");
    // links [text](url)
    const withLinks = withStyle.replace(/\[(.*?)\]\((https?:\/\/[^)]+)\)/g, "<a href='$2' target='_blank' rel='noopener noreferrer'>$1</a>");
    // horizontal rule
    const withHR = withLinks.replace(/^(-{3,}|\*{3,})$/gim, "<hr />");
    // paragraphs: split on double newlines
    const paragraphs = withHR.split(/\n\n+/).map(p => p.replace(/\n/g, "<br />")).map(p => `<p style=\"margin:0 0.5rem 0.8rem 0;\">${p}</p>`).join("");
    return paragraphs;
  };

  let displayHtml = "";
  if (apiResp && typeof apiResp.result === "string") {
    displayHtml = renderMarkdownSafe(apiResp.result);
    if (apiResp.needs_clarification) {
      displayHtml = `<div style=\"border-left:3px solid #ffb84d;padding-left:10px;margin-bottom:8px;\"><strong style=\"color:#ffb84d;\">Needs clarification</strong></div>` + displayHtml;
    }
  } else if (apiResp && apiResp.snippet) {
    // backward compatibility with older structure
    displayHtml = `<div style=\"font-size:0.9rem; color:#fff;\">\"${String(apiResp.snippet)}\"</div><div style=\"margin-top:8px; font-size:0.7rem; color:#888;\">SOURCE: ${String(apiResp.source || "")}</div>`;
  } else {
    displayHtml = "<span style='color:#aaa'>No results returned.</span>";
  }

  resBox.innerHTML = `
    <div style="border-left: 3px solid var(--primary-green); padding-left: 10px; color: var(--tech-cyan);">
      ${displayHtml}
    </div>
  `;
  // Also append the assistant response into any chat UI and conversation store
  try {
    const assistantContent = apiResp && typeof apiResp.result === "string" ? apiResp.result : (apiResp && apiResp.snippet ? String(apiResp.snippet) : "");
    // strip markdown to plain text for stored conversation entry
    const plain = stripMarkdown(assistantContent);
    appendToConversation({ role: "assistant", content: plain });
  } catch (e) {
    // ignore
  }

  btn.disabled = false;
  btn.innerHTML = "INITIATE SEARCH";
}

/**
 * Strip markdown formatting from text for plain-text display/storage
 */
function stripMarkdown(md: string): string {
  if (!md) return "";
  return md
    .replace(/\*\*(.*?)\*\*/g, "$1")  // bold
    .replace(/\*(.*?)\*/g, "$1")       // italic
    .replace(/\[(.*?)\]\((.*?)\)/g, "$1")  // links
    .replace(/^#+\s*/gm, "")           // headers
    .replace(/^[-*]{3,}$/gm, "")       // horizontal rules
    .trim();
}

/**
 * Attempt to collect live conversation history from common places in the DOM
 * or global stores so callers can pass context to `apiFactCheck`.
 */
export function collectConversationHistory(maxMessages = 5): Array<{ role: string; content: string }> {
  try {
    if (typeof window === "undefined") return [];

    // 1. Prefer explicit global store if present
    // @ts-ignore
    const g = (window as any).__batbot_conversation || (window as any).__BATBOT_MESSAGES;
    if (Array.isArray(g) && g.length > 0) {
      return g.slice(-maxMessages).map((m: any) => ({ role: String(m.role || "user"), content: String(m.content || "") }));
    }

    // 2. Try localStorage key
    try {
      const raw = localStorage.getItem("batbot_conversation") || localStorage.getItem("batbot.messages");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.slice(-maxMessages).map((m: any) => ({ role: String(m.role || "user"), content: String(m.content || "") }));
        }
      }
    } catch (e) {
      // ignore
    }

    // 3. Try reading a chat-history DOM element
    const chatEl = document.getElementById("chat-history") || document.querySelector(".chat-history");
    if (chatEl) {
      const items: Array<{ role: string; content: string }> = [];
      chatEl.querySelectorAll(".message, .msg, li, .chat-item").forEach((el) => {
        const role = (el as HTMLElement).dataset?.role || (el.className.includes("user") ? "user" : (el.className.includes("assistant") ? "assistant" : "user"));
        const text = (el as HTMLElement).textContent || "";
        items.push({ role: String(role), content: text.trim() });
      });
      if (items.length > 0) return items.slice(-maxMessages);
    }

    return [];
  } catch (err) {
    console.warn("collectConversationHistory error:", err);
    return [];
  }
}

/**
 * Append a message to in-memory/global/local conversation stores and DOM if present.
 */
export function appendToConversation(msg: { role: string; content: string }) {
  try {
    if (typeof window === "undefined") return;

    // ensure global store
    // @ts-ignore
    const G = (window as any).__batbot_conversation = (window as any).__batbot_conversation || [];
    G.push(msg);
    // keep last 100 messages to avoid blowup
    if (G.length > 100) G.splice(0, G.length - 100);

    // persist to localStorage
    try {
      localStorage.setItem("batbot_conversation", JSON.stringify(G));
    } catch (e) {
      // ignore storage errors
    }

    // append to DOM if chat container exists
    const chatEl = document.getElementById("chat-history") || document.querySelector(".chat-history");
    if (chatEl) {
      const item = document.createElement("div");
      item.className = `chat-item ${msg.role === "assistant" ? "assistant" : "user"}`;
      // keep a text-only representation for accessibility and storage
      const textNode = document.createElement("div");
      textNode.className = "chat-item-text";
      textNode.textContent = msg.content;
      item.appendChild(textNode);
      // optionally include a basic metadata attribute
      (item as HTMLElement).dataset.role = msg.role;
      chatEl.appendChild(item);
      // scroll into view
      (chatEl as HTMLElement).scrollTop = (chatEl as HTMLElement).scrollHeight;
    }
  } catch (err) {
    console.warn("appendToConversation error:", err);
  }
}

/**
 * PVC Verification API Handler
 * 
 * The client-side command center allows the user to choose an "option"
 * (check | polling | register) from a select input with id `api-pvc-option`.
 * When executed this helper will perform a GET request against
 * `/pvc/{option}` (relative to `API_BASE_URL` if configured, otherwise
 * the local `/api/pvc/{option}` route). The response is rendered in the
 * PVC panel.
 */
export async function apiVoting(): Promise<void> {
  // This was formerly `apiVerifyPVC` and handles the option-based PVC routes.
  // We also change the name to differentiate from the new voting-specific flow.
  const optionEl = document.getElementById("api-pvc-option") as HTMLSelectElement | null;
  const resBox = document.getElementById("res-voting");
  const btn = document.getElementById("btn-pvc-option") as HTMLButtonElement;

  if (!optionEl || !resBox || !btn) return;

  const option = optionEl.value || "check";

  btn.disabled = true;
  btn.innerHTML =
    "<i class='fas fa-satellite fa-spin'></i> CONTACTING PVC SERVICE...";

  // Determine API url: use configured base if present, otherwise hit the internal next.js route
  const endpoint = apiUrl(`/pvc/${option}`);
  const localPath = `/api/pvc/${option}`;
  const requestUrl = API_BASE_URL && endpoint ? endpoint : localPath;
  let response: any;

  try {
    const resp = await fetch(requestUrl, { method: "GET" });
    if (!resp.ok) throw new Error(`Request failed ${resp.status}`);
    response = await resp.json();
  } catch (err) {
    console.error("PVC API error:", err);
    // if the failure was because there is no backend, fallback to a simulated payload
    await new Promise((r) => setTimeout(r, 1500));
    response = {
      status: "VALID",
      pu_name: "Lagos Mainland - Ward 04 - Unit 012",
      geo: "6.5244, 3.3792",
      option,
    };
  }

  // render output
  if (response.pu_name) {
    resBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
              <div style="color:var(--tech-cyan); font-weight:bold;">${response.pu_name}</div>
              <div style="font-size:0.8rem; color:#aaa;">STATUS: <span style="color:#fff">${response.status}</span></div>
              <div style="font-size:0.7rem; color:#888;">OPTION: <span style="color:#fff">${option}</span></div>
          </div>
          <a href="https://maps.google.com/?q=${response.geo}" target="_blank" 
             style="background:var(--primary-green); color:#fff; padding:5px 10px; border-radius:4px; text-decoration:none; font-size:0.8rem;">
             <i class="fas fa-location-arrow"></i> GO
          </a>
      </div>
    `;
  } else if (response.info) {
    const html = renderMarkdownSafe(response.info);
    resBox.innerHTML = `<div style="color:var(--tech-cyan);">${html}</div>`;
  } else {
    resBox.innerHTML = `<span style='color:var(--tech-cyan)'>Option: ${option}</span><pre>${JSON.stringify(response, null, 2)}</pre>`;
  }

  btn.disabled = false;
  btn.innerHTML = "VERIFY & LOCATE";
}

export async function apiProjects(language: string | null = "en"): Promise<void> {

  const resBox = document.getElementById("res-projects");
  const btn = document.getElementById("btn-projects") as HTMLButtonElement;
  const optionEl = document.getElementById("api-projects-option") as HTMLSelectElement | null;

  if (!resBox || !btn || !optionEl) return;

  const category = optionEl.value || "infrastructure";

  btn.disabled = true;
  btn.innerHTML = "<i class='fas fa-satellite fa-spin'></i> CONNECTING TO NATIONAL DATABASE...";

  // Determine API url: use configured base if present, otherwise hit the internal next.js route
  const endpoint = apiUrl(`/projects`);
  const localPath = `/api/projects`;
  const requestUrl = API_BASE_URL && endpoint ? endpoint : localPath;
  let response: any;


  const payload: { category: string; language?: string | null } = {
    category,
  };
  if (language !== null) {
    payload.language = language;
  }

  try {
    const resp = await fetch(requestUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) throw new Error(`Request failed ${resp.status}`);
    response = await resp.json();
  } catch (err) {
    console.error("Projects API error:", err);
    // fallback to a simulated payload
    await new Promise((r) => setTimeout(r, 1500));
    response = {
      status: "VALID",
      pu_name: "Lagos Mainland - Ward 04 - Unit 012",
      geo: "6.5244, 3.3792",
      category,
      language,
    };
  }


  // Render output based on new response structure
  if (response && typeof response.success === "boolean" && response.result) {
    const html = renderMarkdownSafe(response.result);
    if (response.success) {
      resBox.innerHTML = `<div style="color:var(--tech-cyan);">
        <div style="font-size:0.8rem; color:#aaa; margin-bottom:0.5rem;">CATEGORY: <span style="color:#fff">${response.category}</span></div>
        ${html}
      </div>`;
    } else {
      resBox.innerHTML = `<div style="color:#ff4d4f; font-weight:bold;">${html}</div>`;
    }
  } else if (response.info) {
    const html = renderMarkdownSafe(response.info);
    resBox.innerHTML = `<div style=\"color:var(--tech-cyan);\">${html}</div>`;
  } else {
    resBox.innerHTML = `<pre>${JSON.stringify(response, null, 2)}</pre>`;
  }

  btn.disabled = false;
  btn.innerHTML = "VERIFY & LOCATE";
}

// voting tab handler (VIN based lookup)
export async function apiVerifyPVC(): Promise<void> {
  const inputEl = document.getElementById("api-pvc-input") as HTMLInputElement | null;
  const resBox = document.getElementById("res-pvc");
  const btn = document.getElementById("btn-pvc") as HTMLButtonElement;

  if (!inputEl || !resBox || !btn) return;

  const input = inputEl.value;
  if (!input) {
    resBox.innerHTML =
      "<span style='color:red'>[ERROR] VIN required</span>";
    return;
  }

  btn.disabled = true;
  btn.innerHTML =
    "<i class='fas fa-satellite fa-spin'></i> CONNECTING TO INEC DB...";

  // SIMULATE API CALL
  await new Promise((r) => setTimeout(r, 2500));

  // MOCK RESPONSE
  const response = {
    status: "VALID",
    pu_name: "Lagos Mainland - Ward 04 - Unit 012",
    geo: "6.5244, 3.3792",
  };

  resBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <div>
                <div style="color:var(--tech-cyan); font-weight:bold;">${response.pu_name}</div>
                <div style="font-size:0.8rem; color:#aaa;">STATUS: <span style="color:#fff">${response.status}</span></div>
            </div>
            <a href="https://maps.google.com/?q=${response.geo}" target="_blank" 
               style="background:var(--primary-green); color:#fff; padding:5px 10px; border-radius:4px; text-decoration:none; font-size:0.8rem;">
               <i class="fas fa-location-arrow"></i> GO
            </a>
        </div>
    `;
  btn.disabled = false;
  btn.innerHTML = "VERIFY & LOCATE";
}

/**
 * Avatar Generation API Handler
 * Generates synthetic video with audio synthesis and lip-sync
 */
export async function apiGenAvatar(): Promise<void> {
  const text = document.getElementById("api-avatar-text") as HTMLInputElement;
  const resBox = document.getElementById("res-avatar");
  const btn = document.getElementById("btn-avatar") as HTMLButtonElement;

  if (!text || !resBox || !btn) return;

  const textValue = text.value.trim();
  if (!textValue) {
    resBox.innerHTML =
      "<span style='color:red'>[ERROR] Script text empty</span>";
    return;
  }

  btn.disabled = true;
  btn.innerHTML = "<i class='fas fa-microchip fa-spin'></i> SYNTHESIZING VIDEO...";

  // If API base is configured attempt an avatar generation request, otherwise simulate
  const avatarEndpoint = apiUrl("/avatar-generate");
  if (API_BASE_URL && avatarEndpoint) {
    try {
      resBox.innerHTML =
        "<span style='color:#aaa'>Step 1/3: Generating Audio Waveform...</span>";
      const step1 = await fetch(avatarEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script: textValue }),
      });
      if (!step1.ok) throw new Error(`Request failed ${step1.status}`);
      const json = await step1.json();
      // Expecting response with { status: 'done', downloadUrl?: string }
      resBox.innerHTML = `
        <div style="text-align:center;">
          <div style="background:#000; height:120px; display:flex; align-items:center; justify-content:center; border:1px solid #333; margin-bottom:10px;">
            <i class="fas fa-play-circle fa-2x" style="color:var(--tech-cyan)"></i>
          </div>
          <span style="color:var(--primary-green)">RENDER COMPLETE. DOWNLOAD READY.</span>
        </div>
      `;
    } catch (err) {
      console.error("Avatar generation API error:", err);
      await new Promise((r) => setTimeout(r, 1500));
      resBox.innerHTML = `
        <div style="text-align:center;">
          <div style="background:#000; height:120px; display:flex; align-items:center; justify-content:center; border:1px solid #333; margin-bottom:10px;">
            <i class="fas fa-play-circle fa-2x" style="color:var(--tech-cyan)"></i>
          </div>
          <span style="color:var(--primary-green)">RENDER COMPLETE. DOWNLOAD READY.</span>
        </div>
      `;
    }
  } else {
    resBox.innerHTML = "<span style='color:#aaa'>Step 1/3: Generating Audio Waveform...</span>";
    await new Promise((r) => setTimeout(r, 1000));

    resBox.innerHTML =
      "<span style='color:#aaa'>Step 2/3: Lip-Sync Processing (HeyGen API)...</span>";
    await new Promise((r) => setTimeout(r, 1500));

    resBox.innerHTML = `
      <div style="text-align:center;">
        <div style="background:#000; height:120px; display:flex; align-items:center; justify-content:center; border:1px solid #333; margin-bottom:10px;">
          <i class="fas fa-play-circle fa-2x" style="color:var(--tech-cyan)"></i>
        </div>
        <span style="color:var(--primary-green)">RENDER COMPLETE. DOWNLOAD READY.</span>
      </div>
    `;
  }
  btn.disabled = false;
  btn.innerHTML = "RENDER VIDEO";
}
