let SITE = window.SITE_DATA || window.SITE_PRIVATE || {};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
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

function renderNavigation() {
  const nav = $("[data-nav]");
  if (!nav) return;
  const items = [{ href: "#about", label: "About" }, { href: "#experience", label: "Experience" }, { href: "#projects", label: "Projects" }, ...(hasPhotos() ? [{ href: "photography.html", label: "Photography" }] : []), { href: "#contact", label: "Contact" }];
  nav.innerHTML = items.map((item) => `<a href="${attr(item.href)}">${escapeHtml(item.label)}</a>`).join("");
}

function renderShared() {
  $$('[data-brand]').forEach((element) => { element.textContent = SITE.name.toUpperCase(); });
  $$('[data-footer]').forEach((element) => { element.textContent = `© ${new Date().getFullYear()} ${SITE.name}`; });
  const menu = $(".menu-toggle");
  const nav = $(".site-nav");
  if (menu && nav) {
    menu.addEventListener("click", () => { const open = nav.classList.toggle("open"); document.body.classList.toggle("menu-open", open); menu.setAttribute("aria-expanded", String(open)); });
    nav.addEventListener("click", (event) => { if (event.target.closest("a")) { nav.classList.remove("open"); document.body.classList.remove("menu-open"); menu.setAttribute("aria-expanded", "false"); } });
  }
}

function renderPacket() {
  const packet = SITE.packet;
  const target = $("[data-packet]");
  if (!packet || !target) return;
  const fields = (packet.fields || []).map(([key, value], index, all) => `  <span class="k">"${escapeHtml(key)}"</span>: <span class="s">"${escapeHtml(value)}"</span>${index < all.length - 1 ? "," : ""}`).join("\n");
  target.innerHTML = `<div class="packet"><div class="packet-body"><div class="packet-head"><span><b>PUBLISH</b> ${escapeHtml(packet.topic)}</span><span>${escapeHtml(packet.meta)}</span></div><pre class="packet-json">{\n${fields}\n}</pre></div></div><a class="packet-note" href="mailto:${escapeHtml(SITE.email)}">MESSAGE RECEIVED<br>reply to: email ↗</a>`;
}

function renderExperience() {
  $("[data-experience]").innerHTML = (SITE.experience || []).map((item) => `<article class="timeline-item"><div class="timeline-period">${escapeHtml(item.period)}</div><div><h3>${escapeHtml(item.role)}</h3><p class="timeline-company">${escapeHtml(item.company)}</p><div class="pbo"><div><span>Problem</span><p>${escapeHtml(item.problem)}</p></div><div><span>Built</span><p>${escapeHtml(item.built)}</p></div><div class="outcome"><span>Outcome</span><p>${escapeHtml(item.outcome)}</p></div></div>${item.more?.length ? `<ul class="timeline-duties">${item.more.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>` : ""}</div><div class="tag-list">${tags(item.tech)}</div></article>`).join("");
  $("[data-education]").innerHTML = (SITE.education || []).map((item) => `<article class="education"><p class="topic">education</p><h3>${escapeHtml(item.school)}</h3><p class="education-meta">${escapeHtml(item.degree)} · ${escapeHtml(item.period)}</p><p class="muted">${escapeHtml(item.detail)}</p></article>`).join("");
  $("[data-awards]").innerHTML = (SITE.awards || []).map((award) => `<span>${escapeHtml(award)}</span>`).join("");
}

function renderProjects() {
  $("[data-projects]").innerHTML = SITE.projects.map((project, index) => `<article class="project-card${project.featured ? " featured" : ""}"><img src="${attr(imageSource(project.image, project.name, 165 + index * 30))}" alt="${escapeHtml(project.name)} preview" loading="lazy" decoding="async" width="1280" height="720"><div class="project-card-content"><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(project.short)}</p><p class="project-role">${escapeHtml(project.role)}</p><div class="tag-list">${tags(project.stack)}</div></div><button class="project-open" type="button" data-project-index="${index}" aria-haspopup="dialog"><span class="visually-hidden">Open details: ${escapeHtml(project.name)}</span></button></article>`).join("");
  $$("[data-projects] img").forEach((image, index) => setImageFallback(image, SITE.projects[index].name, 165 + index * 30));
}

function renderPhotoTeaser() {
  const teaser = $("[data-photo-teaser]");
  if (!hasPhotos()) { teaser.remove(); return; }
  const srcset = (photo) => { const long = Math.max(photo.w, photo.h); return [800, 2048].map((size) => `${photo.file}-${size}.webp ${Math.round(photo.w * size / long)}w`).join(", "); };
  $("[data-teaser-photos]").innerHTML = photoData().highlights.filter((photo, index, all) => all.findIndex((other) => other.slug === photo.slug) === index).slice(0, 3).map((photo) => `<li style="--ar: ${photo.w / photo.h}"><img src="${attr(photo.file)}-800.webp" srcset="${attr(srcset(photo))}" sizes="(min-width: 901px) 200px, 40vw" width="${photo.w}" height="${photo.h}" alt="${escapeHtml(photo.alt)}" loading="lazy" decoding="async"></li>`).join("");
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
}

function setupProjectDialog() {
  const dialog = $("[data-project-dialog]");
  const body = $("[data-dialog-body]");
  if (!dialog || !body) return;
  $("[data-projects]").addEventListener("click", (event) => {
    const card = event.target.closest("[data-project-index]");
    if (!card) return;
    const project = SITE.projects[Number(card.dataset.projectIndex)];
    const link = (url, cls, label) => (url ? `<a class="button ${cls}" href="${attr(url)}" target="_blank" rel="noopener">${label} ↗</a>` : "");
    body.innerHTML = `<div class="dialog-content"><img src="${attr(imageSource(project.image, project.name, 165))}" alt="${escapeHtml(project.name)} preview"><h3>${escapeHtml(project.name)}</h3><p>${escapeHtml(project.role)}</p><h4>Stack</h4><div class="tag-list">${tags(project.stack)}</div><h4>Key features</h4><ul>${(project.features || []).map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul>${project.challenge ? `<h4>Challenge</h4><p>${escapeHtml(project.challenge)}</p>` : ""}${project.contribution ? `<h4>Contribution</h4><p>${escapeHtml(project.contribution)}</p>` : ""}<div class="dialog-links">${link(project.github, "button-primary", "View code")}${link(project.demo, "button-secondary", "Live demo")}</div></div>`;
    setImageFallback($(".dialog-content img"), project.name, 165);
    dialog.showModal();
  });
  $("[data-dialog-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
}

function setupReveal() {
  const items = $$(".reveal");
  if (!("IntersectionObserver" in window)) { items.forEach((item) => item.classList.add("in")); return; }
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("in"); observer.unobserve(entry.target); } }), { threshold: .08 });
  items.forEach((item) => observer.observe(item));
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
  setupReveal();
}

initializeSite();
