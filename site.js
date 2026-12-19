let SITE = window.SITE_DATA || window.SITE_PRIVATE || {};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
const safeUrl = (value) => {
  const url = String(value ?? "").trim();
  if (!url) return "#";
  if (/^(https?:|mailto:)/i.test(url)) return url;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//")) return "#";
  return url;
};
const attr = (value) => escapeHtml(safeUrl(value));
const isExternal = (value) => /^https?:/i.test(safeUrl(value));
const tags = (items = []) => items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("");
const normalizeTag = (value) => String(value ?? "").trim().toLowerCase();
const placeholder = (label, hue = 165) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="hsl(${hue},24%,72%)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="42" fill="hsl(${hue},35%,22%)">${escapeHtml(label)}</text></svg>`)}`;
const imageSource = (src, label, hue) => src || placeholder(label, hue);

const ACTIONS = {
  pingBroker: null,
  simulateCycle: null,
  openProject: null,
  clearFilter: null
};

function setImageFallback(image, label, hue) {
  image.addEventListener("error", () => { image.src = placeholder(label, hue); }, { once: true });
}

function nowTimeStamp() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  const ms = String(d.getMilliseconds()).padStart(3, "0");
  return `${hh}:${mm}:${ss}.${ms}`;
}

function copyText(text, trigger, labelEl, idleText, doneText = "Copied ✓") {
  const showDone = () => {
    const target = labelEl || trigger;
    if (target) target.textContent = doneText;
    trigger?.classList.add("is-copied");
    setTimeout(() => {
      if (target) target.textContent = idleText;
      trigger?.classList.remove("is-copied");
    }, 1800);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(showDone).catch(() => {});
  } else {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.append(ta);
    ta.select();
    try { document.execCommand("copy"); showDone(); } catch (_) {}
    ta.remove();
  }
}

function formatJsonHtml(fields = []) {
  const fmtVal = (v) => {
    if (typeof v === "number" || typeof v === "boolean") return `<span class="s">${escapeHtml(String(v))}</span>`;
    return `<span class="s">"${escapeHtml(v)}"</span>`;
  };
  const body = fields.map(([key, value], index, all) =>
    `  <span class="k">"${escapeHtml(key)}"</span>: ${fmtVal(value)}${index < all.length - 1 ? "," : ""}`
  ).join("\n");
  return `{\n${body}\n}`;
}

function formatPlainJson(fields = []) {
  const obj = {};
  fields.forEach(([k, v]) => { obj[k] = v; });
  return JSON.stringify(obj, null, 2);
}

function renderNavigation() {
  const nav = $("[data-nav]");
  if (!nav) return;
  const items = [
    { href: "#about", label: "About" },
    { href: "#experience", label: "Experience" },
    { href: "#skills", label: "Stack" },
    { href: "#projects", label: "Projects" },
    { href: "#contact", label: "Contact" }
  ];
  nav.innerHTML = items.map((item) => `<a href="${attr(item.href)}">${escapeHtml(item.label)}</a>`).join("");
}

function renderShared() {
  $$("[data-brand]").forEach((element) => { element.textContent = SITE.name.toUpperCase(); });
  $$("[data-footer]").forEach((element) => { element.textContent = `© ${new Date().getFullYear()} ${SITE.name}`; });
  const menu = $(".menu-toggle");
  const nav = $(".site-nav");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      document.body.classList.toggle("menu-open", open);
      menu.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        document.body.classList.remove("menu-open");
        menu.setAttribute("aria-expanded", "false");
      }
    });
  }
}

function renderPacket() {
  const target = $("[data-packet]");
  if (!target) return;
  const tabs = Array.isArray(SITE.packetTabs) && SITE.packetTabs.length
    ? SITE.packetTabs
    : (SITE.packet ? [{ label: "profile", ...SITE.packet }] : []);
  if (!tabs.length) return;

  let activeIdx = 0;
  let msgSeq = 1;
  const logEntries = [
    { ts: nowTimeStamp(), verb: "CONN", topic: "mosquitto://127.0.0.1:1883", rtt: "OK", tx: false },
    { ts: nowTimeStamp(), verb: "PUBACK", topic: tabs[0].topic, rtt: "11ms", tx: false }
  ];

  const renderLogLines = () => logEntries.slice(0, 3).map((entry) => `
    <div class="console-log-line">
      <span class="console-log-ts">${escapeHtml(entry.ts)}</span>
      <span class="console-log-verb${entry.tx ? " console-log-verb--tx" : ""}">${escapeHtml(entry.verb)}</span>
      <span class="console-log-topic">${escapeHtml(entry.topic)}</span>
      <span class="console-log-rtt">${escapeHtml(entry.rtt)}</span>
    </div>
  `).join("");

  const initial = tabs[0];
  target.innerHTML = `
    <div class="broker-console">
      <div class="console-bezel">
        <span class="console-id">MOSQUITTO // 127.0.0.1:1883</span>
        <span class="console-bezel-right">
          <span class="console-msg-seq" data-msg-seq>MSG #001</span>
          <span class="console-status"><i class="live-dot" data-console-dot aria-hidden="true"></i> LIVE</span>
        </span>
      </div>
      <div class="console-toolbar">
        <div class="packet-tabs" role="tablist" aria-label="MQTT topic payloads">
          ${tabs.map((t, i) => `<button type="button" class="packet-tab${i === 0 ? " is-active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-packet-tab="${i}">${escapeHtml(t.label)}</button>`).join("")}
        </div>
        <div class="console-controls">
          <button type="button" class="console-cmd-btn" data-broker-ping>PING</button>
          <button type="button" class="console-cmd-btn console-cmd-btn--tx" data-broker-dispatch>DISPATCH</button>
        </div>
      </div>
      <div class="console-body">
        <div class="packet-head">
          <span data-packet-topic><b>PUBLISH</b> ${escapeHtml(initial.topic)}</span>
          <span data-packet-meta>${escapeHtml(initial.meta)}</span>
        </div>
        <pre class="packet-json" data-packet-json>${formatJsonHtml(initial.fields)}</pre>
      </div>
      <div class="console-log" data-console-log aria-live="polite">${renderLogLines()}</div>
      <div class="console-actions">
        <div class="console-actions-left">
          <button class="console-mini-btn" type="button" data-copy-json>COPY JSON</button>
          <button class="console-mini-btn" type="button" data-packet-copy>COPY EMAIL</button>
        </div>
        <a class="console-reply" href="mailto:${escapeHtml(SITE.email)}">reply to: email ↗</a>
      </div>
    </div>
  `;

  const tabBtns = $$("[data-packet-tab]", target);
  const topicEl = $("[data-packet-topic]", target);
  const metaEl = $("[data-packet-meta]", target);
  const jsonEl = $("[data-packet-json]", target);
  const seqEl = $("[data-msg-seq]", target);
  const logEl = $("[data-console-log]", target);
  const dotEl = $("[data-console-dot]", target);

  const pushLog = (verb, topic, rtt, tx = false) => {
    msgSeq += 1;
    seqEl.textContent = `MSG #${String(msgSeq).padStart(3, "0")}`;
    logEntries.unshift({ ts: nowTimeStamp(), verb, topic, rtt, tx });
    if (logEntries.length > 3) logEntries.length = 3;
    logEl.innerHTML = renderLogLines();
    if (dotEl) {
      dotEl.classList.add("is-flash");
      setTimeout(() => dotEl.classList.remove("is-flash"), 280);
    }
  };

  const selectTab = (idx, withLog = true) => {
    const item = tabs[idx];
    if (!item) return;
    activeIdx = idx;
    tabBtns.forEach((b, i) => {
      const active = i === idx;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    topicEl.innerHTML = `<b>PUBLISH</b> ${escapeHtml(item.topic)}`;
    metaEl.textContent = item.meta;
    jsonEl.classList.add("is-swapping");
    setTimeout(() => {
      jsonEl.innerHTML = formatJsonHtml(item.fields);
      jsonEl.classList.remove("is-swapping");
    }, reducedMotion() ? 0 : 110);
    if (withLog) {
      const rtt = `${8 + (msgSeq * 3) % 9}ms`;
      pushLog("PUBACK", item.topic, rtt, false);
    }
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectTab(Number(btn.dataset.packetTab), true));
  });

  const pingBroker = () => {
    const current = tabs[activeIdx];
    const rtt = `${9 + Math.floor(Math.random() * 8)}ms`;
    pushLog("PINGREQ", `${current.topic}/hb`, rtt, false);
  };
  ACTIONS.pingBroker = pingBroker;

  $("[data-broker-ping]", target)?.addEventListener("click", pingBroker);
  $("[data-broker-dispatch]", target)?.addEventListener("click", () => {
    const nextIdx = (activeIdx + 1) % tabs.length;
    pushLog("PUB", `long/cmd -> ${tabs[nextIdx].label}`, "qos=1", true);
    selectTab(nextIdx, false);
  });

  const copyJsonBtn = $("[data-copy-json]", target);
  copyJsonBtn?.addEventListener("click", () => {
    copyText(formatPlainJson(tabs[activeIdx].fields), copyJsonBtn, copyJsonBtn, "COPY JSON", "COPIED ✓");
  });
  const copyEmailBtn = $("[data-packet-copy]", target);
  copyEmailBtn?.addEventListener("click", () => {
    copyText(SITE.email, copyEmailBtn, copyEmailBtn, "COPY EMAIL", "COPIED ✓");
  });
}

function renderArchDiagram() {
  const host = $("[data-arch-diagram]");
  if (!host) return;
  const fallbackTopology = window.SITE_DATA?.topology || {};
  const topology = SITE.topology?.flows?.length ? SITE.topology : fallbackTopology;
  const flows = topology.flows || [];
  const nodes = topology.nodes || [];
  if (!flows.length || !nodes.length) return;

  let activeFlowId = flows[0].id;
  let activeNodeId = null;
  let cycleTimer = null;

  host.innerHTML = `
    <div class="arch-head">
      <div>
        <span class="arch-kicker">SYSTEM ARCHITECTURE · 8 MQTT TOPICS</span>
        <h3>Machines, Firmware & Web in One Loop</h3>
      </div>
      <div class="arch-toolbar">
        <div class="arch-pills" role="group" aria-label="MQTT topic flow">
          ${flows.map((f, i) => `<button type="button" class="arch-pill${i === 0 ? " is-active" : ""}" data-flow="${escapeHtml(f.id)}" aria-pressed="${i === 0 ? "true" : "false"}">${escapeHtml(f.topic)}</button>`).join("")}
        </div>
        <button type="button" class="arch-sim-btn" data-arch-sim>▶ Simulate Cycle</button>
      </div>
    </div>

    <div class="arch-canvas" data-dir="${escapeHtml(flows[0].dir)}">
      <svg class="arch-svg" viewBox="0 0 960 212" role="img" aria-label="Interactive topology linking multi-machine production units via Mosquitto MQTT broker to web dashboards">
        <defs>
          <marker id="arrow-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#e8c55a"/>
          </marker>
          <marker id="arrow-down" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#d84a28"/>
          </marker>
        </defs>

        <path class="arch-track track-up" d="M266,84 L362,84" marker-end="url(#arrow-up)"/>
        <path class="arch-track track-up" d="M598,84 L694,84" marker-end="url(#arrow-up)"/>
        <path class="arch-pulse pulse-up" d="M266,84 L362,84"/>
        <path class="arch-pulse pulse-up" d="M598,84 L694,84"/>

        <path class="arch-track track-down" d="M694,128 L598,128" marker-end="url(#arrow-down)"/>
        <path class="arch-track track-down" d="M362,128 L266,128" marker-end="url(#arrow-down)"/>
        <path class="arch-pulse pulse-down" d="M694,128 L598,128"/>
        <path class="arch-pulse pulse-down" d="M362,128 L266,128"/>

        <g class="arch-node" data-arch-node="machines" tabindex="0" role="button" aria-label="Inspect Multi-Machine Line node" transform="translate(16, 22)">
          <rect class="node-box" width="250" height="168" rx="2" fill="#102c2a" stroke="#e8c55a" stroke-width="1.5"/>
          <text x="16" y="28" fill="#e8c55a" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600">EDGE · MULTI-MACHINE</text>
          <text x="16" y="56" fill="#f3f2ec" font-family="Space Grotesk, sans-serif" font-size="18" font-weight="700">Machine &amp; Firmware</text>
          <text x="16" y="78" fill="rgba(243,242,236,0.75)" font-family="IBM Plex Sans, sans-serif" font-size="12.5">Qt 6 / QML · C++17 · Linux</text>
          <g transform="translate(16, 98)">
            <rect x="0" y="0" width="48" height="26" fill="#0b1e1c" stroke="rgba(243,242,236,0.22)"/>
            <circle class="unit-led" cx="11" cy="13" r="3" fill="#19a96c"/>
            <text x="20" y="17" fill="#f3f2ec" font-family="JetBrains Mono, monospace" font-size="10">M-01</text>

            <rect x="56" y="0" width="48" height="26" fill="#0b1e1c" stroke="rgba(243,242,236,0.35)"/>
            <circle class="unit-led unit-led--m2" cx="67" cy="13" r="3" fill="#19a96c"/>
            <text x="76" y="17" fill="#f3f2ec" font-family="JetBrains Mono, monospace" font-size="10">M-02</text>

            <rect x="112" y="0" width="48" height="26" fill="#0b1e1c" stroke="rgba(243,242,236,0.22)"/>
            <circle class="unit-led" cx="123" cy="13" r="3" fill="#19a96c"/>
            <text x="132" y="17" fill="#f3f2ec" font-family="JetBrains Mono, monospace" font-size="10">M-03</text>

            <rect x="168" y="0" width="48" height="26" fill="#0b1e1c" stroke="rgba(243,242,236,0.22)"/>
            <circle class="unit-led" cx="179" cy="13" r="3" fill="#e8c55a"/>
            <text x="188" y="17" fill="#f3f2ec" font-family="JetBrains Mono, monospace" font-size="10">M-N</text>
          </g>
          <text x="16" y="150" fill="rgba(243,242,236,0.52)" font-family="JetBrains Mono, monospace" font-size="10">Click node to inspect edge specs</text>
        </g>

        <g class="arch-node" data-arch-node="broker" tabindex="0" role="button" aria-label="Inspect Mosquitto MQTT Broker node" transform="translate(362, 16)">
          <rect class="node-box" width="236" height="180" rx="2" fill="#e8c55a" stroke="#f3f2ec" stroke-width="1.5"/>
          <text x="18" y="30" fill="#112b29" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600">BROKER · QOS 1</text>
          <text x="18" y="62" fill="#0b1e1c" font-family="Space Grotesk, sans-serif" font-size="20" font-weight="700">Mosquitto MQTT</text>
          <text x="18" y="88" fill="#112b29" font-family="IBM Plex Sans, sans-serif" font-size="13" font-weight="600">Contracted Topics · Specs</text>
          <text x="18" y="114" fill="#112b29" font-family="JetBrains Mono, monospace" font-size="11">SW ↔ FW ↔ Web Contract</text>
          <rect x="18" y="134" width="200" height="28" fill="rgba(17,43,41,0.1)"/>
          <text x="26" y="152" fill="#112b29" font-family="JetBrains Mono, monospace" font-size="10">Click node to inspect broker</text>
        </g>

        <g class="arch-node" data-arch-node="web" tabindex="0" role="button" aria-label="Inspect Web Control and Logs node" transform="translate(694, 22)">
          <rect class="node-box" width="250" height="168" rx="2" fill="#102c2a" stroke="#d84a28" stroke-width="1.5"/>
          <text x="16" y="28" fill="#ff8e72" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="600">CLOUD · CONTROL</text>
          <text x="16" y="56" fill="#f3f2ec" font-family="Space Grotesk, sans-serif" font-size="18" font-weight="700">Web System</text>
          <text x="16" y="78" fill="rgba(243,242,236,0.75)" font-family="IBM Plex Sans, sans-serif" font-size="12.5">Live Dashboards · Central Logs</text>
          <text x="16" y="108" fill="rgba(243,242,236,0.68)" font-family="JetBrains Mono, monospace" font-size="11">REST / API · Remote Control</text>
          <text x="16" y="150" fill="rgba(243,242,236,0.52)" font-family="JetBrains Mono, monospace" font-size="10">Click node to inspect web tier</text>
        </g>
      </svg>
    </div>

    <div class="arch-inspector" data-arch-inspector></div>
  `;

  const canvas = $(".arch-canvas", host);
  const inspector = $("[data-arch-inspector]", host);
  const pills = $$("[data-flow]", host);
  const nodeEls = $$("[data-arch-node]", host);
  const simBtn = $("[data-arch-sim]", host);

  const renderInspector = (simBanner = "") => {
    if (activeNodeId) {
      const node = nodes.find((n) => n.id === activeNodeId);
      if (node) {
        inspector.innerHTML = `
          <div>
            <div class="arch-inspector-title">
              <span>${escapeHtml(node.code)} · ${escapeHtml(node.title)}</span>
              ${(node.owners || []).map((o) => `<span class="arch-owner-pill">${escapeHtml(o)}</span>`).join("")}
            </div>
            <p class="arch-summary">${escapeHtml(node.details)}</p>
            ${simBanner ? `<div class="arch-sim-banner">${escapeHtml(simBanner)}</div>` : ""}
          </div>
          <div class="arch-contract">
            <div class="arch-contract-head">
              <span>NODE SPEC</span>
              <span>${escapeHtml((node.stack || []).join(" · "))}</span>
            </div>
            <pre class="packet-json">${formatJsonHtml(node.contract)}</pre>
          </div>
        `;
        return;
      }
    }

    const flow = flows.find((f) => f.id === activeFlowId) || flows[0];
    canvas.dataset.dir = flow.dir;
    inspector.innerHTML = `
      <div>
        <div class="arch-inspector-title">
          <span>${escapeHtml(flow.topic)}</span>
          <span class="arch-owner-pill">QoS ${escapeHtml(flow.qos)}</span>
          ${flow.retained ? `<span class="arch-owner-pill">RETAINED</span>` : ""}
          ${(flow.owners || []).map((o) => `<span class="arch-owner-pill">${escapeHtml(o)}</span>`).join("")}
        </div>
        <p class="arch-summary">${escapeHtml(flow.summary)}</p>
        ${simBanner ? `<div class="arch-sim-banner">${escapeHtml(simBanner)}</div>` : ""}
      </div>
      <div class="arch-contract">
        <div class="arch-contract-head">
          <span>SAMPLE PAYLOAD</span>
          <span>${flow.dir === "down" ? "WEB → BROKER → EDGE" : "EDGE → BROKER → WEB"}</span>
        </div>
        <pre class="packet-json">${formatJsonHtml(flow.payload)}</pre>
      </div>
    `;
  };

  const selectFlow = (flowId, simBanner = "") => {
    activeNodeId = null;
    activeFlowId = flowId;
    nodeEls.forEach((n) => n.classList.remove("is-selected"));
    pills.forEach((p) => {
      const active = p.dataset.flow === flowId;
      p.classList.toggle("is-active", active);
      p.setAttribute("aria-pressed", String(active));
    });
    renderInspector(simBanner);
  };

  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; host.classList.remove("is-cycle-active"); simBtn.classList.remove("is-running"); simBtn.textContent = "▶ Simulate Cycle"; }
      selectFlow(pill.dataset.flow);
    });
  });

  nodeEls.forEach((el) => {
    const activate = () => {
      const id = el.dataset.archNode;
      activeNodeId = activeNodeId === id ? null : id;
      nodeEls.forEach((n) => n.classList.toggle("is-selected", n.dataset.archNode === activeNodeId));
      renderInspector();
    };
    el.addEventListener("click", activate);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
    });
  });

  const runCycleSimulation = () => {
    if (cycleTimer) return;
    simBtn.classList.add("is-running");
    simBtn.textContent = "● RUNNING CYCLE…";
    host.classList.add("is-cycle-active");
    selectFlow("cmd", "STEP 1/3 · Web dispatches START_CYCLE to M-02 via Mosquitto");

    cycleTimer = setTimeout(() => {
      selectFlow("status", "STEP 2/3 · M-02 executes batch B-209 and publishes retained status");
      cycleTimer = setTimeout(() => {
        selectFlow("log", "STEP 3/3 · ✓ CLOSED LOOP VERIFIED · Central logs recorded CALIBRATION_OK");
        cycleTimer = null;
        simBtn.classList.remove("is-running");
        simBtn.textContent = "▶ Simulate Cycle";
        host.classList.remove("is-cycle-active");
      }, reducedMotion() ? 250 : 1000);
    }, reducedMotion() ? 250 : 1000);
  };

  ACTIONS.simulateCycle = runCycleSimulation;
  simBtn?.addEventListener("click", runCycleSimulation);
  renderInspector();
}

function renderExperience() {
  const expEl = $("[data-experience]");
  expEl.innerHTML = (SITE.experience || []).map((item) => {
    const rawTags = [...(item.tech || []), ...(item.matchTags || [])].map(normalizeTag);
    const uniqueTags = [...new Set(rawTags)];
    return `
      <article class="timeline-item" data-tags="${escapeHtml(uniqueTags.join("|"))}">
        <div>
          <div class="timeline-period">${escapeHtml(item.period)}</div>
          ${(item.duration || item.scopeCode) ? `
            <div class="timeline-meta-chips">
              ${item.duration ? `<span class="timeline-code">${escapeHtml(item.duration)}</span>` : ""}
              ${item.scopeCode ? `<span class="timeline-code">${escapeHtml(item.scopeCode)}</span>` : ""}
            </div>
          ` : ""}
        </div>
        <div>
          <h3>${escapeHtml(item.role)}</h3>
          <p class="timeline-company">${escapeHtml(item.company)}</p>
          <div class="pbo">
            <div><span>Problem</span><p>${escapeHtml(item.problem)}</p></div>
            <div><span>Built</span><p>${escapeHtml(item.built)}</p></div>
            <div class="outcome"><span>✓ Verified Outcome</span><p>${escapeHtml(item.outcome)}</p></div>
          </div>
          ${item.more?.length ? `
            <details class="field-notes">
              <summary>Commissioning &amp; field notes (${item.more.length})</summary>
              <ul class="timeline-duties">${item.more.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
            </details>
          ` : ""}
        </div>
        <div class="tag-list">${tags(item.tech)}</div>
      </article>
    `;
  }).join("");

  $("[data-education]").innerHTML = (SITE.education || []).map((item) => `
    <article class="education">
      <p class="topic">long/education</p>
      <h3>${escapeHtml(item.school)}</h3>
      <p class="education-meta">${escapeHtml(item.degree)} · ${escapeHtml(item.period)}</p>
      <p class="muted">${escapeHtml(item.detail)}</p>
    </article>
  `).join("");

  const honorsHtml = (SITE.awards || []).map((award) => {
    const yearMatch = award.match(/\b(20\d{2})\b/);
    const year = yearMatch ? yearMatch[1] : "";
    const parts = award.split("·");
    const prize = (parts[0] || award).trim();
    const contest = (parts.slice(1).join("·") || "").replace(/\b20\d{2}\b/, "").trim();
    return `
      <li>
        <div><strong>${escapeHtml(prize)}</strong>${contest ? ` <span class="muted">· ${escapeHtml(contest)}</span>` : ""}</div>
        ${year ? `<span class="honors-year">${escapeHtml(year)}</span>` : ""}
      </li>
    `;
  }).join("");
  $("[data-awards]").innerHTML = `<p class="topic">long/recognition</p><ul class="honors-list">${honorsHtml}</ul>`;
}

function renderStackAndFiltering() {
  const stackHost = $("[data-stack]");
  const filterBar = $("[data-stack-filter-bar]");
  const mainEl = $("#main-content");
  if (!stackHost) return;

  const fallbackStack = window.SITE_DATA?.stack || [];
  const stackData = (SITE.stack || []).map((layer, idx) => ({
    ...layer,
    code: layer.code || fallbackStack[idx]?.code || `L${Math.max(0, 4 - idx)}`,
    subtitle: layer.subtitle || fallbackStack[idx]?.subtitle || ""
  }));

  stackHost.innerHTML = stackData.map((layer, idx) => `
    <div class="layer${layer.edge ? " edge" : ""}" data-layer-idx="${idx}">
      <button type="button" class="layer-meta" data-layer-filter="${idx}">
        <span class="layer-code-row">
          <span class="layer-code">${escapeHtml(layer.code)}</span>
          ${layer.subtitle ? `<span class="layer-sub">${escapeHtml(layer.subtitle)}</span>` : ""}
        </span>
        <h3>${escapeHtml(layer.group)}</h3>
      </button>
      <div class="tag-list">
        ${(layer.items || []).map((item) => `<button type="button" class="stack-chip" data-stack-chip="${escapeHtml(normalizeTag(item))}">${escapeHtml(item)}</button>`).join("")}
      </div>
    </div>
  `).join("");

  let activeFilterKey = "";

  const clearFilter = () => {
    activeFilterKey = "";
    mainEl?.classList.remove("is-filter-active");
    $$(".timeline-item, .project-card").forEach((el) => el.classList.remove("is-highlighted", "is-dimmed"));
    $$("[data-stack-chip], [data-layer-filter]").forEach((el) => el.classList.remove("is-active"));
    if (filterBar) filterBar.hidden = true;
  };
  ACTIONS.clearFilter = clearFilter;

  const applyFilter = (key, label, terms, triggerEl) => {
    if (activeFilterKey === key) { clearFilter(); return; }
    activeFilterKey = key;

    $$("[data-stack-chip], [data-layer-filter]").forEach((el) => el.classList.remove("is-active"));
    triggerEl?.classList.add("is-active");
    mainEl?.classList.add("is-filter-active");

    const normalizedTerms = terms.map(normalizeTag);
    let expHits = 0;
    let projHits = 0;

    const matches = (el) => {
      const cardTags = (el.dataset.tags || "").split("|").filter(Boolean);
      return normalizedTerms.some((term) => cardTags.some((ct) => ct === term || ct.includes(term) || term.includes(ct)));
    };

    $$(".timeline-item").forEach((el) => {
      const hit = matches(el);
      if (hit) expHits += 1;
      el.classList.toggle("is-highlighted", hit);
      el.classList.toggle("is-dimmed", !hit);
    });

    $$(".project-card").forEach((el) => {
      const hit = matches(el);
      if (hit) projHits += 1;
      el.classList.toggle("is-highlighted", hit);
      el.classList.toggle("is-dimmed", !hit);
    });

    if (filterBar) {
      filterBar.hidden = false;
      filterBar.innerHTML = `
        <span>FILTERING BY <strong>${escapeHtml(label)}</strong> · ${expHits} ${expHits === 1 ? "role" : "roles"}, ${projHits} ${projHits === 1 ? "build" : "builds"}</span>
        <span class="stack-filter-actions">
          ${expHits > 0 ? `<button type="button" class="stack-filter-btn" data-jump-target="#experience">See roles ↑</button>` : ""}
          ${projHits > 0 ? `<button type="button" class="stack-filter-btn" data-jump-target="#projects">See builds ↓</button>` : ""}
          <button type="button" class="stack-filter-btn" data-clear-filter>Clear ×</button>
        </span>
      `;
      $("[data-clear-filter]", filterBar)?.addEventListener("click", clearFilter);
      $$("[data-jump-target]", filterBar).forEach((btn) => {
        btn.addEventListener("click", () => $(btn.dataset.jumpTarget)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" }));
      });
    }
  };

  $$("[data-stack-chip]", stackHost).forEach((chip) => {
    chip.addEventListener("click", () => {
      const val = chip.dataset.stackChip;
      const expanded = val.split(/[·()/,]/).map((s) => s.trim()).filter((s) => s.length > 1);
      applyFilter(`chip:${val}`, chip.textContent, [val, ...expanded], chip);
    });
  });

  $$("[data-layer-filter]", stackHost).forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.layerFilter);
      const layer = stackData[idx];
      if (!layer) return;
      applyFilter(`layer:${idx}`, `${layer.code} · ${layer.group}`, layer.items || [], btn);
    });
  });
}

function renderProjects() {
  const grid = $("[data-projects]");
  const fallbackProjects = window.SITE_DATA?.projects || [];

  grid.innerHTML = SITE.projects.map((project, index) => {
    const posterSrc = imageSource(project.poster || project.image, project.name, 165 + index * 30);
    const gifSrc = project.image || "";
    const hasGif = gifSrc && project.poster && gifSrc !== project.poster;
    const showcase = project.showcase || fallbackProjects[index]?.showcase || { kind: "standard" };
    const rawTags = [...(project.stack || []), ...(project.matchTags || fallbackProjects[index]?.matchTags || [])].map(normalizeTag);
    const uniqueTags = [...new Set(rawTags)];

    const mediaImg = `
      <img
        src="${attr(posterSrc)}"
        data-poster="${attr(posterSrc)}"
        ${hasGif ? `data-gif="${attr(gifSrc)}"` : ""}
        alt="${escapeHtml(project.name)} preview"
        loading="lazy"
        decoding="async"
        width="1280"
        height="720"
      >
    `;

    const tuiMedia = `
      <div class="tui-chrome">
        <div class="tui-titlebar">
          <span class="tui-dots" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="tui-titlebar-text">${escapeHtml(showcase.windowTitle || project.name)}</span>
          <span>UTF-8</span>
        </div>
        <div class="project-media-wrap">${mediaImg}</div>
        <div class="tui-statusbar">
          <div class="tui-status-left">
            <span class="tui-mode-badge">NORMAL</span>
            <span>4 AGENTS · GIT DIFF</span>
          </div>
          ${hasGif ? `<button class="gif-toggle" type="button" data-gif-toggle aria-pressed="false" aria-label="Play animated demo for ${escapeHtml(project.name)}">▶ PLAY DEMO</button>` : ""}
        </div>
      </div>
    `;

    const standardMedia = `
      <div class="project-media-wrap">
        ${mediaImg}
        ${hasGif ? `<button class="gif-toggle" type="button" data-gif-toggle aria-pressed="false" aria-label="Play animated preview for ${escapeHtml(project.name)}">▶ PREVIEW</button>` : ""}
      </div>
    `;

    const extraStrip = showcase.kind === "pipeline"
      ? `<div class="pipeline-strip" aria-label="Multi-agent pipeline stages">
          ${(showcase.stages || []).map((s, si, arr) => `<span class="pipeline-stage">${escapeHtml(s)}</span>${si < arr.length - 1 ? `<span class="pipeline-arrow" aria-hidden="true">→</span>` : ""}`).join("")}
          ${showcase.stageNote ? `<span class="pipeline-note">${escapeHtml(showcase.stageNote)}</span>` : ""}
        </div>`
      : showcase.kind === "microservices"
        ? `<div class="bus-ribbon" aria-label="Microservice architecture components">
            ${(showcase.bus || []).map((b) => `<span class="bus-node">${escapeHtml(b)}</span>`).join("")}
          </div>`
        : showcase.kind === "tui"
          ? `<div class="tui-metrics">
              ${(showcase.metrics || []).map((m) => `<span>${escapeHtml(m)}</span>`).join("")}
            </div>`
          : "";

    const cardClass = showcase.kind === "tui"
      ? "project-card project-card--tui"
      : `project-card project-card--${escapeHtml(showcase.kind || "standard")}`;

    return `
      <article class="${cardClass}" data-card-index="${index}" data-tags="${escapeHtml(uniqueTags.join("|"))}">
        ${showcase.kind === "tui" ? tuiMedia : standardMedia}
        <div class="project-card-content">
          <div>
            ${showcase.statusBadge ? `<span class="project-kicker">${escapeHtml(showcase.statusBadge)}</span>` : ""}
            <h3>${escapeHtml(project.name)}</h3>
          </div>
          <p class="project-card-desc">${escapeHtml(project.short)}</p>
          <p class="project-role">${escapeHtml(project.role)}</p>
          ${extraStrip}
          <div class="tag-list">${tags(project.stack)}</div>
          <div class="project-card-foot">
            <button class="project-inspect-btn" type="button" data-project-index="${index}" aria-haspopup="dialog">Inspect Spec Dossier →</button>
            ${project.github ? `<a class="project-ext-link" href="${attr(project.github)}" target="_blank" rel="noopener">GitHub Repo ↗</a>` : ""}
          </div>
        </div>
      </article>
    `;
  }).join("");

  $$("[data-projects] .project-card").forEach((card, index) => {
    const img = $("img", card);
    setImageFallback(img, SITE.projects[index].name, 165 + index * 30);
    const gif = img.dataset.gif;
    const poster = img.dataset.poster;
    const toggle = $("[data-gif-toggle]", card);
    if (!gif || !toggle) return;

    const isTui = card.classList.contains("project-card--tui");
    const idleLabel = isTui ? "▶ PLAY DEMO" : "▶ PREVIEW";
    let pinned = false;
    const setPlaying = (play) => {
      if (play && reducedMotion() && !pinned) return;
      img.src = play ? gif : poster;
      card.classList.toggle("is-playing", play);
      toggle.setAttribute("aria-pressed", String(play));
      toggle.textContent = play ? "● LIVE" : idleLabel;
    };

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      pinned = !pinned;
      setPlaying(pinned);
    });
    card.addEventListener("pointerenter", () => { if (!pinned && !reducedMotion()) setPlaying(true); });
    card.addEventListener("pointerleave", () => { if (!pinned) setPlaying(false); });
  });
}

function renderProcess() {
  const loopEl = $("[data-process]");
  const inspector = $("[data-process-inspector]");
  $("[data-process-note]").textContent = SITE.processNote;
  if (!loopEl || !inspector) return;

  const fallbackDetails = window.SITE_DATA?.processDetails || [];
  const steps = (SITE.processDetails?.length ? SITE.processDetails : null)
    || (SITE.process || []).map((name, i) => fallbackDetails[i] || {
      step: name,
      artifact: `${name} specification`,
      detail: SITE.processNote
    });

  let activeIdx = 0;

  const drawInspector = (idx) => {
    const item = steps[idx] || steps[0];
    if (!item) return;
    activeIdx = idx;
    $$("[data-process-idx]", loopEl).forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    inspector.innerHTML = `
      <span class="process-artifact-label">0${idx + 1} · DELIVERABLE ARTIFACT</span>
      <h3>${escapeHtml(item.artifact)}</h3>
      <p>${escapeHtml(item.detail)}</p>
    `;
  };

  loopEl.innerHTML = steps.map((item, i) => `
    <button type="button" class="process-step-btn${i === 0 ? " is-active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-process-idx="${i}">
      <span>0${i + 1}</span> ${escapeHtml(item.step)}
    </button>
  `).join("") + `<span class="process-loop-feedback" aria-hidden="true">↺ feedback loop</span>`;

  $$("[data-process-idx]", loopEl).forEach((btn) => {
    btn.addEventListener("click", () => drawInspector(Number(btn.dataset.processIdx)));
  });

  drawInspector(0);
}

function setupProjectDialog() {
  const dialog = $("[data-project-dialog]");
  const body = $("[data-dialog-body]");
  if (!dialog || !body) return;

  let currentIndex = 0;

  const openProject = (idx) => {
    const projects = SITE.projects || [];
    if (!projects.length) return;
    currentIndex = (idx + projects.length) % projects.length;
    const project = projects[currentIndex];
    const posterSrc = imageSource(project.poster || project.image, project.name, 165 + currentIndex * 30);
    const gifSrc = project.image || "";
    const hasGif = gifSrc && project.poster && gifSrc !== project.poster;
    const initialPlaying = hasGif && !reducedMotion();
    const link = (url, cls, label) => (url ? `<a class="button ${cls}" href="${attr(url)}" target="_blank" rel="noopener">${label} ↗</a>` : "");

    body.innerHTML = `
      <div class="dossier-bar">
        <span>SPEC DOSSIER // 0${currentIndex + 1} OF 0${projects.length}</span>
        <div class="dossier-nav">
          <button type="button" class="dossier-btn" data-dossier-prev aria-label="Previous project">← Prev</button>
          <button type="button" class="dossier-btn" data-dossier-next aria-label="Next project">Next →</button>
          <button type="button" class="dossier-btn" data-dialog-close aria-label="Close project details">Close ×</button>
        </div>
      </div>
      <div class="dialog-content">
        <div class="dossier-media">
          <img src="${attr(initialPlaying ? gifSrc : posterSrc)}" data-poster="${attr(posterSrc)}" ${hasGif ? `data-gif="${attr(gifSrc)}"` : ""} alt="${escapeHtml(project.name)} preview">
          ${hasGif ? `<button type="button" class="gif-toggle" data-dossier-gif aria-pressed="${initialPlaying ? "true" : "false"}">${initialPlaying ? "● LIVE" : "▶ PLAY DEMO"}</button>` : ""}
        </div>
        <h3>${escapeHtml(project.name)}</h3>
        <p class="dialog-role">${escapeHtml(project.role)}</p>
        <h4>Stack</h4>
        <div class="tag-list">${tags(project.stack)}</div>
        <h4>Key capabilities</h4>
        <ul>${(project.features || []).map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul>
        ${project.challenge ? `<h4>Challenge</h4><p>${escapeHtml(project.challenge)}</p>` : ""}
        ${project.contribution ? `<h4>Contribution</h4><p>${escapeHtml(project.contribution)}</p>` : ""}
        <div class="dialog-links">
          ${link(project.github, "button-primary", "View code")}
          ${link(project.demo, "button-secondary", "Live demo")}
        </div>
      </div>
    `;

    const imgEl = $(".dossier-media img", body);
    setImageFallback(imgEl, project.name, 165);
    const gifToggle = $("[data-dossier-gif]", body);
    if (gifToggle && hasGif) {
      let playing = initialPlaying;
      gifToggle.addEventListener("click", () => {
        playing = !playing;
        imgEl.src = playing ? gifSrc : posterSrc;
        gifToggle.setAttribute("aria-pressed", String(playing));
        gifToggle.textContent = playing ? "● LIVE" : "▶ PLAY DEMO";
      });
    }
    $("[data-dossier-prev]", body)?.addEventListener("click", () => openProject(currentIndex - 1));
    $("[data-dossier-next]", body)?.addEventListener("click", () => openProject(currentIndex + 1));
    $("[data-dialog-close]", body)?.addEventListener("click", () => dialog.close());
    if (!dialog.open) dialog.showModal();
  };

  ACTIONS.openProject = openProject;

  $("[data-projects]").addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-project-index]");
    if (!trigger) return;
    openProject(Number(trigger.dataset.projectIndex));
  });

  dialog.addEventListener("keydown", (e) => {
    if (!dialog.open) return;
    if (e.key === "ArrowRight") { e.preventDefault(); openProject(currentIndex + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); openProject(currentIndex - 1); }
  });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
}

function setupHeaderAndCopy() {
  const progress = $(".scroll-progress");
  const navLinks = $$("[data-nav] a[href^='#']");
  const sections = $$("main section[id]");
  const liveTopicEl = $("[data-live-topic]");

  let ticking = false;
  const updateProgress = () => {
    ticking = false;
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  updateProgress();

  if ("IntersectionObserver" in window && sections.length) {
    const obs = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = `#${entry.target.id}`;
        const topic = entry.target.dataset.sectionTopic;
        if (topic && liveTopicEl) liveTopicEl.textContent = topic;
        navLinks.forEach((a) => {
          const match = a.getAttribute("href") === id;
          a.classList.toggle("is-active", match);
          if (match) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }
    }, { rootMargin: "-28% 0px -56% 0px" });
    sections.forEach((s) => obs.observe(s));
  }

  const copyBtn = $("[data-copy-email]");
  const statusEl = $("[data-copy-status]");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      copyText(SITE.email, copyBtn, copyBtn, "Copy", "Copied ✓");
      if (statusEl) {
        statusEl.textContent = "Email copied to clipboard";
        setTimeout(() => { statusEl.textContent = ""; }, 1800);
      }
    });
  }
}

function setupCommandPalette() {
  const dialog = $("[data-cmdk-dialog]");
  const input = $("[data-cmdk-input]");
  const list = $("[data-cmdk-list]");
  const openBtn = $("[data-cmdk-open]");
  const closeBtn = $("[data-cmdk-close]");
  if (!dialog || !input || !list) return;

  const commands = () => {
    const projectItems = (SITE.projects || []).map((p, idx) => ({
      group: "Project",
      label: `Inspect: ${p.name}`,
      run: () => ACTIONS.openProject?.(idx)
    }));
    const jump = (sel) => () => $(sel)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    return [
      { group: "Action", label: "Ping MQTT Broker (Hero Console)", run: () => { jump("#top")(); ACTIONS.pingBroker?.(); } },
      { group: "Action", label: "Simulate Machine ↔ Web Cycle", run: () => { jump("#about")(); ACTIONS.simulateCycle?.(); } },
      { group: "Action", label: "Copy Email Address", run: () => { copyText(SITE.email); } },
      { group: "Action", label: "Download CV (PDF)", run: () => { const a = $("[data-cv-link]"); a?.click(); } },
      { group: "Navigate", label: "Jump to Profile & Broker Console", run: jump("#top") },
      { group: "Navigate", label: "Jump to Architecture Topology", run: jump("#about") },
      { group: "Navigate", label: "Jump to Experience & Credentials", run: jump("#experience") },
      { group: "Navigate", label: "Jump to Systems Stack (L4–L0)", run: jump("#skills") },
      { group: "Navigate", label: "Jump to Projects", run: jump("#projects") },
      { group: "Navigate", label: "Jump to Engineering Process", run: jump("#process") },
      { group: "Navigate", label: "Jump to Contact", run: jump("#contact") },
      ...projectItems
    ];
  };

  let filtered = [];
  let selectedIdx = 0;

  const renderList = () => {
    const q = input.value.trim().toLowerCase();
    const all = commands();
    filtered = q ? all.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(q)) : all;
    if (selectedIdx >= filtered.length) selectedIdx = Math.max(0, filtered.length - 1);

    if (!filtered.length) {
      list.innerHTML = `<div class="cmdk-empty">No matching command for "${escapeHtml(q)}"</div>`;
      return;
    }

    list.innerHTML = filtered.map((cmd, idx) => `
      <button type="button" class="cmdk-item${idx === selectedIdx ? " is-selected" : ""}" role="option" aria-selected="${idx === selectedIdx ? "true" : "false"}" data-cmd-idx="${idx}">
        <span>${escapeHtml(cmd.label)}</span>
        <span class="cmdk-item-group">${escapeHtml(cmd.group)}</span>
      </button>
    `).join("");

    $$("[data-cmd-idx]", list).forEach((btn) => {
      btn.addEventListener("click", () => runCmd(Number(btn.dataset.cmdIdx)));
    });
  };

  const runCmd = (idx) => {
    const cmd = filtered[idx];
    if (!cmd) return;
    dialog.close();
    cmd.run();
  };

  const openPalette = () => {
    input.value = "";
    selectedIdx = 0;
    renderList();
    if (!dialog.open) dialog.showModal();
    input.focus();
  };

  openBtn?.addEventListener("click", openPalette);
  closeBtn?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  input.addEventListener("input", () => { selectedIdx = 0; renderList(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (filtered.length) { selectedIdx = (selectedIdx + 1) % filtered.length; renderList(); }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length) { selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length; renderList(); }
    } else if (e.key === "Enter") {
      e.preventDefault();
      runCmd(selectedIdx);
    }
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const editing = tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else openPalette();
    } else if (!editing && e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      openPalette();
    }
  });
}

function setupMotion() {
  if (!window.gsap || !window.ScrollTrigger || reducedMotion()) return;

  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.42, clearProps: "transform,opacity" } });
    heroTl
      .from(".hero-copy .spec-meta", { opacity: 0, y: 8, duration: 0.3 })
      .from(".hero-copy h1", { opacity: 0, y: 14 }, "-=0.18")
      .from(".hero-thesis, .hero-intro", { opacity: 0, y: 10, stagger: 0.05 }, "-=0.22")
      .from(".hero-actions, .hero-sublinks", { opacity: 0, y: 8, stagger: 0.04 }, "-=0.22")
      .from(".broker-console", { opacity: 0, y: 14 }, "-=0.3");

    const railFill = $(".calibration-fill");
    const railWrap = $(".rail-wrap");
    if (railFill && railWrap) {
      gsap.fromTo(railFill, { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: railWrap,
          start: "top 75%",
          end: "bottom 65%",
          scrub: true
        }
      });
    }
  });
}

function renderCv() {
  if (document.body.dataset.page !== "cv") return;
  document.title = `${SITE.name} — ${SITE.title.split(" · ")[0]}`;
  $("[data-name]").textContent = SITE.name;
  $("[data-thesis]").textContent = SITE.thesis;
  $("[data-location]").textContent = SITE.location;
  $("[data-intro]").textContent = SITE.intro;
  $("[data-contact-button]").href = `mailto:${SITE.email}`;
  $("[data-cv-link]").href = safeUrl(SITE.cv);
  const contactCv = $("[data-contact-cv]");
  if (contactCv) contactCv.href = safeUrl(SITE.cv);
  renderPacket();
  $("[data-about-line]").textContent = SITE.aboutLine;
  $("[data-about]").innerHTML = SITE.about.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
  $("[data-focus]").innerHTML = (SITE.focus || []).map((item) => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></article>`).join("");
  renderArchDiagram();
  renderExperience();
  renderStackAndFiltering();
  renderProjects();
  renderProcess();
  $("[data-contact-line]").textContent = SITE.contactLine;
  const emailLink = $("[data-email-link]");
  emailLink.href = `mailto:${SITE.email}`;
  emailLink.innerHTML = `${escapeHtml(SITE.email)} <span aria-hidden="true">↗</span>`;
  $("[data-socials]").innerHTML = (SITE.links || []).map((link) => `<a href="${attr(link.url)}"${isExternal(link.url) ? ' target="_blank" rel="noopener"' : ""}>${escapeHtml(link.label)} ↗</a>`).join("");
  setupProjectDialog();
  setupHeaderAndCopy();
  setupCommandPalette();
}

async function loadSupabaseSite() {
  const fallback = window.SITE_DATA || window.SITE_PRIVATE || {};
  const config = window.SUPABASE_CONFIG;
  if (!config?.url || !config?.key) return fallback;

  const endpoint = `${config.url.replace(/\/+$/, "")}/rest/v1/portfolio_content?select=id,content`;
  const request = fetch(endpoint, {
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`
    }
  }).then((response) => {
    if (!response.ok) throw new Error(`Supabase request failed: ${response.status}`);
    return response.json();
  });
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Supabase request timed out")), 2500));

  try {
    const rows = await Promise.race([request, timeout]);
    if (!Array.isArray(rows) || rows.length === 0) return fallback;
    const site = { ...fallback };
    rows.forEach((row) => {
      if (!row || !row.id) return;
      if (row.id === "site" && row.content && typeof row.content === "object" && !Array.isArray(row.content)) Object.assign(site, row.content);
      else site[row.id] = row.content;
    });
    return site;
  } catch (error) {
    console.warn("Using local portfolio data because Supabase is unavailable.", error);
    return fallback;
  }
}

function setupSheetPeel() {
  const peels = $$("[data-sheet-peel]");
  const wipe = $("[data-sheet-wipe]");
  const flipTo = (url, origin = "100% 100%") => {
    if (!wipe || reducedMotion()) { window.location.href = url; return; }
    wipe.style.setProperty("--wipe-origin", origin);
    wipe.classList.add("is-active");
    setTimeout(() => { window.location.href = url; }, 310);
  };
  peels.forEach((peel) => {
    peel.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      flipTo(peel.href, peel.dataset.peelOrigin || "100% 100%");
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.altKey && e.shiftKey && e.code === "KeyF") {
      e.preventDefault();
      const first = peels[0];
      flipTo(first ? first.href : "photography.html", first?.dataset.peelOrigin || "100% 0%");
    }
  });
}

async function initializeSite() {
  SITE = await loadSupabaseSite();
  renderNavigation();
  renderShared();
  renderCv();
  setupMotion();
  setupSheetPeel();
}

initializeSite();
