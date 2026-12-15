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
const placeholder = (label, hue = 165) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="hsl(${hue},24%,72%)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="42" fill="hsl(${hue},35%,22%)">${escapeHtml(label)}</text></svg>`)}`;
const imageSource = (src, label, hue) => src || placeholder(label, hue);
const photoData = () => window.PHOTO_DATA;
const hasPhotos = () => Array.isArray(photoData()?.shoots) && photoData().shoots.length > 0;

function setImageFallback(image, label, hue) {
  image.addEventListener("error", () => { image.src = placeholder(label, hue); }, { once: true });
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

function renderNavigation() {
  const nav = $("[data-nav]");
  if (!nav) return;
  const items = [
    { href: "#about", label: "About" },
    { href: "#experience", label: "Experience" },
    { href: "#projects", label: "Projects" },
    ...(hasPhotos() ? [{ href: "photography.html", label: "Photography" }] : []),
    { href: "#contact", label: "Contact" }
  ];
  nav.innerHTML = items.map((item) => `<a href="${attr(item.href)}">${escapeHtml(item.label)}</a>`).join("");
}

function renderShared() {
  $$('[data-brand]').forEach((element) => { element.textContent = SITE.name.toUpperCase(); });
  $$('[data-footer]').forEach((element) => { element.textContent = `© ${new Date().getFullYear()} ${SITE.name}`; });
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

  const formatFields = (fields = []) => fields.map(([key, value], index, all) =>
    `  <span class="k">"${escapeHtml(key)}"</span>: <span class="s">"${escapeHtml(value)}"</span>${index < all.length - 1 ? "," : ""}`
  ).join("\n");

  const initial = tabs[0];
  target.innerHTML = `
    <div class="packet">
      <div class="packet-body">
        <div class="packet-bar">
          <span class="packet-live"><i class="live-dot" aria-hidden="true"></i> LIVE BROKER</span>
          ${tabs.length > 1 ? `<div class="packet-tabs" role="tablist" aria-label="MQTT topic payloads">${tabs.map((t, i) => `<button type="button" class="packet-tab${i === 0 ? " is-active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-packet-tab="${i}">${escapeHtml(t.label)}</button>`).join("")}</div>` : ""}
        </div>
        <div class="packet-head">
          <span data-packet-topic><b>PUBLISH</b> ${escapeHtml(initial.topic)}</span>
          <span data-packet-meta>${escapeHtml(initial.meta)}</span>
        </div>
        <pre class="packet-json" data-packet-json>{\n${formatFields(initial.fields)}\n}</pre>
      </div>
    </div>
    <div class="packet-notes">
      <button class="packet-copy" type="button" data-packet-copy>COPY EMAIL</button>
      <a class="packet-note" href="mailto:${escapeHtml(SITE.email)}">MESSAGE RECEIVED<br>reply to: email ↗</a>
    </div>
  `;

  const tabBtns = $$("[data-packet-tab]", target);
  const topicEl = $("[data-packet-topic]", target);
  const metaEl = $("[data-packet-meta]", target);
  const jsonEl = $("[data-packet-json]", target);

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.packetTab);
      const item = tabs[idx];
      if (!item) return;
      tabBtns.forEach((b, i) => {
        const active = i === idx;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      topicEl.innerHTML = `<b>PUBLISH</b> ${escapeHtml(item.topic)}`;
      metaEl.textContent = item.meta;
      jsonEl.classList.add("is-swapping");
      setTimeout(() => {
        jsonEl.innerHTML = `{\n${formatFields(item.fields)}\n}`;
        jsonEl.classList.remove("is-swapping");
      }, reducedMotion() ? 0 : 120);
    });
  });

  const copyBtn = $("[data-packet-copy]", target);
  if (copyBtn) {
    copyBtn.addEventListener("click", () => copyText(SITE.email, copyBtn, copyBtn, "COPY EMAIL", "COPIED ✓"));
  }
}

function renderArchDiagram() {
  const host = $("[data-arch-diagram]");
  if (!host) return;

  const flows = [
    {
      id: "status",
      topic: "machine/+/status",
      dir: "up",
      summary: "Retained machine telemetry, live cycle state & health over QoS 1 to web dashboards."
    },
    {
      id: "log",
      topic: "machine/+/log",
      dir: "up",
      summary: "Structured C++ / Qt diagnostics & batch history streamed centrally into web logs."
    },
    {
      id: "cmd",
      topic: "machine/+/cmd",
      dir: "down",
      summary: "Authenticated remote commands dispatched from the web console back to machine firmware."
    }
  ];

  host.innerHTML = `
    <div class="arch-head">
      <div>
        <span class="arch-kicker">SYSTEM ARCHITECTURE · 8 MQTT TOPICS</span>
        <h3>Machines, Firmware & Web in One Loop</h3>
      </div>
      <div class="arch-pills" role="group" aria-label="MQTT topic flow">
        ${flows.map((f, i) => `<button type="button" class="arch-pill${i === 0 ? " is-active" : ""}" data-flow="${escapeHtml(f.id)}" data-dir="${escapeHtml(f.dir)}" aria-pressed="${i === 0 ? "true" : "false"}">${escapeHtml(f.topic)}</button>`).join("")}
      </div>
    </div>
    <div class="arch-canvas" data-dir="up">
      <svg class="arch-svg" viewBox="0 0 920 190" role="img" aria-label="Diagram connecting 4 industrial machines using Qt and C++, through a Mosquitto MQTT broker with 8 topics, to a Web dashboard and logs">
        <defs>
          <marker id="arrow-up" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#f0d06e"/>
          </marker>
          <marker id="arrow-down" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="#df6847"/>
          </marker>
        </defs>
        <!-- Upstream lines (Machines -> Broker -> Web) -->
        <path class="arch-track track-up" d="M250,76 L340,76" marker-end="url(#arrow-up)"/>
        <path class="arch-track track-up" d="M580,76 L670,76" marker-end="url(#arrow-up)"/>
        <path class="arch-pulse pulse-up" d="M250,76 L340,76"/>
        <path class="arch-pulse pulse-up" d="M580,76 L670,76"/>

        <!-- Downstream lines (Web -> Broker -> Machines) -->
        <path class="arch-track track-down" d="M670,114 L580,114" marker-end="url(#arrow-down)"/>
        <path class="arch-track track-down" d="M340,114 L250,114" marker-end="url(#arrow-down)"/>
        <path class="arch-pulse pulse-down" d="M670,114 L580,114"/>
        <path class="arch-pulse pulse-down" d="M340,114 L250,114"/>

        <!-- Node 1: Industrial Machines -->
        <g class="arch-node" transform="translate(20, 26)">
          <rect width="230" height="138" rx="2" fill="#102c2a" stroke="#f0d06e" stroke-width="2"/>
          <text x="18" y="32" fill="#f0d06e" font-family="DM Mono, monospace" font-size="11" font-weight="500">EDGE · 4 MACHINES</text>
          <text x="18" y="64" fill="#f7f6f1" font-family="Space Grotesk, Manrope, sans-serif" font-size="19" font-weight="700">Machine &amp; Firmware</text>
          <text x="18" y="92" fill="rgba(247,246,241,0.75)" font-family="Manrope, sans-serif" font-size="13">Qt Control UI · C/C++</text>
          <text x="18" y="114" fill="rgba(247,246,241,0.65)" font-family="DM Mono, monospace" font-size="11">CMake · Linux · Commissioning</text>
        </g>

        <!-- Node 2: Mosquitto Broker -->
        <g class="arch-node arch-node-center" transform="translate(345, 20)">
          <rect width="230" height="150" rx="2" fill="#f0d06e" stroke="#f7f6f1" stroke-width="2"/>
          <text x="18" y="34" fill="#173f3d" font-family="DM Mono, monospace" font-size="11" font-weight="500">BROKER · QOS 1</text>
          <text x="18" y="68" fill="#17211f" font-family="Space Grotesk, Manrope, sans-serif" font-size="21" font-weight="700">Mosquitto MQTT</text>
          <text x="18" y="96" fill="#173f3d" font-family="Manrope, sans-serif" font-size="13" font-weight="600">8 Shared Topics · Specs</text>
          <text x="18" y="122" fill="#173f3d" font-family="DM Mono, monospace" font-size="11">SW ↔ FW ↔ Web Contract</text>
        </g>

        <!-- Node 3: Web System -->
        <g class="arch-node" transform="translate(670, 26)">
          <rect width="230" height="138" rx="2" fill="#102c2a" stroke="#df6847" stroke-width="2"/>
          <text x="18" y="32" fill="#df6847" font-family="DM Mono, monospace" font-size="11" font-weight="500">CLOUD · CONTROL</text>
          <text x="18" y="64" fill="#f7f6f1" font-family="Space Grotesk, Manrope, sans-serif" font-size="19" font-weight="700">Web System</text>
          <text x="18" y="92" fill="rgba(247,246,241,0.75)" font-family="Manrope, sans-serif" font-size="13">Live Dashboards · Central Logs</text>
          <text x="18" y="114" fill="rgba(247,246,241,0.65)" font-family="DM Mono, monospace" font-size="11">Remote Control · REST / API</text>
        </g>
      </svg>
    </div>
    <p class="arch-summary" data-arch-summary>${escapeHtml(flows[0].summary)}</p>
  `;

  const canvas = $(".arch-canvas", host);
  const summary = $("[data-arch-summary]", host);
  const pills = $$("[data-flow]", host);
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const flow = flows.find((f) => f.id === pill.dataset.flow);
      if (!flow) return;
      pills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", String(active));
      });
      canvas.dataset.dir = flow.dir;
      summary.textContent = flow.summary;
    });
  });
}

function renderExperience() {
  $("[data-experience]").innerHTML = (SITE.experience || []).map((item) => `
    <article class="timeline-item">
      <div class="timeline-period">${escapeHtml(item.period)}</div>
      <div>
        <h3>${escapeHtml(item.role)}</h3>
        <p class="timeline-company">${escapeHtml(item.company)}</p>
        <div class="pbo">
          <div><span>Problem</span><p>${escapeHtml(item.problem)}</p></div>
          <div><span>Built</span><p>${escapeHtml(item.built)}</p></div>
          <div class="outcome"><span>Outcome</span><p>${escapeHtml(item.outcome)}</p></div>
        </div>
        ${item.more?.length ? `<ul class="timeline-duties">${item.more.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>` : ""}
      </div>
      <div class="tag-list">${tags(item.tech)}</div>
    </article>
  `).join("");
  $("[data-education]").innerHTML = (SITE.education || []).map((item) => `
    <article class="education">
      <p class="topic">education</p>
      <h3>${escapeHtml(item.school)}</h3>
      <p class="education-meta">${escapeHtml(item.degree)} · ${escapeHtml(item.period)}</p>
      <p class="muted">${escapeHtml(item.detail)}</p>
    </article>
  `).join("");
  $("[data-awards]").innerHTML = (SITE.awards || []).map((award) => `<span>${escapeHtml(award)}</span>`).join("");
}

function renderProjects() {
  const grid = $("[data-projects]");
  grid.innerHTML = SITE.projects.map((project, index) => {
    const posterSrc = imageSource(project.poster || project.image, project.name, 165 + index * 30);
    const gifSrc = project.image || "";
    const hasGif = gifSrc && project.poster && gifSrc !== project.poster;
    return `
      <article class="project-card${project.featured ? " featured" : ""}" data-card-index="${index}">
        <div class="project-media-wrap">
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
          ${hasGif ? `<button class="gif-toggle" type="button" data-gif-toggle aria-pressed="false" aria-label="Play animated preview for ${escapeHtml(project.name)}">▶ PREVIEW</button>` : ""}
        </div>
        <div class="project-card-content">
          <h3>${escapeHtml(project.name)}</h3>
          <p>${escapeHtml(project.short)}</p>
          <p class="project-role">${escapeHtml(project.role)}</p>
          <div class="tag-list">${tags(project.stack)}</div>
        </div>
        <button class="project-open" type="button" data-project-index="${index}" aria-haspopup="dialog">
          <span class="visually-hidden">Open details: ${escapeHtml(project.name)}</span>
        </button>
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

    let pinned = false;
    const setPlaying = (play) => {
      if (play && reducedMotion() && !pinned) return;
      img.src = play ? gif : poster;
      card.classList.toggle("is-playing", play);
      toggle.setAttribute("aria-pressed", String(play));
      toggle.textContent = play ? "● LIVE" : "▶ PREVIEW";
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

function renderPhotoTeaser() {
  const teaser = $("[data-photo-teaser]");
  if (!hasPhotos()) { teaser.remove(); return; }
  const srcset = (photo) => {
    const long = Math.max(photo.w, photo.h);
    return [800, 2048].map((size) => `${photo.file}-${size}.webp ${Math.round(photo.w * size / long)}w`).join(", ");
  };
  $("[data-teaser-photos]").innerHTML = photoData().highlights
    .filter((photo, index, all) => all.findIndex((other) => other.slug === photo.slug) === index)
    .slice(0, 3)
    .map((photo) => `<li style="--ar: ${photo.w / photo.h}"><a href="photography.html?shoot=${encodeURIComponent(photo.slug)}" aria-label="${escapeHtml(photo.alt)}"><img src="${attr(photo.file)}-800.webp" srcset="${attr(srcset(photo))}" sizes="(min-width: 901px) 200px, 40vw" width="${photo.w}" height="${photo.h}" alt="${escapeHtml(photo.alt)}" loading="lazy" decoding="async"></a></li>`)
    .join("");

  const chipsHost = $("[data-teaser-chips]");
  if (chipsHost) {
    const featuredEvents = [
      { slug: "atvncg", label: "ATVNCG", color: "#e6391f" },
      { slug: "bhbh", label: "Bách Hoa Bộ Hành", color: "#d9402a" },
      { slug: "flob-tour", label: "The Flob Tour", color: "#e9b949" },
      { slug: "cam-by-8", label: "CAM by 8", color: "#e88c48" },
      { slug: "5am-concert", label: "5AM Concert", color: "#f58442" }
    ];
    chipsHost.innerHTML = featuredEvents.map((ev) =>
      `<a class="teaser-chip" href="photography.html?shoot=${encodeURIComponent(ev.slug)}" style="--chip:${ev.color}"><i aria-hidden="true"></i>${escapeHtml(ev.label)}</a>`
    ).join("");
  }

  teaser.hidden = false;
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
  renderPacket();
  $("[data-about-line]").textContent = SITE.aboutLine;
  $("[data-about]").innerHTML = SITE.about.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("");
  $("[data-focus]").innerHTML = (SITE.focus || []).map((item) => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></article>`).join("");
  renderArchDiagram();
  renderExperience();
  $("[data-stack]").innerHTML = (SITE.stack || []).map((layer) => `<div class="layer${layer.edge ? " edge" : ""}"><h3>${escapeHtml(layer.group)}</h3><div class="tag-list">${tags(layer.items)}</div></div>`).join("");
  renderProjects();
  $("[data-process]").innerHTML = SITE.process.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  $("[data-process-note]").textContent = SITE.processNote;
  renderPhotoTeaser();
  $("[data-contact-line]").textContent = SITE.contactLine;
  const emailLink = $("[data-email-link]");
  emailLink.href = `mailto:${SITE.email}`;
  emailLink.innerHTML = `${escapeHtml(SITE.email)} <span aria-hidden="true">↗</span>`;
  $("[data-socials]").innerHTML = (SITE.links || []).map((link) => `<a href="${attr(link.url)}"${isExternal(link.url) ? ' target="_blank" rel="noopener"' : ""}>${escapeHtml(link.label)} ↗</a>`).join("");
  setupProjectDialog();
  setupHeaderAndCopy();
}

function setupProjectDialog() {
  const dialog = $("[data-project-dialog]");
  const body = $("[data-dialog-body]");
  if (!dialog || !body) return;

  const closeDialog = () => {
    if (!dialog.open) return;
    if (reducedMotion()) { dialog.close(); return; }
    dialog.classList.add("is-closing");
    setTimeout(() => {
      dialog.classList.remove("is-closing");
      dialog.close();
    }, 180);
  };

  $("[data-projects]").addEventListener("click", (event) => {
    const card = event.target.closest("[data-project-index]");
    if (!card) return;
    const project = SITE.projects[Number(card.dataset.projectIndex)];
    const modalImg = reducedMotion() ? (project.poster || project.image) : (project.image || project.poster);
    const link = (url, cls, label) => (url ? `<a class="button ${cls}" href="${attr(url)}" target="_blank" rel="noopener">${label} ↗</a>` : "");
    body.innerHTML = `<div class="dialog-content"><img src="${attr(imageSource(modalImg, project.name, 165))}" alt="${escapeHtml(project.name)} preview"><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(project.role)}</p><h4>Stack</h4><div class="tag-list">${tags(project.stack)}</div><h4>Key features</h4><ul>${(project.features || []).map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul>${project.challenge ? `<h4>Challenge</h4><p>${escapeHtml(project.challenge)}</p>` : ""}${project.contribution ? `<h4>Contribution</h4><p>${escapeHtml(project.contribution)}</p>` : ""}<div class="dialog-links">${link(project.github, "button-primary", "View code")}${link(project.demo, "button-secondary", "Live demo")}</div></div>`;
    setImageFallback($(".dialog-content img"), project.name, 165);
    dialog.showModal();
  });
  $("[data-dialog-close]").addEventListener("click", closeDialog);
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); closeDialog(); });
  dialog.addEventListener("click", (event) => { if (event.target === dialog) closeDialog(); });
}

function setupHeaderAndCopy() {
  const progress = $(".scroll-progress");
  const navLinks = $$("[data-nav] a[href^='#']");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);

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
        navLinks.forEach((a) => {
          const match = a.getAttribute("href") === id;
          a.classList.toggle("is-active", match);
          if (match) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }
    }, { rootMargin: "-30% 0px -55% 0px" });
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

function setupRevealFallback() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach((item) => item.classList.add("in")); return; }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add("in"); observer.unobserve(entry.target); }
  }), { threshold: .08 });
  items.forEach((item) => observer.observe(item));
}

function setupMotion() {
  if (!window.gsap || !window.ScrollTrigger || reducedMotion()) {
    setupRevealFallback();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("gsap-on");
  $$(".reveal").forEach((el) => el.classList.add("in"));

  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const heroTl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.45, clearProps: "transform,opacity" } });
    heroTl
      .from(".hero-copy .eyebrow", { opacity: 0, y: 10, duration: 0.35 })
      .from(".hero-copy h1", { opacity: 0, y: 16 }, "-=0.22")
      .from(".hero-thesis, .hero-intro", { opacity: 0, y: 12, stagger: 0.06 }, "-=0.25")
      .from(".hero-actions, .cv-link", { opacity: 0, y: 10, stagger: 0.05 }, "-=0.25")
      .from(".packet-wrap", { opacity: 0, y: 16, scale: 0.98 }, "-=0.35");

    const staggerGroup = (selector, triggerSelector) => {
      const els = $$(selector);
      if (!els.length) return;
      gsap.from(els, {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: triggerSelector || els[0], start: "top 86%", once: true }
      });
    };

    staggerGroup(".band-grid article", ".band-grid");
    staggerGroup(".timeline-item", ".timeline");
    staggerGroup(".layer", ".stack");
    staggerGroup(".project-card", ".project-grid");
    staggerGroup(".process-list li", ".process-list");
  });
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

async function initializeSite() {
  SITE = await loadSupabaseSite();
  renderNavigation();
  renderShared();
  renderCv();
  setupMotion();
}

initializeSite();
