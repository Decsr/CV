(() => {
  const data = window.PHOTO_DATA;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const SIZES = [800, 2048];
  const GAP = 8;

  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v != null) node.setAttribute(k, v);
    }
    node.append(...kids);
    return node;
  };
  const svgEl = (pathMarkup, label) => {
    const wrap = document.createElement('span');
    wrap.className = 'ev-emblem';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"${label ? ` aria-label="${label}"` : ''}>${pathMarkup}</svg>`;
    return wrap;
  };
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const href = (slug) => `photography.html?shoot=${encodeURIComponent(slug)}`;

  /* Event visual themes: researched palettes, Vietnamese-safe display fonts, bespoke SVG emblems, and flagship generated artwork banners. */
  const EMBLEMS = {
    shield: '<path d="M12 2.5L4 6v5.5c0 5 3.4 9.2 8 10.5 4.6-1.3 8-5.5 8-10.5V6l-8-3.5z"/><path d="M12 7.5c1.8 2 2.5 3.6 2.5 5.2a2.5 2.5 0 1 1-5 0c0-1.6.7-3.2 2.5-5.2z" fill="currentColor" stroke="none"/>',
    theatre: '<path d="M12 2l2.1 5.9L20 6l-2.9 5.5L22 14l-5.7 1.6L18 21l-5.2-3.4L12 22l-.8-4.4L6 21l1.7-5.4L2 14l4.9-2.5L4 6l5.9 1.9z"/>',
    vinyl: '<circle cx="10.5" cy="12" r="7.5"/><circle cx="10.5" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M19 4.5a5 5 0 0 0 0 8 4 4 0 0 1 0-8z" fill="currentColor" stroke="none"/>',
    bolt: '<path d="M13.5 2L5.5 13h6l-1 9 8-11h-6z" fill="currentColor" stroke="none"/>',
    lotus: '<path d="M12 4c2.2 2.8 3 5.2 3 7.5 0 2-1.3 3.5-3 3.5s-3-1.5-3-3.5C9 9.2 9.8 6.8 12 4z"/><path d="M5.5 8.5c2.6.8 4.4 2.4 5.2 4.6M18.5 8.5c-2.6.8-4.4 2.4-5.2 4.6"/><path d="M4 15.5c2.5.4 5 1.5 8 3.5 3-2 5.5-3.1 8-3.5"/>',
    drum: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.3 6.3l2.1 2.1M15.6 15.6l2.1 2.1M17.7 6.3l-2.1 2.1M8.4 15.6l-2.1 2.1"/>',
    blossom: '<circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/><path d="M12 3.5c1.5 0 2.5 1.6 1.8 3.2L12 10l-1.8-3.3C9.5 5.1 10.5 3.5 12 3.5zM20 9.5c.5 1.4-.6 2.9-2.4 2.7L14 11.7l2.5-2.7c1.2-1.3 3-.9 3.5.5zM17 19c-1.1 1-2.9.4-3.3-1.3L13 14l3.7 1.3c1.6.6 1.5 2.7.3 3.7zM7 19c-1.2-1-1.3-3.1.3-3.7L11 14l-.7 3.7C9.9 19.4 8.1 20 7 19zM4 9.5c.5-1.4 2.3-1.8 3.5-.5L10 11.7l-3.6.5C4.6 12.4 3.5 10.9 4 9.5z"/>',
    sunleaf: '<path d="M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1M3 12h3M18 12h3"/><path d="M8.5 19.5c0-4.2 3.3-7.5 7.5-7.5 0 4.2-3.3 7.5-7.5 7.5z"/><path d="M8.5 19.5L13 15"/>',
    grad: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14 2.5 9.5z"/><path d="M6.5 11.5v4.8c0 1.6 2.5 2.7 5.5 2.7s5.5-1.1 5.5-2.7v-4.8M20 10.5v5.5"/>',
    beams: '<path d="M4 20L10.5 4h3L20 20M7.5 20L14 4M16.5 20L10 4"/><circle cx="12" cy="5.5" r="1.5" fill="currentColor" stroke="none"/>',
    chili: '<path d="M16.5 5c1.2-1 2.8-1 4 0M17.5 5.5c.6 5.5-3.2 12-11.5 14 2.5-3.2 4.3-6.4 5-10.2.5-2.6 3.5-4.8 6.5-3.8z" fill="currentColor" fill-opacity="0.22"/><path d="M16.5 5c1.2-1 2.8-1 4 0M17.5 5.5c.6 5.5-3.2 12-11.5 14 2.5-3.2 4.3-6.4 5-10.2.5-2.6 3.5-4.8 6.5-3.8z"/>',
    cactus: '<path d="M12 20V5a2 2 0 0 1 4 0v15M12 12H8a2 2 0 0 1-2-2V8.5M16 11h2.5a1.5 1.5 0 0 0 1.5-1.5V8M7 20h12"/>',
    viewfinder: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><circle cx="12" cy="12" r="2.8"/>',
    pick: '<path d="M12 3.5c4.6 0 7.5 2.2 7.5 6 0 4.3-4.6 9.8-7.5 11-2.9-1.2-7.5-6.7-7.5-11 0-3.8 2.9-6 7.5-6z"/><circle cx="12" cy="10" r="2.2"/>',
    dawn: '<path d="M3 16h18M6.5 16a5.5 5.5 0 0 1 11 0"/><path d="M12 4.5v3M6.3 7.8l1.8 1.8M17.7 7.8l-1.8 1.8M4 19.5h16"/>',
    note: '<path d="M9.5 17.5V6l9-2v11.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="16" cy="15.5" r="2.5"/>',
    film: '<rect x="3.5" y="5" width="17" height="14" rx="1"/><path d="M7.5 5v14M16.5 5v14M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4"/>',
  };

  const EVENT_THEMES = {
    'atvncg': {
      bg: '#120606', accent: '#e6391f', accent2: '#f5c16c', ink: '#fbf7f2',
      font: 'ev-condensed', kicker: 'CALL ME BY FIRE · CONCERT',
      banner: 'assets/photography/labels/atvncg.webp', emblem: EMBLEMS.shield, pattern: 'banner'
    },
    'cam-by-8': {
      bg: '#0c1324', accent: '#e88c48', accent2: '#d8b979', ink: '#f8f3eb',
      font: 'ev-heritage', kicker: '8 THE THEATRE · SYMPHONY',
      banner: 'assets/photography/labels/cam-by-8.webp', emblem: EMBLEMS.theatre, pattern: 'banner'
    },
    'mtvl': {
      bg: '#121c2e', accent: '#e8b85c', accent2: '#a6c0d8', ink: '#f4f6fa',
      font: 'ev-poetic', kicker: 'MINH TỐC & LAM · INTIMATE',
      banner: null, emblem: EMBLEMS.vinyl, pattern: 'pat-mtvl'
    },
    'flob-tour': {
      bg: '#140505', accent: '#d62828', accent2: '#e9b949', ink: '#f8f2ea',
      font: 'ev-condensed', kicker: 'TRỜI ĐÁNH · ROCK TOUR',
      banner: 'assets/photography/labels/flob-tour.webp', emblem: EMBLEMS.bolt, pattern: 'banner'
    },
    'bhbh': {
      bg: '#240808', accent: '#d9402a', accent2: '#f0c467', ink: '#fbf4e9',
      font: 'ev-heritage', kicker: 'PARADE OF FLOWERS · CỔ PHỤC',
      banner: 'assets/photography/labels/bhbh.webp', emblem: EMBLEMS.lotus, pattern: 'banner'
    },
    'lion-dance': {
      bg: '#170705', accent: '#e02418', accent2: '#f5c542', ink: '#faf4eb',
      font: 'ev-bold', kicker: 'LÂN SƯ RỒNG · ARENA',
      banner: 'assets/photography/labels/lion-dance.webp', emblem: EMBLEMS.drum, pattern: 'banner'
    },
    'fptu-spring': {
      bg: '#1f0b04', accent: '#f26f21', accent2: '#ffd24c', ink: '#fff6ec',
      font: 'ev-bold', kicker: 'FPTU TẾT · SPRING CAMPUS',
      banner: null, emblem: EMBLEMS.blossom, pattern: 'pat-fptu'
    },
    'early-summer': {
      bg: '#101d15', accent: '#9bd198', accent2: '#d4b5f5', ink: '#f3f7f2',
      font: 'ev-poetic', kicker: 'BOTANICAL CONCEPT · FOREST',
      banner: null, emblem: EMBLEMS.sunleaf, pattern: 'pat-summer'
    },
    'grad': {
      bg: '#0b162c', accent: '#5b9cf5', accent2: '#e6c878', ink: '#f4f7fc',
      font: 'ev-heritage', kicker: 'MILESTONE · PORTRAITS',
      banner: null, emblem: EMBLEMS.grad, pattern: 'pat-grad'
    },
    'lhthsv': {
      bg: '#0f1029', accent: '#ff3b5c', accent2: '#3b82f6', ink: '#f6f7fb',
      font: 'ev-condensed', kicker: 'LIÊN HOAN TIẾNG HÁT SV',
      banner: null, emblem: EMBLEMS.beams, pattern: 'pat-lhthsv'
    },
    'ot-cay-xe': {
      bg: '#140907', accent: '#ff2e17', accent2: '#ff9f1c', ink: '#faf4ef',
      font: 'ev-bold', kicker: 'SAIGON INDIE · LIVE BAND',
      banner: 'assets/photography/labels/ot-cay-xe.webp', emblem: EMBLEMS.chili, pattern: 'banner'
    },
    'nha-xuong-rong': {
      bg: '#0d1c14', accent: '#4cd471', accent2: '#ff7eb6', ink: '#f4faf6',
      font: 'ev-pop', kicker: 'SAFEZONE · FAN MEETING',
      banner: 'assets/photography/labels/nha-xuong-rong.webp', emblem: EMBLEMS.cactus, pattern: 'banner'
    },
    'tram-ty': {
      bg: '#120f1c', accent: '#b794f6', accent2: '#e4e2ee', ink: '#f5f4fa',
      font: 'ev-heritage', kicker: 'STREET EDITORIAL · URBAN',
      banner: null, emblem: EMBLEMS.viewfinder, pattern: 'pat-tramty'
    },
    'gnv': {
      bg: '#170c10', accent: '#e3a857', accent2: '#f29bc0', ink: '#fbf4f6',
      font: 'ev-bold', kicker: 'GUITAR NHÂN VĂN · USSH',
      banner: null, emblem: EMBLEMS.pick, pattern: 'pat-gnv'
    },
    '5am-concert': {
      bg: '#0e172a', accent: '#f58442', accent2: '#fcd38d', ink: '#f8f5f0',
      font: 'ev-archival', kicker: 'SPACESPEAKERS · 05:00 ĐÀ LẠT',
      banner: 'assets/photography/labels/5am-concert.webp', emblem: EMBLEMS.dawn, pattern: 'banner'
    },
    'ai-phuong': {
      bg: '#0b132b', accent: '#f7d860', accent2: '#f6f1e3', ink: '#fbf8f0',
      font: 'ev-poetic', kicker: 'INTIMATE STAGE · ACOUSTIC',
      banner: null, emblem: EMBLEMS.note, pattern: 'pat-aiph'
    },
    'other': {
      bg: '#111110', accent: '#f1fb84', accent2: '#efeee8', ink: '#efeee8',
      font: 'ev-archival', kicker: '35MM ARCHIVE · HCMC',
      banner: null, emblem: EMBLEMS.film, pattern: 'pat-other'
    }
  };

  const getTheme = (slug) => (window.PHOTO_DATA?.themes?.[slug]) || EVENT_THEMES[slug] || EVENT_THEMES.other;
  const themeStyle = (t) => `--ev-bg:${t.bg};--ev-accent:${t.accent};--ev-accent2:${t.accent2};--ev-ink:${t.ink}`;

  const stories = data.shoots.filter((s) => s.group === 'story');
  const more = data.shoots.filter((s) => s.group !== 'story');
  const titleOf = (slug) => (data.shoots.find((s) => s.slug === slug) || {}).title || (slug === 'more' ? 'More moments' : '');

  const srcset = (p) => {
    const long = Math.max(p.w, p.h);
    return SIZES.map((s) => `${p.file}-${s}.webp ${Math.round((p.w * s) / long)}w`).join(', ');
  };

  const image = (p, { sizes, eager = false, alt = p.alt }) => {
    const img = el('img', {
      src: `${p.file}-800.webp`,
      srcset: srcset(p),
      sizes,
      width: p.w,
      height: p.h,
      alt,
      decoding: 'async',
    });
    if (eager) img.setAttribute('fetchpriority', 'high');
    else img.setAttribute('loading', 'lazy');
    return img;
  };

  /* Develop on first view: photos start dark and slightly large, then expose once. */
  const developing = reduced.matches ? null : new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        developing.unobserve(target);
        target.classList.add('is-developing');
        target.classList.remove('is-pending');
        setTimeout(() => target.classList.remove('is-developing'), 1300);
      }
    },
    { threshold: 0.12 },
  );
  const develop = (img) => {
    if (!developing) return;
    img.classList.add('is-pending');
    developing.observe(img);
  };

  /* Build a themed event plate (used on Work grid cards, Story banners, and More dividers). */
  const buildPlate = ({ slug, title, metaLine, countLine, variant = 'card', headingTag = 'h3', headingId = null }) => {
    const t = getTheme(slug);
    const plate = el('div', {
      class: `event-plate event-plate--${variant} ${t.pattern || ''}`,
      style: themeStyle(t),
    });
    if (t.banner) {
      plate.style.setProperty('--ev-banner', `url("${t.banner}")`);
      plate.classList.add('has-banner');
    }
    const top = el('div', { class: 'ev-top' }, svgEl(t.emblem), el('span', { class: 'ev-kicker' }, t.kicker));
    const titleEl = el(headingTag, {
      class: `ev-title ${t.font}`,
      ...(headingId ? { id: headingId, tabindex: '-1' } : {}),
    }, title);
    const metaKids = [];
    if (metaLine) metaKids.push(el('span', { class: 'ev-meta-line' }, metaLine));
    if (countLine) metaKids.push(el('span', { class: 'ev-count' }, countLine));
    plate.append(top, titleEl);
    if (metaKids.length) plate.append(el('div', { class: 'ev-meta' }, ...metaKids));
    return plate;
  };

  /* Lightbox photos of the current view, in page order. */
  const all = [];
  let currentShootContext = { slug: 'other', title: 'Dg.Twng' };
  const photoButton = (p, sizes, shootCtx = currentShootContext) => {
    const index = all.length;
    const btn = el('button', { class: 'photo', type: 'button' });
    const img = image(p, { sizes });
    btn.append(img);
    btn.addEventListener('click', () => lightbox.open(index));
    develop(img);
    all.push({ p, btn, shootCtx });
    return btn;
  };

  /* Justified rows. */
  const justifiedRows = (photos, shootCtx = currentShootContext) => {
    const host = el('div', { class: 'rows' });
    const buttons = photos.map((p) => photoButton(p, '100vw', shootCtx));
    const ar = photos.map((p) => p.w / p.h);
    let key = '';
    let timer;

    const layout = () => {
      const W = host.clientWidth;
      if (!W) return;
      const T = innerWidth <= 700 ? 220 : 340;
      const heightFor = (from, to) => {
        let sum = 0;
        for (let i = from; i < to; i++) sum += ar[i];
        return (W - GAP * (to - from - 1)) / sum;
      };
      const lines = [];
      let start = 0;
      while (start < photos.length) {
        let end = start + 1;
        while (end < photos.length && heightFor(start, end) > T) end++;
        let h = heightFor(start, end);
        if (h > T) {
          h = T;
        } else if (end - start > 1 && Math.abs(heightFor(start, end - 1) - T) < Math.abs(h - T)) {
          end--;
          h = heightFor(start, end);
        }
        lines.push({ start, end, h });
        start = end;
      }
      host.replaceChildren(
        ...lines.map(({ start: s, end: e, h }) => {
          const row = el('div', { class: 'row' });
          for (let i = s; i < e; i++) {
            const w = ar[i] * h;
            buttons[i].style.width = `${w}px`;
            buttons[i].style.height = `${h}px`;
            buttons[i].firstChild.setAttribute('sizes', `${Math.round(w)}px`);
            row.append(buttons[i]);
          }
          return row;
        }),
      );
    };
    const relayout = () => {
      const next = `${host.clientWidth}x${innerWidth <= 700}`;
      if (next === key) return;
      key = next;
      layout();
    };
    new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(relayout, key ? 120 : 0);
    }).observe(host);
    return host;
  };

  const meta = (s) => [s.genre, s.year].filter(Boolean).join(' · ');
  const setMeta = (title, description) => {
    document.title = title;
    document.querySelector('meta[name="description"]').setAttribute('content', description);
  };

  /* Highlights strip controls (prev/next + pointer drag-to-scroll). */
  const setupStripControls = (strip) => {
    const prev = $('strip-prev');
    const next = $('strip-next');
    if (!strip || !prev || !next) return;

    const updateButtons = () => {
      const max = strip.scrollWidth - strip.clientWidth - 4;
      prev.disabled = strip.scrollLeft <= 4;
      next.disabled = strip.scrollLeft >= max;
    };
    const step = (dir) => {
      strip.scrollBy({ left: dir * Math.max(260, strip.clientWidth * 0.72), behavior: reduced.matches ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    strip.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons, { passive: true });
    requestAnimationFrame(updateButtons);

    let down = false;
    let startX = 0;
    let startLeft = 0;
    let dragged = false;
    strip.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      down = true;
      dragged = false;
      startX = e.clientX;
      startLeft = strip.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        dragged = true;
        strip.classList.add('is-dragging');
        strip.scrollLeft = startLeft - dx;
      }
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      strip.classList.remove('is-dragging');
      setTimeout(() => { dragged = false; }, 0);
    });
    strip.addEventListener('click', (e) => {
      if (dragged) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  };

  /* Landing */
  const renderLanding = () => {
    const { hero, highlights, services, about, instagram, facebook } = data;
    const book = `Message ${instagram.handle} on Instagram`;

    const heroImg = image(hero, { sizes: '100vw', eager: true });
    $('hero-photo').append(heroImg);
    if (hero.focal) $('hero-photo').style.setProperty('--hero-pos', hero.focal);
    if (hero.spotlight) $('hero-photo').style.setProperty('--spot', hero.spotlight);
    $('lede').textContent = data.tagline;
    for (const [id, label] of [['hero-book', 'Book a shoot on Instagram'], ['rates-book', book], ['contact-book', book]]) {
      $(id).href = instagram.url;
      $(id).textContent = label;
    }

    const strip = $('highlights');
    strip.append(
      ...highlights.map((h) => {
        const ar = h.w / h.h;
        const t = getTheme(h.slug);
        const img = image(h, { sizes: `calc(${ar.toFixed(3)} * clamp(220px, 32vw, 420px))` });
        develop(img);
        const pill = el('span', { class: 'strip-pill', style: `--ev-accent:${t.accent}` }, el('i', { 'aria-hidden': 'true' }), titleOf(h.slug));
        return el(
          'li',
          { style: `--ar: ${ar}` },
          el('a', { href: href(h.slug), 'aria-label': `${titleOf(h.slug)}, ${h.alt}` }, img, pill),
        );
      }),
    );
    setupStripControls(strip);

    $('services').append(
      ...services.items.map((item) => {
        const link = el('a', { class: 'text-link', href: '#work', 'data-genre': item.genre }, `See ${item.genre.toLowerCase()} work`);
        return el('li', {}, el('h3', {}, item.title), el('p', {}, item.text), link);
      }),
    );
    $('rates').textContent = services.note;

    /* Work: genre filter and themed shoot cards */
    const genres = [...new Set(stories.map((s) => s.genre).filter(Boolean))];
    const countOf = (g) => stories.filter((s) => s.genre === g).length;
    const filterBar = $('filters');

    const card = (slug, title, line, count, cover) => {
      const t = getTheme(slug);
      const img = image(cover, { sizes: '(min-width: 1001px) 30vw, (min-width: 601px) 46vw, 92vw', alt: cover.alt });
      develop(img);
      const plate = buildPlate({ slug, title, metaLine: line, countLine: count, variant: 'card', headingTag: 'h3' });
      return el(
        'li',
        { class: 'card-item' },
        el('a', { class: 'card', href: href(slug), style: themeStyle(t) }, el('span', { class: 'card-media' }, img), plate),
      );
    };

    const cards = [];
    for (const s of stories) {
      const lead = s.photos.find((p) => p.lead) || s.photos[0];
      cards.push({ genre: s.genre, node: card(s.slug, s.title, meta(s), plural(s.photos.length, 'photo'), lead) });
    }
    if (more.length) {
      const total = more.reduce((n, s) => n + s.photos.length, 0);
      cards.push({ genre: null, node: card('other', 'More moments', 'Archive · 4 sets', plural(total, 'photo'), more[0].photos[0]) });
      // Fix link of "More moments" card to ?shoot=more
      cards[cards.length - 1].node.querySelector('a').href = href('more');
    }
    $('cards').append(...cards.map((c) => c.node));

    const buttons = ['All', ...genres].map((g) => {
      const n = g === 'All' ? stories.length : countOf(g);
      return el('button', { class: 'filter', type: 'button', 'aria-pressed': String(g === 'All'), 'data-genre': g }, g, el('span', { class: 'count' }, String(n)));
    });
    filterBar.append(...buttons);

    const apply = (genre) => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.genre === genre));
      const nodes = cards.map((c) => c.node);
      if (window.Flip && window.gsap && !reduced.matches) {
        const state = Flip.getState(nodes);
        for (const c of cards) c.node.hidden = genre !== 'All' && c.genre !== genre;
        Flip.from(state, {
          duration: 0.42,
          ease: 'power3.out',
          stagger: 0.02,
          absolute: false,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35, clearProps: 'transform,opacity' }),
          onLeave: (els) => gsap.set(els, { opacity: 0 }),
        });
      } else {
        for (const c of cards) c.node.hidden = genre !== 'All' && c.genre !== genre;
      }
    };
    filterBar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-genre]');
      if (b) apply(b.dataset.genre);
    });
    $('services').addEventListener('click', (e) => {
      const a = e.target.closest('[data-genre]');
      if (a && genres.includes(a.dataset.genre)) apply(a.dataset.genre);
    });

    $('about-text').append(...about.map((t) => el('p', {}, t)));
    $('contact-links').append(
      el('a', { class: 'text-link', href: facebook.url, target: '_blank', rel: 'noopener' }, `${facebook.handle} on Facebook`),
      el('a', { class: 'text-link', href: `mailto:${data.email}` }, data.email),
    );

    setupLandingMotion();
  };

  /* Story: one shoot */
  const applyAmbientTheme = (slug) => {
    const t = getTheme(slug);
    const root = document.documentElement;
    root.classList.add('has-shoot-theme');
    root.style.setProperty('--shoot-accent', t.accent);
    root.style.setProperty('--shoot-accent2', t.accent2);
    root.style.setProperty('--shoot-bg', t.bg);
  };

  const nextLink = (current) => {
    const order = [...stories.map((s) => ({ slug: s.slug, title: s.title })), ...(more.length ? [{ slug: 'more', title: 'More moments' }] : [])];
    const i = order.findIndex((o) => o.slug === current);
    const n = order[(i + 1) % order.length];
    const t = getTheme(n.slug === 'more' ? 'other' : n.slug);
    return el(
      'a',
      { class: 'next', href: href(n.slug), style: `--ev-accent:${t.accent}` },
      el('span', { class: 'next-kicker' }, el('i', { 'aria-hidden': 'true' }), `NEXT SHOOT · ${t.kicker}`),
      el('span', { class: `next-title ${t.font}` }, n.title),
    );
  };
  const back = () => el('a', { class: 'back text-link', href: 'photography.html#work' }, '← Back to all work');

  const renderStory = (shoot) => {
    currentShootContext = { slug: shoot.slug, title: shoot.title };
    applyAmbientTheme(shoot.slug);

    const lead = shoot.photos.find((p) => p.lead) || shoot.photos[0];
    const rest = shoot.photos.filter((p) => p !== lead);
    const portrait = lead.h > lead.w;
    const facts = [['Role', shoot.role], ['Year', shoot.year], ['Genre', shoot.genre], ['Frames', plural(shoot.photos.length, 'photo')]].filter(([, v]) => v != null && v !== '');

    const banner = buildPlate({
      slug: shoot.slug,
      title: shoot.title,
      metaLine: meta(shoot),
      countLine: plural(shoot.photos.length, 'photo'),
      variant: 'story',
      headingTag: 'h1',
      headingId: 'story-title',
    });

    const leadBtn = photoButton(lead, portrait ? '(min-width: 901px) 58vw, 100vw' : '100vw', currentShootContext);
    leadBtn.classList.add('lead-photo');
    leadBtn.style.setProperty('--ar', lead.w / lead.h);
    const text = el('div', { class: 'lead-text' });
    if (facts.length) {
      const dl = el('dl', { class: 'facts' });
      for (const [k, v] of facts) dl.append(el('div', {}, el('dt', {}, k), el('dd', {}, String(v))));
      text.append(dl);
    }
    if (shoot.background) text.append(el('p', { class: 'background' }, shoot.background));

    $('story').append(
      back(),
      banner,
      el('div', { class: `lead-grid${portrait ? ' is-portrait' : ''}` }, leadBtn, text),
    );
    if (rest.length) $('story').append(justifiedRows(rest, currentShootContext));
    $('story').append(nextLink(shoot.slug));
    setMeta(`${shoot.title} — Dg.Twng`, `${shoot.title}: ${plural(shoot.photos.length, 'photo')}${shoot.genre ? `, ${shoot.genre.toLowerCase()} photography` : ''} by Dg.Twng in Ho Chi Minh City.`);
    setupStoryMotion();
  };

  const renderMore = () => {
    applyAmbientTheme('other');
    const banner = buildPlate({
      slug: 'other',
      title: 'More moments',
      metaLine: `${more.length} sets`,
      countLine: plural(more.reduce((n, s) => n + s.photos.length, 0), 'photo'),
      variant: 'story',
      headingTag: 'h1',
      headingId: 'story-title',
    });
    $('story').append(
      back(),
      banner,
      el('p', { class: 'story-intro' }, 'Smaller sets from concerts, fan meetings and the street.'),
    );
    for (const s of more) {
      const ctx = { slug: s.slug, title: s.title };
      const divider = buildPlate({
        slug: s.slug,
        title: s.title,
        metaLine: meta(s),
        countLine: plural(s.photos.length, 'photo'),
        variant: 'more',
        headingTag: 'h2',
        headingId: `set-${s.slug}`,
      });
      $('story').append(
        el('section', { class: 'more-set', 'aria-labelledby': `set-${s.slug}` }, divider, justifiedRows(s.photos, ctx)),
      );
    }
    $('story').append(nextLink('more'));
    setMeta('More moments — Dg.Twng', 'Smaller sets from concerts, fan meetings and the street, photographed by Dg.Twng in Ho Chi Minh City.');
    setupStoryMotion();
  };

  /* GSAP Scroll Motion */
  const setupLandingMotion = () => {
    if (!window.gsap || !window.ScrollTrigger || reduced.matches) return;
    gsap.registerPlugin(ScrollTrigger);
    if (window.Flip) gsap.registerPlugin(Flip);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('.hero-photo img', {
        scale: 1.07,
        yPercent: 4,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
      });
      const cards = document.querySelectorAll('#cards .card-item');
      if (cards.length) {
        gsap.from(cards, {
          opacity: 0,
          y: 20,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#cards', start: 'top 86%', once: true },
        });
      }
    });
  };

  const setupStoryMotion = () => {
    if (!window.gsap || reduced.matches) return;
    gsap.from('.story-banner', { opacity: 0, y: 16, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' });
  };

  /* Lightbox: morphs the clicked photo into the viewer with the View Transitions API. */
  const lightbox = (() => {
    const dlg = $('lightbox');
    const stage = $('lb-stage');
    const count = $('lb-count');
    const badge = $('lb-badge');
    const caption = $('lb-caption');
    const progressFill = $('lb-progress-fill');
    const closeBtn = $('lb-close');
    const controls = [closeBtn, $('lb-prev'), $('lb-next')];
    const canMorph = () => !reduced.matches && typeof document.startViewTransition === 'function';
    let index = 0;

    const lbSizes = (p) => `min(92vw, ${((86 * p.w) / p.h).toFixed(2)}vh)`;
    const wrap = (i) => (i + all.length) % all.length;
    const preload = (i) => {
      const img = new Image();
      img.sizes = lbSizes(all[i].p);
      img.srcset = srcset(all[i].p);
    };
    const render = () => {
      const item = all[index];
      const t = getTheme(item.shootCtx?.slug || 'other');
      stage.replaceChildren(image(item.p, { sizes: lbSizes(item.p), eager: true }));
      count.textContent = `${index + 1} / ${all.length}`;
      if (badge) {
        badge.style.setProperty('--ev-accent', t.accent);
        badge.replaceChildren(el('i', { 'aria-hidden': 'true' }), item.shootCtx?.title || 'Dg.Twng');
      }
      if (caption) caption.textContent = item.p.alt || '';
      if (progressFill) {
        progressFill.style.width = `${(((index + 1) / all.length) * 100).toFixed(2)}%`;
        progressFill.style.background = t.accent;
      }
      preload(wrap(index + 1));
      preload(wrap(index - 1));
    };
    const lbImg = () => stage.querySelector('img');
    const gridImg = () => all[index].btn.querySelector('img');
    const decoded = () => lbImg().decode().catch(() => {});

    const fade = (to) =>
      new Promise((resolve) => {
        dlg.classList.add('is-fade-ready');
        dlg.classList.toggle('is-fading', !to);
        setTimeout(resolve, to ? 0 : 220);
      });

    const open = async (i) => {
      index = i;
      const from = gridImg();
      const show = () => {
        render();
        dlg.showModal();
        closeBtn.focus();
      };
      if (canMorph()) {
        from.style.viewTransitionName = 'photo';
        const vt = document.startViewTransition(async () => {
          from.style.viewTransitionName = '';
          show();
          lbImg().style.viewTransitionName = 'photo';
          await decoded();
        });
        await vt.finished.catch(() => {});
        lbImg().style.viewTransitionName = '';
      } else if (!reduced.matches) {
        dlg.classList.add('is-fading');
        show();
        await decoded();
        dlg.classList.add('is-fade-ready');
        requestAnimationFrame(() => dlg.classList.remove('is-fading'));
      } else {
        show();
      }
    };

    const close = async () => {
      const btn = all[index].btn;
      const done = () => {
        dlg.close();
        btn.focus({ preventScroll: true });
      };
      if (canMorph()) {
        btn.scrollIntoView({ block: 'nearest' });
        const to = gridImg();
        document.documentElement.classList.add('vt-out');
        lbImg().style.viewTransitionName = 'photo';
        const vt = document.startViewTransition(() => {
          lbImg().style.viewTransitionName = '';
          to.style.viewTransitionName = 'photo';
          done();
        });
        await vt.finished.catch(() => {});
        to.style.viewTransitionName = '';
        document.documentElement.classList.remove('vt-out');
      } else if (!reduced.matches) {
        await fade(false);
        done();
        dlg.classList.remove('is-fading', 'is-fade-ready');
      } else {
        done();
      }
    };

    const go = (step) => {
      index = wrap(index + step);
      render();
    };

    $('lb-prev').addEventListener('click', () => go(-1));
    $('lb-next').addEventListener('click', () => go(1));
    closeBtn.addEventListener('click', close);
    dlg.addEventListener('cancel', (e) => {
      e.preventDefault();
      close();
    });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') {
        const i = controls.indexOf(document.activeElement);
        const j = e.shiftKey ? (i <= 0 ? controls.length - 1 : i - 1) : (i + 1) % controls.length;
        e.preventDefault();
        controls[j].focus();
      }
    });

    let startX = null;
    stage.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
    });
    stage.addEventListener('pointermove', (e) => {
      if (startX === null || reduced.matches) return;
      const dx = Math.max(-140, Math.min(140, e.clientX - startX));
      const img = lbImg();
      if (img) img.style.transform = `translateX(${dx * 0.45}px)`;
    });
    stage.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      const img = lbImg();
      if (img) img.style.transform = '';
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', () => {
      startX = null;
      const img = lbImg();
      if (img) img.style.transform = '';
    });

    return { open };
  })();

  /* Mobile menu */
  const toggle = document.querySelector('.menu-toggle');
  const list = $('nav-list');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    list.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  list.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const inside = list.contains(document.activeElement);
    setMenu(false);
    if (inside) toggle.focus();
  });

  /* Two Sides of One Sheet: page-peel corner & Alt+Shift+F */
  const setupSheetPeel = () => {
    const peel = document.querySelector('[data-sheet-peel]');
    const wipe = document.querySelector('[data-sheet-wipe]');
    const flipTo = (url) => {
      if (!wipe || reduced.matches) { location.href = url; return; }
      wipe.classList.add('is-active');
      setTimeout(() => { location.href = url; }, 310);
    };
    if (peel) {
      peel.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        flipTo(peel.href);
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyF') {
        e.preventDefault();
        flipTo(peel ? peel.href : 'index.html');
      }
    });
  };
  setupSheetPeel();

  /* Pick the view: ?shoot=<slug> or ?shoot=more shows a story, anything else the landing page. */
  const wanted = new URLSearchParams(location.search).get('shoot');
  const shoot = stories.find((s) => s.slug === wanted);
  if (shoot || (wanted === 'more' && more.length)) {
    $('landing').remove();
    $('story').hidden = false;
    if (shoot) renderStory(shoot);
    else renderMore();
  } else {
    $('story').remove();
    renderLanding();
  }
})();
