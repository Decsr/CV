(() => {
  const data = window.PHOTO_DATA;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const SIZES = [800, 2048];
  const GAP = 10;

  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v != null) node.setAttribute(k, v);
    }
    node.append(...kids);
    return node;
  };
  const svgEl = (pathMarkup) => {
    const wrap = document.createElement('span');
    wrap.className = 'ev-emblem';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${pathMarkup}</svg>`;
    return wrap;
  };
  const logoEl = (theme, label = '') => {
    if (!theme.logo) return svgEl(theme.emblem);
    const cls = ['ev-emblem', 'ev-emblem--logo'];
    if (theme.logoFit === 'wide') cls.push('ev-emblem--wide');
    if (theme.logoTone === 'light') cls.push('ev-emblem--light');
    return el('span', { class: cls.join(' '), 'aria-hidden': 'true' }, el('img', {
      src: theme.logo,
      alt: label ? `${label} logo` : '',
      decoding: 'async',
    }));
  };
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const pad2 = (n) => String(n).padStart(2, '0');
  const href = (slug) => `photography.html?shoot=${encodeURIComponent(slug)}`;

  const EMBLEMS = {
    shield: '<path d="M18 3.5L6.5 8.5v8c0 7.5 4.8 13.4 11.5 16 6.7-2.6 11.5-8.5 11.5-16v-8L18 3.5z" stroke="var(--ev-accent2)"/><path d="M18 9c3.8 4 5.5 7.4 5.5 10.6a5.5 5.5 0 1 1-11 0c0-2.5 1.1-5 2.7-7.1.3 1.8 1.3 2.8 2.2 2.8-.6-2.4-.2-4.6.6-6.3z" fill="currentColor" stroke="none"/><path d="M18 17c1.6 1.7 2.2 3 2.2 4.3a2.2 2.2 0 1 1-4.4 0c0-1.3.7-2.6 2.2-4.3z" fill="var(--ev-bg, #120606)" stroke="none"/>',
    theatre: '<circle cx="18" cy="18" r="14" stroke="var(--ev-accent2)" stroke-dasharray="3.5 2.5"/><path d="M18 17.5a4.8 4.8 0 1 0-4.8-4.8c0 2.6 2.1 4.4 4.8 4.8zm0 0a5.4 5.4 0 1 1-5.4 5.4c0-2.8 2.3-4.9 5.4-5.4z" stroke-width="2.1"/><circle cx="8" cy="11" r="1.4" fill="var(--ev-accent2)" stroke="none"/><circle cx="28" cy="11" r="1.4" fill="var(--ev-accent2)" stroke="none"/>',
    vinyl: '<circle cx="18" cy="18" r="13.5" stroke="var(--ev-accent2)"/><circle cx="18" cy="18" r="9.2" stroke="var(--ev-accent2)" opacity="0.55"/><circle cx="18" cy="18" r="4.8" fill="currentColor" stroke="none"/><circle cx="18" cy="18" r="1.6" fill="var(--ev-bg, #121c2e)" stroke="none"/><path d="M10.5 25.5a10.5 10.5 0 0 1-2.8-9" stroke-width="2"/>',
    bolt: '<rect x="8.5" y="8.5" width="19" height="19" rx="1.5" transform="rotate(45 18 18)" stroke="var(--ev-accent2)"/><path d="M20.5 6.5L11.5 19.5h6.2L15.5 29.5l9-13h-6.2z" fill="currentColor" stroke="none"/>',
    lotus: '<rect x="5" y="5" width="26" height="26" rx="2" stroke="var(--ev-accent2)" stroke-dasharray="6 3"/><path d="M18 8c3.2 4 4.4 7.5 4.4 10.6 0 2.8-1.9 4.9-4.4 4.9s-4.4-2.1-4.4-4.9C13.6 15.5 14.8 12 18 8z" fill="currentColor" fill-opacity="0.24"/><path d="M8.5 14.5c3.8 1.2 6.2 3.3 7.5 6.4M27.5 14.5c-3.8 1.2-6.2 3.3-7.5 6.4"/><path d="M7.5 25c3.6.5 7 1.8 10.5 3.8 3.5-2 6.9-3.3 10.5-3.8" stroke="var(--ev-accent2)"/>',
    drum: '<path d="M6.5 15.5L11 7.5l4.2 3.3h5.6L25 7.5l4.5 8v8.5c0 4.5-4.8 7.5-11.5 7.5S6.5 28.5 6.5 24v-8.5z"/><circle cx="18" cy="6.5" r="2.2" fill="var(--ev-accent2)" stroke="none"/><circle cx="13" cy="18" r="2.1" fill="currentColor" stroke="none"/><circle cx="23" cy="18" r="2.1" fill="currentColor" stroke="none"/><path d="M12.5 24.5h11" stroke="var(--ev-accent2)" stroke-width="2"/>',
    blossom: '<circle cx="18" cy="14" r="2.3" fill="var(--ev-accent2)" stroke="none"/><path d="M18 5c2 0 3.1 2 2.2 4L18 12.2 15.8 9C14.9 7 16 5 18 5zM26.5 11.2c.6 1.8-.8 3.6-2.9 3.4l-4-.6 2.8-3.1c1.4-1.5 3.5-1.1 4.1.3zM23.5 21.8c-1.3 1.3-3.5.6-4-1.5L18.6 16l4.4 1.6c1.9.8 1.8 3.1.5 4.2zM12.5 21.8c-1.3-1.1-1.4-3.4.5-4.2L17.4 16l-.9 4.3c-.5 2.1-2.7 2.8-4 1.5zM9.5 11.2c.6-1.4 2.7-1.8 4.1-.3l2.8 3.1-4 .6c-2.1.2-3.5-1.6-2.9-3.4z" fill="currentColor" fill-opacity="0.22"/><path d="M6.5 29c3.5-2.8 7.4-4 11.5-4s8 1.2 11.5 4H6.5z" stroke="var(--ev-accent2)"/>',
    sunleaf: '<circle cx="18" cy="18" r="13.5" stroke="var(--ev-accent2)" opacity="0.7"/><path d="M18 6v3M9.5 9.5l2.1 2.1M26.5 9.5l-2.1 2.1" stroke="var(--ev-accent2)"/><path d="M11 26.5c0-6.8 5.2-11.5 12.5-11.5 0 6.8-5.2 11.5-12.5 11.5z" fill="currentColor" fill-opacity="0.24"/><path d="M11 26.5L21 17"/>',
    grad: '<path d="M7.5 18v7c0 4.5 4.5 7 10.5 7s10.5-2.5 10.5-7v-7" stroke="var(--ev-accent2)"/><path d="M4.5 13.5L18 7l13.5 6.5L18 20 4.5 13.5z" fill="currentColor" fill-opacity="0.22"/><path d="M29 15v8.5" stroke="var(--ev-accent2)"/>',
    beams: '<path d="M6.5 29.5L15 6.5h6l8.5 23M12 29.5L20 6.5M24 29.5L16 6.5" stroke="var(--ev-accent2)" opacity="0.85"/><path d="M18 8l2.1 4.6 4.9.6-3.6 3.4 1 4.9-4.4-2.4-4.4 2.4 1-4.9-3.6-3.4 4.9-.6z" fill="currentColor" stroke="none"/>',
    chili: '<path d="M24 7c1.6-1.4 3.8-1.4 5.2.2M25.5 7.8c.9 7.8-4.5 17-16.5 19.7 3.5-4.4 6-8.8 7-14.2.7-3.6 5-6.8 9.5-5.5z" fill="currentColor" fill-opacity="0.28"/><path d="M8.5 15l3-3.5 2 3.2L17 11" stroke="var(--ev-accent2)"/>',
    cactus: '<rect x="5" y="5" width="26" height="26" rx="5" stroke="var(--ev-accent2)" opacity="0.7"/><path d="M18 28V11.5a2.6 2.6 0 0 1 5.2 0V28M18 19h-4.5a2.5 2.5 0 0 1-2.5-2.5V14M23.2 17h3a2 2 0 0 0 2-2v-1.8" stroke-width="2"/><circle cx="20.6" cy="8.2" r="1.7" fill="var(--ev-accent2)" stroke="none"/>',
    viewfinder: '<path d="M6 12V6h6M24 6h6v6M30 24v6h-6M12 30H6v-6" stroke="var(--ev-accent2)" stroke-width="2"/><circle cx="18" cy="18" r="6"/><circle cx="18" cy="18" r="1.8" fill="currentColor" stroke="none"/><path d="M18 9v3M18 24v3M9 18h3M24 18h3"/>',
    pick: '<path d="M18 5c7.2 0 11.5 3.4 11.5 9.2 0 6.8-7 15-11.5 16.8C13.5 29.2 6.5 21 6.5 14.2 6.5 8.4 10.8 5 18 5z" fill="currentColor" fill-opacity="0.18"/><circle cx="18" cy="15.5" r="3.4" stroke="var(--ev-accent2)"/><path d="M12.5 21.5l11-11M14.5 23.5l10-10" stroke="var(--ev-accent2)" opacity="0.8"/>',
    dawn: '<path d="M9.5 22a8.5 8.5 0 0 1 17 0" fill="currentColor" fill-opacity="0.32"/><path d="M18 6v4M9.5 10.5l2.4 2.4M26.5 10.5l-2.4 2.4"/><path d="M4.5 28.5l7.5-7 5 4.2 6-5.5 8.5 8.3" stroke="var(--ev-accent2)" stroke-width="1.9"/>',
    note: '<circle cx="18" cy="18" r="13.5" stroke="var(--ev-accent2)" opacity="0.6"/><path d="M15 24V11.5l10.5-2.5v12.5" stroke-width="1.9"/><circle cx="12.5" cy="24" r="2.6" fill="currentColor" stroke="none"/><circle cx="23" cy="21.5" r="2.6" fill="currentColor" stroke="none"/>',
    film: '<rect x="5" y="7" width="26" height="22" rx="1.5"/><path d="M10.5 7v22M25.5 7v22M5 12.5h5.5M5 18h5.5M5 23.5h5.5M25.5 12.5H31M25.5 18H31M25.5 23.5H31"/><rect x="13.2" y="10.5" width="9.6" height="15" stroke="var(--ev-accent2)"/>',
  };

  /* Cohesive Museum Monograph typography (3 roles: ev-serif, ev-italic, ev-sans, ev-mono) + researched event colors & backdrops */
  const EVENT_THEMES = {
    'atvncg': {
      bg: '#120606', accent: '#e6391f', accent2: '#f5c16c', ink: '#fbf7f2',
      font: 'ev-sans', kicker: 'CALL ME BY FIRE · CONCERT',
      banner: 'assets/photography/labels/atvncg.webp',
      logo: 'assets/photography/logos/atvncg.webp', logoFit: 'wide', logoTone: 'dark',
      emblem: EMBLEMS.shield, pattern: 'banner'
    },
    'cam-by-8': {
      bg: '#0c1324', accent: '#e88c48', accent2: '#d8b979', ink: '#f8f3eb',
      font: 'ev-serif', kicker: '8 THE THEATRE · SYMPHONY',
      banner: 'assets/photography/labels/cam-by-8.webp',
      logo: 'assets/photography/logos/cam-by-8.webp', logoFit: 'wide', logoTone: 'light',
      emblem: EMBLEMS.theatre, pattern: 'banner'
    },
    'mtvl': {
      bg: '#121c2e', accent: '#e8b85c', accent2: '#a6c0d8', ink: '#f4f6fa',
      font: 'ev-italic', kicker: 'MINH TỐC & LAM · INTIMATE',
      banner: null, emblem: EMBLEMS.vinyl, pattern: 'pat-mtvl'
    },
    'flob-tour': {
      bg: '#140505', accent: '#d62828', accent2: '#e9b949', ink: '#f8f2ea',
      font: 'ev-sans', kicker: 'TRỜI ĐÁNH · ROCK TOUR',
      banner: 'assets/photography/labels/flob-tour.webp',
      logo: 'assets/photography/logos/flob-tour.webp', logoFit: 'wide', logoTone: 'light',
      emblem: EMBLEMS.bolt, pattern: 'banner'
    },
    'bhbh': {
      bg: '#240808', accent: '#d9402a', accent2: '#f0c467', ink: '#fbf4e9',
      font: 'ev-serif', kicker: 'PARADE OF FLOWERS · CỔ PHỤC',
      banner: 'assets/photography/labels/bhbh.webp', emblem: EMBLEMS.lotus, pattern: 'banner'
    },
    'lion-dance': {
      bg: '#170705', accent: '#e02418', accent2: '#f5c542', ink: '#faf4eb',
      font: 'ev-sans', kicker: 'LÂN SƯ RỒNG · ARENA',
      banner: 'assets/photography/labels/lion-dance.webp',
      logo: 'assets/photography/logos/lion-dance.webp', logoFit: 'wide', logoTone: 'dark',
      emblem: EMBLEMS.drum, pattern: 'banner'
    },
    'fptu-spring': {
      bg: '#1f0b04', accent: '#f26f21', accent2: '#ffd24c', ink: '#fff6ec',
      font: 'ev-sans', kicker: 'FPTU TẾT · SPRING CAMPUS',
      banner: null,
      logo: 'assets/photography/logos/fptu-spring.svg', logoFit: 'wide', logoTone: 'light',
      emblem: EMBLEMS.blossom, pattern: 'pat-fptu'
    },
    'early-summer': {
      bg: '#101d15', accent: '#9bd198', accent2: '#d4b5f5', ink: '#f3f7f2',
      font: 'ev-italic', kicker: 'BOTANICAL CONCEPT · FOREST',
      banner: null, emblem: EMBLEMS.sunleaf, pattern: 'pat-summer'
    },
    'grad': {
      bg: '#0b162c', accent: '#5b9cf5', accent2: '#e6c878', ink: '#f4f7fc',
      font: 'ev-serif', kicker: 'MILESTONE · PORTRAITS',
      banner: null, emblem: EMBLEMS.grad, pattern: 'pat-grad'
    },
    'lhthsv': {
      bg: '#0f1029', accent: '#ff3b5c', accent2: '#3b82f6', ink: '#f6f7fb',
      font: 'ev-sans', kicker: 'LIÊN HOAN TIẾNG HÁT SV',
      banner: null,
      logo: 'assets/photography/logos/lhthsv.webp', logoFit: 'wide', logoTone: 'light',
      emblem: EMBLEMS.beams, pattern: 'pat-lhthsv'
    },
    'ot-cay-xe': {
      bg: '#140907', accent: '#ff2e17', accent2: '#ff9f1c', ink: '#faf4ef',
      font: 'ev-sans', kicker: 'SAIGON INDIE · LIVE BAND',
      banner: 'assets/photography/labels/ot-cay-xe.webp',
      logo: 'assets/photography/logos/ot-cay-xe.webp', logoFit: 'wide', logoTone: 'dark',
      emblem: EMBLEMS.chili, pattern: 'banner'
    },
    'nha-xuong-rong': {
      bg: '#0d1c14', accent: '#4cd471', accent2: '#ff7eb6', ink: '#f4faf6',
      font: 'ev-sans', kicker: 'SAFEZONE · FAN MEETING',
      banner: 'assets/photography/labels/nha-xuong-rong.webp', emblem: EMBLEMS.cactus, pattern: 'banner'
    },
    'tram-ty': {
      bg: '#120f1c', accent: '#b794f6', accent2: '#e4e2ee', ink: '#f5f4fa',
      font: 'ev-serif', kicker: 'STREET EDITORIAL · URBAN',
      banner: null, emblem: EMBLEMS.viewfinder, pattern: 'pat-tramty'
    },
    'gnv': {
      bg: '#170c10', accent: '#e3a857', accent2: '#f29bc0', ink: '#fbf4f6',
      font: 'ev-sans', kicker: 'GUITAR NHÂN VĂN · USSH',
      banner: null,
      logo: 'assets/photography/logos/gnv.webp', logoFit: 'square', logoTone: 'light',
      emblem: EMBLEMS.pick, pattern: 'pat-gnv'
    },
    '5am-concert': {
      bg: '#0e172a', accent: '#f58442', accent2: '#fcd38d', ink: '#f8f5f0',
      font: 'ev-mono', kicker: 'SPACESPEAKERS · 05:00 ĐÀ LẠT',
      banner: 'assets/photography/labels/5am-concert.webp',
      logo: 'assets/photography/logos/5am-concert.webp', logoFit: 'square', logoTone: 'dark',
      emblem: EMBLEMS.dawn, pattern: 'banner'
    },
    'ai-phuong': {
      bg: '#0b132b', accent: '#f7d860', accent2: '#f6f1e3', ink: '#fbf8f0',
      font: 'ev-italic', kicker: 'INTIMATE STAGE · ACOUSTIC',
      banner: null, emblem: EMBLEMS.note, pattern: 'pat-aiph'
    },
    'other': {
      bg: '#111110', accent: '#e8f566', accent2: '#f2efe9', ink: '#f2efe9',
      font: 'ev-mono', kicker: '35MM ARCHIVE · HCMC',
      banner: null, emblem: EMBLEMS.film, pattern: 'pat-other'
    }
  };

  const getTheme = (slug) => (window.PHOTO_DATA?.themes?.[slug]) || EVENT_THEMES[slug] || EVENT_THEMES.other;
  const themeStyle = (t) => `--ev-bg:${t.bg};--ev-accent:${t.accent};--ev-accent2:${t.accent2};--ev-ink:${t.ink}`;
  const setAmbient = (color) => document.documentElement.style.setProperty('--ambient', color || '#e8f566');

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

  /* Develop on scroll */
  const developing = reduced.matches ? null : new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        developing.unobserve(target);
        target.classList.add('is-developing');
        target.classList.remove('is-pending');
        setTimeout(() => target.classList.remove('is-developing'), 1200);
      }
    },
    { threshold: 0.1 },
  );
  const develop = (img) => {
    if (!developing) return;
    img.classList.add('is-pending');
    developing.observe(img);
  };

  const buildPlate = ({ slug, title, metaLine, countLine, variant = 'card', headingTag = 'h3', headingId = null }) => {
    const t = getTheme(slug);
    const cls = variant === 'story'
      ? `story-plaque ${t.pattern || ''}`
      : `event-plate event-plate--${variant} ${t.pattern || ''}`;
    const plate = el('div', { class: cls, style: themeStyle(t) });
    if (t.banner) {
      plate.style.setProperty('--ev-banner', `url("${t.banner}")`);
      plate.classList.add('has-banner');
    }
    const top = el('div', { class: 'ev-top' }, logoEl(t, title), el('span', { class: 'ev-kicker' }, t.kicker));
    const titleEl = el(headingTag, {
      class: `ev-title ${t.font}`,
      ...(headingId ? { id: headingId, tabindex: '-1' } : {}),
    }, title);
    plate.append(top, titleEl);

    if (variant !== 'story' && (metaLine || countLine)) {
      const kids = [];
      if (metaLine) kids.push(el('span', {}, metaLine));
      if (countLine) kids.push(el('span', { class: 'ev-count' }, countLine));
      plate.append(el('div', { class: 'ev-meta' }, ...kids));
    }
    return plate;
  };

  /* Lightbox state */
  const all = [];
  let currentShootContext = { slug: 'other', title: 'Dg.Twng' };
  const photoButton = (p, sizes, shootCtx = currentShootContext, extraClass = 'photo') => {
    const index = all.length;
    const btn = el('button', { class: extraClass, type: 'button' });
    const img = image(p, { sizes });
    btn.append(img);
    btn.addEventListener('click', () => lightbox.open(index));
    develop(img);
    all.push({ p, btn, shootCtx });
    return btn;
  };

  /* Justified rows */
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
        if (h > T) h = T;
        else if (end - start > 1 && Math.abs(heightFor(start, end - 1) - T) < Math.abs(h - T)) {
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

  /* Floating Header Scroll State */
  const header = $('site-header');
  if (header) {
    const syncHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 36);
    window.addEventListener('scroll', syncHeader, { passive: true });
    syncHeader();
  }

  /* 100svh 4-Frame Cinema Hero */
  const renderHero = () => {
    const { hero, instagram } = data;
    const slides = [
      { slug: hero.slug, file: hero.file, w: hero.w, h: hero.h, alt: hero.alt, focal: hero.focal || '50% 26%', spotlight: hero.spotlight || '50% 34%' },
      { slug: 'atvncg', file: 'assets/photography/atvncg/04', w: 2048, h: 1365, alt: 'Two performers on a wide stage under a rainbow light bar', focal: '50% 40%', spotlight: '50% 42%' },
      { slug: 'cam-by-8', file: 'assets/photography/cam-by-8/01', w: 2048, h: 1365, alt: 'Couple embracing in a dark crowd, phones raised around them', focal: '52% 45%', spotlight: '52% 45%' },
      { slug: 'early-summer', file: 'assets/photography/early-summer/01', w: 2048, h: 1365, alt: 'Woman in a purple dress crouching on sunlit grass among tall trees', focal: '46% 48%', spotlight: '46% 48%' },
    ];

    const stage = $('hero-stage');
    const reel = $('hero-reel');
    const slideNodes = slides.map((s, idx) => {
      const img = image(s, { sizes: '100vw', eager: idx === 0 });
      img.style.setProperty('--hero-pos', s.focal);
      return el('div', { class: `hero-slide${idx === 0 ? ' is-active' : ''}` }, img);
    });
    stage.append(...slideNodes);

    let active = 0;
    const t0 = getTheme(slides[0].slug);
    const reelLink = el('a', { class: 'reel-link', href: href(slides[0].slug), style: `--ev-accent:${t0.accent}` }, el('i', { class: 'reel-dot', 'aria-hidden': 'true' }), el('span', {}, titleOf(slides[0].slug)));
    const reelCounter = el('span', {}, `01 / 0${slides.length}`);
    const reelBtns = slides.map((s, idx) => {
      const t = getTheme(s.slug);
      return el('button', {
        type: 'button',
        class: 'reel-btn',
        style: `--ev-accent:${t.accent}`,
        'aria-pressed': String(idx === 0),
        'aria-label': `Show hero frame ${idx + 1}: ${titleOf(s.slug)}`,
      }, pad2(idx + 1));
    });
    reel.append(
      el('div', { class: 'reel-meta' }, el('span', {}, 'FEATURED REEL'), reelCounter),
      reelLink,
      el('div', { class: 'reel-dots' }, ...reelBtns),
    );

    const activate = (idx) => {
      active = (idx + slides.length) % slides.length;
      const s = slides[active];
      const t = getTheme(s.slug);
      slideNodes.forEach((n, i) => n.classList.toggle('is-active', i === active));
      reelBtns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === active)));
      reelCounter.textContent = `${pad2(active + 1)} / 0${slides.length}`;
      reelLink.href = href(s.slug);
      reelLink.style.setProperty('--ev-accent', t.accent);
      reelLink.lastChild.textContent = titleOf(s.slug);
      stage.style.setProperty('--spot', s.spotlight);
      setAmbient(t.accent);
    };

    reelBtns.forEach((b, idx) => b.addEventListener('click', () => { activate(idx); restartTimer(); }));

    let timer = null;
    const restartTimer = () => {
      clearInterval(timer);
      timer = setInterval(() => activate(active + 1), 6500);
    };
    reel.addEventListener('pointerenter', () => clearInterval(timer));
    reel.addEventListener('pointerleave', restartTimer);
    activate(0);
    restartTimer();

    $('lede').textContent = data.tagline;
    const bookLabel = `Book via ${instagram.handle}`;
    for (const [id, label] of [
      ['nav-book', 'Book ↗'],
      ['hero-book', 'Book a shoot on Instagram'],
      ['rates-book', `Message ${instagram.handle} on Instagram`],
      ['contact-book', bookLabel],
    ]) {
      const node = $(id);
      if (node) { node.href = instagram.url; node.textContent = label; }
    }
  };

  /* Signature Roster Ribbon */
  const renderRoster = () => {
    const track = $('roster-track');
    if (!track) return;
    const items = [
      ...stories.map((s) => ({ slug: s.slug, href: href(s.slug), title: s.slug === 'gnv' ? 'Guitar Nhân Văn' : s.title })),
      { slug: '5am-concert', href: 'photography.html?shoot=more#set-5am-concert', title: '5AM Concert' },
    ];
    const makeGroup = (hidden = false) => {
      const group = el('div', { class: 'roster-group', ...(hidden ? { 'aria-hidden': 'true' } : {}) });
      for (const item of items) {
        const t = getTheme(item.slug);
        group.append(
          el('a', { class: 'roster-item', href: item.href, style: `--ev-accent:${t.accent}`, ...(hidden ? { tabindex: '-1' } : {}) },
            el('i', { 'aria-hidden': 'true' }),
            item.title.toUpperCase(),
          ),
        );
      }
      return group;
    };
    track.append(makeGroup(false), makeGroup(true));
  };

  /* Selected Works: 12-Col Asymmetric Exhibition + Index View */
  const renderWork = () => {
    const genres = [...new Set(stories.map((s) => s.genre).filter(Boolean))];
    const countOf = (g) => stories.filter((s) => s.genre === g).length;
    const totalFrames = data.shoots.reduce((n, s) => n + s.photos.length, 0);
    const seriesCount = stories.length + (more.length ? 1 : 0);
    $('work-tally').textContent = `${seriesCount} series · ${totalFrames} frames`;

    /* Asymmetric spread recipe for the 14 exhibition items */
    const LAYOUT_CYCLE = [
      { span: 'ex-span-5', ar: '4 / 5', offset: false },
      { span: 'ex-span-7', ar: '16 / 10', offset: true },
      { span: 'ex-span-8', ar: '16 / 10', offset: false },
      { span: 'ex-span-4', ar: '4 / 5', offset: false },
      { span: 'ex-span-6', ar: '3 / 2', offset: false },
      { span: 'ex-span-6', ar: '3 / 2', offset: true },
      { span: 'ex-span-5', ar: '4 / 5', offset: false },
      { span: 'ex-span-7', ar: '16 / 10', offset: false },
      { span: 'ex-span-7', ar: '16 / 10', offset: false },
      { span: 'ex-span-5', ar: '4 / 5', offset: true },
      { span: 'ex-span-6', ar: '3 / 2', offset: false },
      { span: 'ex-span-6', ar: '3 / 2', offset: false },
      { span: 'ex-span-6', ar: '4 / 5', offset: false },
      { span: 'ex-span-6', ar: '4 / 5', offset: true },
      { span: 'ex-span-12', ar: '3 / 2', offset: false, wide: true },
    ];

    const exhibition = $('cards');
    const indexHost = $('index-view');
    const preview = $('index-preview');
    const entries = [];

    const addEntry = ({ slug, linkSlug, title, genre, year, count, cover, idx, focal }) => {
      const t = getTheme(slug);
      const slot = LAYOUT_CYCLE[idx % LAYOUT_CYCLE.length];
      const imgPos = focal || (cover.h > cover.w ? '50% 22%' : '50% 50%');
      const img = image(cover, { sizes: '(min-width: 961px) 52vw, 94vw', alt: cover.alt });
      img.style.setProperty('--img-pos', imgPos);
      develop(img);

      const plate = buildPlate({
        slug,
        title,
        metaLine: [genre, year].filter(Boolean).join(' · ') || 'Archive',
        countLine: plural(count, 'frame'),
        variant: 'card',
        headingTag: 'h3',
      });

      const cardLink = el('a', { class: `card${slot.wide ? ' card--wide' : ''}`, href: href(linkSlug), style: themeStyle(t) },
        el('span', { class: 'ex-media', style: `--card-ar:${slot.ar}` },
          el('span', { class: 'ex-index' }, pad2(idx + 1)),
          img,
        ),
        plate,
      );
      cardLink.addEventListener('pointerenter', () => setAmbient(t.accent));
      cardLink.addEventListener('focus', () => setAmbient(t.accent));
      cardLink.addEventListener('pointerleave', () => setAmbient('#e8f566'));

      const cardNode = el('li', {
        class: `ex-item ${slot.span}${slot.offset ? ' ex-offset' : ''}`,
      }, cardLink);

      const row = el('a', { class: 'idx-row', href: href(linkSlug), style: themeStyle(t) },
        el('span', { class: 'idx-num' }, pad2(idx + 1)),
        el('span', { class: 'idx-emblem' }, logoEl(t, title)),
        el('span', { class: `idx-title ${t.font}` }, title),
        el('span', { class: 'idx-kicker' }, t.kicker),
        el('span', { class: 'idx-genre' }, [genre, year].filter(Boolean).join(' · ') || 'Archive'),
        el('span', { class: 'idx-count' }, plural(count, 'frame')),
        el('span', { class: 'idx-arrow', 'aria-hidden': 'true' }, '↗'),
      );
      row.addEventListener('pointerenter', (e) => {
        setAmbient(t.accent);
        if (preview) {
          preview.replaceChildren(el('img', { src: `${cover.file}-800.webp`, alt: '', style: `--img-pos:${imgPos}` }));
          preview.style.setProperty('--px', `${Math.min(window.innerWidth - 260, e.clientX + 24)}px`);
          preview.style.setProperty('--py', `${Math.max(84, Math.min(window.innerHeight - 320, e.clientY - 120))}px`);
          preview.classList.add('is-visible');
        }
      });
      row.addEventListener('pointermove', (e) => {
        if (!preview) return;
        preview.style.setProperty('--px', `${Math.min(window.innerWidth - 260, e.clientX + 24)}px`);
        preview.style.setProperty('--py', `${Math.max(84, Math.min(window.innerHeight - 320, e.clientY - 120))}px`);
      });
      row.addEventListener('pointerleave', () => {
        setAmbient('#e8f566');
        preview?.classList.remove('is-visible');
      });

      exhibition.append(cardNode);
      indexHost.append(row);
      entries.push({ genre, cardNode, row });
    };

    stories.forEach((s, idx) => {
      const lead = s.photos.find((p) => p.lead) || s.photos[0];
      addEntry({ slug: s.slug, linkSlug: s.slug, title: s.title, genre: s.genre, year: s.year, count: s.photos.length, cover: lead, idx, focal: s.focal });
    });
    if (more.length) {
      const totalMore = more.reduce((n, s) => n + s.photos.length, 0);
      addEntry({
        slug: 'other',
        linkSlug: 'more',
        title: 'More moments',
        genre: 'Archive',
        year: `${more.length} sets`,
        count: totalMore,
        cover: more[0].photos[0],
        idx: stories.length,
        focal: '50% 28%',
      });
    }

    const filterBar = $('filters');
    const buttons = ['All', ...genres].map((g) => {
      const n = g === 'All' ? stories.length : countOf(g);
      return el('button', { class: 'filter', type: 'button', 'aria-pressed': String(g === 'All'), 'data-genre': g }, g, el('span', { class: 'count' }, String(n)));
    });
    filterBar.append(...buttons);

    const applyFilter = (genre) => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.genre === genre));
      const filtered = genre !== 'All';
      const cardNodes = entries.map((e) => e.cardNode);

      if (window.Flip && window.gsap && !reduced.matches && !exhibition.hidden) {
        const state = Flip.getState(cardNodes);
        exhibition.classList.toggle('is-filtered', filtered);
        for (const e of entries) {
          const hide = filtered && e.genre !== genre;
          e.cardNode.hidden = hide;
          e.row.hidden = hide;
        }
        Flip.from(state, {
          duration: 0.42,
          ease: 'power3.out',
          stagger: 0.02,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35, clearProps: 'transform,opacity' }),
        });
      } else {
        exhibition.classList.toggle('is-filtered', filtered);
        for (const e of entries) {
          const hide = filtered && e.genre !== genre;
          e.cardNode.hidden = hide;
          e.row.hidden = hide;
        }
      }
    };

    filterBar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-genre]');
      if (b) applyFilter(b.dataset.genre);
    });
    $('services').addEventListener('click', (e) => {
      const a = e.target.closest('[data-genre]');
      if (a && genres.includes(a.dataset.genre)) applyFilter(a.dataset.genre);
    });

    /* Exhibition <-> Index toggle */
    const viewBtns = [...document.querySelectorAll('#view-toggle [data-view]')];
    viewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.view;
        viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const isIndex = mode === 'index';
        exhibition.hidden = isIndex;
        indexHost.hidden = !isIndex;
        preview?.classList.remove('is-visible');
        if (window.gsap && !reduced.matches) {
          gsap.fromTo(isIndex ? indexHost : exhibition, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, clearProps: 'transform,opacity' });
        }
      });
    });
  };

  /* About, Capabilities & Contact */
  const renderAboutAndContact = () => {
    const { about, services, highlights, email } = data;
    $('about-text').append(...about.map((t) => el('p', {}, t)));

    const accentPair = [highlights[0], highlights[8] || highlights[1]].filter(Boolean);
    $('about-frames').append(
      ...accentPair.map((h) => {
        const portrait = h.h > h.w;
        const img = image(h, { sizes: '(min-width: 961px) 24vw, 90vw' });
        img.style.setProperty('--img-pos', portrait ? '50% 16%' : '50% 28%');
        develop(img);
        return el('a', {
          href: href(h.slug),
          style: `--af-ar:${portrait ? '4 / 5' : '3 / 2'}`,
          'aria-label': `${titleOf(h.slug)}, ${h.alt}`,
        }, img);
      }),
    );

    $('services').append(
      ...services.items.map((item, idx) =>
        el('li', {},
          el('span', { class: 'svc-num' }, pad2(idx + 1)),
          el('div', {}, el('h3', {}, item.title), el('p', {}, item.text)),
          el('a', { class: 'svc-link', href: '#work', 'data-genre': item.genre }, `See ${item.genre} →`),
        ),
      ),
    );
    $('rates').textContent = services.note;

    const copyBtn = el('button', { type: 'button', class: 'copy-btn' }, 'Copy email');
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(email).then(() => {
        copyBtn.textContent = 'Copied ✓';
        copyBtn.classList.add('is-copied');
        setTimeout(() => { copyBtn.textContent = 'Copy email'; copyBtn.classList.remove('is-copied'); }, 1800);
      }).catch(() => {});
    });
    $('contact-links').append(
      el('a', { class: 'text-link', href: `mailto:${email}` }, email),
      copyBtn,
    );
  };

  /* Landing Entry */
  const renderLanding = () => {
    renderHero();
    renderRoster();
    renderWork();
    renderAboutAndContact();

    if (window.gsap && window.ScrollTrigger && !reduced.matches) {
      gsap.registerPlugin(ScrollTrigger);
      if (window.Flip) gsap.registerPlugin(Flip);
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('.hero-stage', {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
        });
      });
    }
  };

  /* Story Page: Smart Split/Wide Cover + 3-Mode Interactive Exhibition Monograph */
  const applyAmbientTheme = (slug) => {
    const t = getTheme(slug);
    const root = document.documentElement;
    root.classList.add('has-shoot-theme');
    root.style.setProperty('--shoot-accent', t.accent);
    root.style.setProperty('--shoot-accent2', t.accent2);
    setAmbient(t.accent);
  };

  const nextLink = (current) => {
    const order = [...stories.map((s) => ({ slug: s.slug, title: s.title })), ...(more.length ? [{ slug: 'more', title: 'More moments' }] : [])];
    const i = order.findIndex((o) => o.slug === current);
    const n = order[(i + 1) % order.length];
    const t = getTheme(n.slug === 'more' ? 'other' : n.slug);
    return el('div', { class: 'wrap' },
      el('a', { class: 'next', href: href(n.slug), style: `--ev-accent:${t.accent}` },
        el('span', { class: 'next-kicker' }, el('i', { 'aria-hidden': 'true' }), `NEXT SHOOT · ${t.kicker}`),
        el('span', { class: `next-title ${t.font}` }, `${n.title} →`),
      ),
    );
  };
  const backLink = () => el('a', { class: 'back', href: 'photography.html#work' }, '← Back to Selected Works');

  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const ratioLabel = (w, h) => {
    const r = w / h;
    if (Math.abs(r - 1.5) < 0.06) return '3:2';
    if (Math.abs(r - 2 / 3) < 0.06) return '2:3';
    if (Math.abs(r - 16 / 9) < 0.08) return '16:9';
    if (Math.abs(r - 9 / 16) < 0.08) return '9:16';
    if (Math.abs(r - 4 / 3) < 0.06) return '4:3';
    if (Math.abs(r - 3 / 4) < 0.06) return '3:4';
    if (Math.abs(r - 1) < 0.05) return '1:1';
    const d = gcd(w, h);
    return `${Math.round(w / d)}:${Math.round(h / d)}`;
  };

  const renderStory = (shoot) => {
    currentShootContext = { slug: shoot.slug, title: shoot.title };
    applyAmbientTheme(shoot.slug);
    const t = getTheme(shoot.slug);

    const lead = shoot.photos.find((p) => p.lead) || shoot.photos[0];
    const rest = shoot.photos.filter((p) => p !== lead);
    const ordered = [lead, ...rest];
    const total = ordered.length;
    const isPortrait = lead.h > lead.w;
    const facts = [['Role', shoot.role], ['Year', shoot.year], ['Genre', shoot.genre], ['Frames', plural(total, 'frame')]].filter(([, v]) => v != null && v !== '');

    /* Register all frames once in Lightbox at indices 0..total-1 */
    const baseIdx = all.length;
    ordered.forEach((p) => all.push({ p, btn: null, shootCtx: currentShootContext }));

    const makeFrameButton = (localIdx, sizes, extraClass = 'photo', eager = false) => {
      const globalIdx = baseIdx + localIdx;
      const p = ordered[localIdx];
      const btn = el('button', { class: extraClass, type: 'button', 'aria-label': `Inspect frame ${pad2(localIdx + 1)}: ${p.alt}` });
      const img = image(p, { sizes, eager });
      btn.append(img);
      if (!eager) develop(img);
      btn.addEventListener('click', () => {
        all[globalIdx].btn = btn;
        lightbox.open(globalIdx);
      });
      return btn;
    };

    const plaque = buildPlate({ slug: shoot.slug, title: shoot.title, variant: 'story', headingTag: 'h1', headingId: 'story-title' });
    if (facts.length) {
      const dl = el('dl', { class: 'facts-bar' });
      for (const [k, v] of facts) dl.append(el('div', {}, el('dt', {}, k), el('dd', {}, String(v))));
      plaque.append(dl);
    }

    const openLeadBtn = el('button', { type: 'button', class: 'story-open-lead' }, 'View full frame ⤢');
    let storyHero;

    if (isPortrait) {
      const leadMediaBtn = makeFrameButton(0, '(min-width: 901px) 44vw, 94vw', 'story-split-frame', true);
      leadMediaBtn.style.setProperty('--ar', lead.w / lead.h);
      leadMediaBtn.append(
        el('span', { class: 'split-vf', 'aria-hidden': 'true' }, el('i'), el('i'), el('i'), el('i')),
        el('span', { class: 'split-fig' }, `FIG. 01 · LEAD · ${ratioLabel(lead.w, lead.h)}`),
      );
      all[baseIdx].btn = leadMediaBtn;
      openLeadBtn.addEventListener('click', () => { all[baseIdx].btn = leadMediaBtn; lightbox.open(baseIdx); });

      const copyCol = el('div', { class: 'story-split-copy' },
        el('div', { class: 'story-topbar' }, backLink(), openLeadBtn),
        plaque,
      );
      if (shoot.background) copyCol.append(el('p', { class: 'story-note story-note--split' }, shoot.background));

      storyHero = el('header', { class: 'story-hero story-hero--split' },
        el('div', { class: 'wrap story-split-grid' }, copyCol, leadMediaBtn),
      );
    } else {
      const heroPhotoWrap = el('div', { class: 'story-hero-photo' }, image(lead, { sizes: '100vw', eager: true }));
      openLeadBtn.addEventListener('click', () => { all[baseIdx].btn = openLeadBtn; lightbox.open(baseIdx); });
      all[baseIdx].btn = openLeadBtn;

      storyHero = el('header', { class: 'story-hero story-hero--wide' },
        heroPhotoWrap,
        el('div', { class: 'story-hero-inner wrap' },
          el('div', { class: 'story-topbar' }, backLink(), openLeadBtn),
          plaque,
        ),
      );
    }

    /* Sticky 3-Mode Toolbar */
    const liveFrameEl = el('span', { class: 'story-live-frame', id: 'story-live-frame' }, `FIG. 01 / ${pad2(total)}`);
    const modeOneLabel = shoot.modeLabel || (shoot.layout === 'program' ? 'Show Program' : 'Editorial');
    const modeMeta = [
      ['editorial', modeOneLabel],
      ['filmstrip', '35mm Filmstrip'],
      ['contact', 'Contact Sheet'],
    ];
    const modeBtns = modeMeta.map(([key, label], i) =>
      el('button', { type: 'button', class: 'story-mode-btn', 'data-mode': key, 'aria-pressed': String(i === 0) }, label),
    );
    const storyBar = el('div', { class: 'story-bar', id: 'story-bar' },
      el('div', { class: 'wrap story-bar-inner' },
        el('div', { class: 'story-bar-info' },
          el('i', { class: 'story-bar-dot', style: `background:${t.accent}`, 'aria-hidden': 'true' }),
          el('span', { class: 'story-bar-title' }, shoot.title),
          liveFrameEl,
        ),
        el('div', { class: 'story-modes', role: 'group', 'aria-label': 'Story presentation mode' }, ...modeBtns),
      ),
    );

    /* Mode 1: Dispatch by Shoot Exhibition Archetype */
    const modeEditorial = el('div', { class: `story-mode-panel mode--${shoot.layout || 'editorial'}`, id: 'mode-editorial' });
    if (!isPortrait && shoot.background && shoot.layout !== 'folio') {
      modeEditorial.append(el('div', { class: 'wrap' }, el('p', { class: 'story-note' }, shoot.background)));
    }

    const figFrame = (localIdx, sizes, cls = '', opts = {}) => {
      const p = ordered[localIdx];
      const fig = el('figure', { class: `cur-fig ${cls}`.trim(), 'data-fig-num': pad2(localIdx + 1) });
      const btn = makeFrameButton(localIdx, sizes, 'cur-btn');
      btn.style.setProperty('--ar', p.w / p.h);
      if (opts.badge) btn.append(el('span', { class: 'cur-badge' }, opts.badge));
      fig.append(btn);
      if (opts.caption !== false) {
        const prefix = opts.prefix || `FIG. ${pad2(localIdx + 1)}`;
        fig.append(
          el('figcaption', { class: opts.capClass || 'cur-cap' },
            el('span', { class: 'cur-fig-num' }, prefix),
            el('span', { class: 'cur-fig-alt' }, opts.note || p.alt),
          ),
        );
      }
      return fig;
    };

    const chapters = shoot.chapters || [];
    const renderJumpBar = (cls, label, items, targetPrefix) => el('div', { class: 'wrap' },
      el('nav', { class: cls, 'aria-label': label },
        ...items.map((c, k) =>
          el('a', { class: `${cls}-pill`, href: `#${targetPrefix}-${k + 1}` },
            el('i', { class: `${cls}-dot`, 'aria-hidden': 'true' }),
            el('span', { class: `${cls}-code` }, c.cue || c.num || c.side || pad2(k + 1)),
            el('span', { class: `${cls}-name` }, c.title),
          ),
        ),
      ),
    );

    const buildArena = () => {
      modeEditorial.append(renderJumpBar('arena-cues', 'Stage cues', chapters, 'cue'));
      const host = el('div', { class: 'wrap arena-list' });
      chapters.forEach((ch, k) => {
        const sec = el('section', { class: 'arena-cue', id: `cue-${k + 1}` },
          el('header', { class: 'arena-cue-head' },
            el('div', { class: 'arena-cue-meta' },
              el('span', { class: 'arena-cue-tag' }, ch.cue),
              el('h2', { class: 'arena-cue-title' }, ch.title),
            ),
            el('p', { class: 'arena-cue-sub' }, ch.sub),
          ),
        );
        const ids = ch.indices;
        let i = 0;
        while (i < ids.length) {
          const rem = ids.length - i;
          const isP = (idx) => ordered[idx].h > ordered[idx].w;
          if (rem >= 3 && isP(ids[i]) && isP(ids[i + 1]) && isP(ids[i + 2])) {
            sec.append(el('div', { class: 'arena-trio' },
              figFrame(ids[i], '(min-width: 960px) 30vw, 94vw', 'cur-fig--spotlight'),
              figFrame(ids[i + 1], '(min-width: 960px) 30vw, 94vw', 'cur-fig--spotlight'),
              figFrame(ids[i + 2], '(min-width: 960px) 30vw, 94vw', 'cur-fig--spotlight'),
            ));
            i += 3;
          } else if (rem >= 2 && isP(ids[i]) === isP(ids[i + 1])) {
            sec.append(el('div', { class: 'arena-duo' },
              figFrame(ids[i], '(min-width: 960px) 46vw, 94vw'),
              figFrame(ids[i + 1], '(min-width: 960px) 46vw, 94vw'),
            ));
            i += 2;
          } else if (rem >= 2) {
            const pCls = (idx) => (isP(idx) ? 'cur-fig--p' : 'cur-fig--l');
            sec.append(el('div', { class: 'arena-split' },
              figFrame(ids[i], '(min-width: 960px) 52vw, 94vw', pCls(ids[i])),
              figFrame(ids[i + 1], '(min-width: 960px) 52vw, 94vw', pCls(ids[i + 1])),
            ));
            i += 2;
          } else {
            const p = ordered[ids[i]];
            sec.append(figFrame(ids[i], '(min-width: 960px) 92vw, 94vw', p.h > p.w ? 'arena-solo-p' : 'arena-pano', { badge: `${ch.cue} · ${ratioLabel(p.w, p.h)}` }));
            i += 1;
          }
        }
        host.append(sec);
      });
      modeEditorial.append(host);
    };

    const buildHeritage = () => {
      const variant = shoot.variant || 'scroll';
      modeEditorial.append(renderJumpBar('her-nav', 'Exhibition chapters', chapters, 'ch'));
      const host = el('div', { class: `wrap her-host her--${variant}` });
      chapters.forEach((ch, k) => {
        const sec = el('section', { class: 'her-chapter', id: `ch-${k + 1}` },
          el('header', { class: 'her-head' },
            el('p', { class: 'her-num' }, el('span', {}, '◆'), ch.num, el('span', {}, '◆')),
            el('h2', { class: 'her-title' }, ch.title),
            el('p', { class: 'her-sub' }, ch.sub),
          ),
        );
        const ids = ch.indices;
        if (variant === 'pillars' && ids.length === 2 && ordered[ids[0]].h > ordered[ids[0]].w && ordered[ids[1]].h > ordered[ids[1]].w) {
          sec.append(el('div', { class: 'her-pillars' },
            figFrame(ids[0], '(min-width: 960px) 44vw, 94vw', 'her-frame her-pillar-a', { badge: 'MAI HOA THUNG · POLE 01' }),
            figFrame(ids[1], '(min-width: 960px) 44vw, 94vw', 'her-frame her-pillar-b', { badge: 'MAI HOA THUNG · POLE 02' }),
          ));
        } else if (ids.length === 4 && ordered[ids[2]].h > ordered[ids[2]].w) {
          sec.append(
            el('div', { class: 'her-duo' },
              figFrame(ids[0], '(min-width: 960px) 46vw, 94vw', 'her-frame'),
              figFrame(ids[1], '(min-width: 960px) 46vw, 94vw', 'her-frame'),
            ),
            el('div', { class: 'her-duo her-duo--balanced' },
              figFrame(ids[2], '(min-width: 960px) 38vw, 94vw', 'her-frame'),
              figFrame(ids[3], '(min-width: 960px) 48vw, 94vw', 'her-frame'),
            ),
          );
        } else if (ids.length === 4) {
          sec.append(
            el('div', { class: 'her-ribbon' },
              figFrame(ids[0], '(min-width: 960px) 30vw, 94vw', 'her-frame'),
              figFrame(ids[1], '(min-width: 960px) 30vw, 94vw', 'her-frame'),
              figFrame(ids[2], '(min-width: 960px) 30vw, 94vw', 'her-frame'),
            ),
            figFrame(ids[3], '(min-width: 960px) 78vw, 94vw', 'her-frame her-solo'),
          );
        } else if (ids.length === 3) {
          sec.append(
            figFrame(ids[0], '(min-width: 960px) 78vw, 94vw', 'her-frame her-solo'),
            el('div', { class: 'her-duo' },
              figFrame(ids[1], '(min-width: 960px) 46vw, 94vw', 'her-frame'),
              figFrame(ids[2], '(min-width: 960px) 46vw, 94vw', 'her-frame'),
            ),
          );
        } else if (ids.length === 2) {
          sec.append(el('div', { class: 'her-duo' },
            figFrame(ids[0], '(min-width: 960px) 46vw, 94vw', 'her-frame'),
            figFrame(ids[1], '(min-width: 960px) 46vw, 94vw', 'her-frame'),
          ));
        } else if (ids.length === 1) {
          sec.append(figFrame(ids[0], '(min-width: 960px) 76vw, 94vw', 'her-frame her-solo', { badge: `${ch.num} · ${ratioLabel(ordered[ids[0]].w, ordered[ids[0]].h)}` }));
        }
        host.append(sec);
      });
      modeEditorial.append(host);
    };

    const buildZine = () => {
      const host = el('div', { class: 'wrap zine-host' });
      chapters.forEach((ch, k) => {
        const sec = el('section', { class: 'zine-sec', id: `side-${k + 1}` },
          el('header', { class: 'zine-tape' },
            el('span', { class: 'zine-side' }, `${ch.side} // ${ch.title.toUpperCase()}`),
            el('span', { class: 'zine-sub' }, ch.sub),
          ),
        );
        const ids = ch.indices;
        const portraits = ids.filter((idx) => ordered[idx].h > ordered[idx].w);
        const squares = ids.filter((idx) => ordered[idx].w === ordered[idx].h);
        const wides = ids.filter((idx) => ordered[idx].w > ordered[idx].h);

        wides.forEach((idx, j) => {
          sec.append(figFrame(idx, '(min-width: 960px) 76vw, 94vw', `zine-card zine-wide ${j % 2 ? 'zine-wide--r' : ''}`, { badge: `FRAME ${pad2(idx + 1)} // ${ratioLabel(ordered[idx].w, ordered[idx].h)}` }));
        });
        if (portraits.length === 2 && wides.length === 0) {
          sec.append(el('div', { class: 'zine-vert-pair' },
            figFrame(portraits[0], '(min-width: 960px) 42vw, 94vw', 'zine-card', { badge: `FRAME ${pad2(portraits[0] + 1)} // ${ratioLabel(ordered[portraits[0]].w, ordered[portraits[0]].h)}` }),
            figFrame(portraits[1], '(min-width: 960px) 42vw, 94vw', 'zine-card zine-offset', { badge: `FRAME ${pad2(portraits[1] + 1)} // ${ratioLabel(ordered[portraits[1]].w, ordered[portraits[1]].h)}` }),
          ));
        } else if (portraits.length) {
          const wall = el('div', { class: 'zine-wall' });
          portraits.forEach((idx, j) => {
            const isSoloOdd = portraits.length % 2 === 1 && j === portraits.length - 1;
            const cls = isSoloOdd ? 'zine-card zine-wall-solo' : `zine-card${j % 2 ? ' zine-offset' : ''}`;
            wall.append(figFrame(idx, '(min-width: 960px) 42vw, 94vw', cls, { badge: `FRAME ${pad2(idx + 1)} // ${ratioLabel(ordered[idx].w, ordered[idx].h)}` }));
          });
          sec.append(wall);
        }
        squares.forEach((idx) => {
          sec.append(figFrame(idx, '(min-width: 960px) 580px, 94vw', 'zine-card zine-vinyl', { badge: 'OUTRO // 1:1 SLEEVE' }));
        });
        host.append(sec);
      });
      modeEditorial.append(host);
    };

    const buildFolio = () => {
      const variant = shoot.variant || 'botanical';
      const host = el('div', { class: `wrap folio-wrap folio--${variant}` });
      if (variant === 'theatre') {
        const act1Btn = el('button', { type: 'button', class: 'prog-inspect' }, 'Inspect Act I ⤢');
        act1Btn.addEventListener('click', () => { all[baseIdx].btn = openLeadBtn; lightbox.open(baseIdx); });
        host.append(
          el('div', { class: 'folio-playbill' },
            el('p', { class: 'folio-playbill-top' }, '8 THE THEATRE · SYMPHONY · SCREENING PLAYBILL · 02 PLATES'),
            el('div', { class: 'folio-act1' },
              el('div', {},
                el('span', { class: 'folio-num' }, 'ACT I · THE SPOTLIGHT'),
                el('h2', { class: 'folio-title' }, 'Couple Embracing in the Crowd'),
                el('p', { class: 'folio-copy' }, lead.alt),
              ),
              act1Btn,
            ),
          ),
        );
        const ch = chapters[0];
        if (ch) {
          host.append(el('section', { class: 'folio-sec' },
            el('header', { class: 'folio-sec-head' },
              el('span', { class: 'folio-num' }, ch.num),
              el('h2', { class: 'folio-title' }, ch.title),
              el('p', { class: 'folio-copy' }, ch.sub),
            ),
            el('div', { class: 'folio-proscenium' }, figFrame(ch.indices[0], '(min-width: 960px) 84vw, 94vw', 'folio-plate')),
          ));
        }
      } else {
        if (shoot.background) host.append(el('p', { class: 'folio-foreword' }, shoot.background));
        chapters.forEach((ch) => {
          const ids = ch.indices;
          const sec = el('section', { class: 'folio-sec' });
          if (ids.length === 1) {
            sec.append(el('div', { class: 'folio-matte-solo' },
              el('div', { class: 'folio-matte-copy' },
                el('span', { class: 'folio-num' }, ch.num),
                el('h2', { class: 'folio-title' }, ch.title),
                el('p', { class: 'folio-copy' }, ch.sub),
              ),
              figFrame(ids[0], '(min-width: 960px) 58vw, 94vw', 'folio-matte'),
            ));
          } else {
            sec.append(
              el('header', { class: 'folio-sec-head' },
                el('span', { class: 'folio-num' }, ch.num),
                el('h2', { class: 'folio-title' }, ch.title),
                el('p', { class: 'folio-copy' }, ch.sub),
              ),
              el('div', { class: 'folio-spread' },
                figFrame(ids[0], '(min-width: 960px) 44vw, 94vw', 'folio-matte'),
                figFrame(ids[1], '(min-width: 960px) 44vw, 94vw', 'folio-matte folio-matte--drop'),
              ),
            );
          }
          host.append(sec);
        });
      }
      modeEditorial.append(host);
    };

    const buildKeepsake = () => {
      const host = el('div', { class: 'wrap ks-host' });
      chapters.forEach((ch) => {
        const sec = el('section', { class: 'ks-chapter' },
          el('header', { class: 'ks-head' },
            el('span', { class: 'ks-num' }, `MEMORIES · ${ch.num}`),
            el('h2', { class: 'ks-title' }, ch.title),
            el('p', { class: 'ks-sub' }, ch.sub),
          ),
        );
        const ids = ch.indices;
        const makePrint = (idx, sizes, cls = '') => figFrame(idx, sizes, `ks-print ${cls}`.trim(), { prefix: `#${pad2(idx + 1)}`, capClass: 'ks-cap' });
        if (ids.length === 3) {
          sec.append(
            makePrint(ids[0], '(min-width: 960px) 78vw, 94vw', 'ks-hero-print'),
            el('div', { class: 'ks-pair-tilt' },
              makePrint(ids[1], '(min-width: 960px) 44vw, 94vw', 'ks-tilt-l'),
              makePrint(ids[2], '(min-width: 960px) 44vw, 94vw', 'ks-tilt-r'),
            ),
          );
        } else if (ids.length === 4) {
          sec.append(el('div', { class: 'ks-grid-2' },
            ...ids.map((idx, j) => makePrint(idx, '(min-width: 960px) 44vw, 94vw', j % 2 ? 'ks-tilt-r' : 'ks-tilt-l')),
          ));
        } else {
          sec.append(el('div', { class: 'ks-pair-tilt' },
            ...ids.map((idx, j) => makePrint(idx, '(min-width: 960px) 44vw, 94vw', j % 2 ? 'ks-tilt-r' : 'ks-tilt-l')),
          ));
        }
        host.append(sec);
      });
      modeEditorial.append(host);
    };

    const buildLookbook = () => {
      const variant = shoot.variant || 'street';
      const prefix = variant === 'street' ? 'LOOK' : 'PLATE';
      const host = el('div', { class: `wrap lbk-wrap lbk--${variant}` },
        el('p', { class: 'lbk-banner' }, variant === 'street' ? `SAIGON STREET EDITORIAL · ${pad2(total)} LOOKS` : `COMMENCEMENT PORTRAIT FOLIO · ${pad2(total)} PLATES`),
      );
      chapters.forEach((ch) => {
        const sec = el('section', { class: 'lbk-sec' },
          el('header', { class: 'lbk-head' },
            el('span', { class: 'lbk-num-tag' }, ch.num),
            el('h2', { class: 'lbk-title' }, ch.title),
            el('p', { class: 'lbk-sub' }, ch.sub),
          ),
        );
        const ids = ch.indices;
        const makeLook = (idx, sizes, cls = '') => {
          const wrap = el('div', { class: `lbk-item ${cls}`.trim() },
            el('span', { class: 'lbk-ghost', 'aria-hidden': 'true' }, pad2(idx + 1)),
            figFrame(idx, sizes, 'lbk-frame', { prefix: `${prefix} ${pad2(idx + 1)}` }),
          );
          return wrap;
        };
        if (ids.length === 1) {
          const p = ordered[ids[0]];
          sec.append(makeLook(ids[0], '(min-width: 960px) 72vw, 94vw', p.h > p.w ? 'lbk-feature' : 'lbk-wide'));
        } else {
          for (let i = 0; i < ids.length; i += 2) {
            if (i + 1 < ids.length) {
              sec.append(el('div', { class: 'lbk-pair' },
                makeLook(ids[i], '(min-width: 960px) 40vw, 94vw', 'lbk-pair-a'),
                makeLook(ids[i + 1], '(min-width: 960px) 40vw, 94vw', 'lbk-pair-b'),
              ));
            } else {
              sec.append(makeLook(ids[i], '(min-width: 960px) 520px, 94vw', 'lbk-feature'));
            }
          }
        }
        host.append(sec);
      });
      modeEditorial.append(host);
    };

    const buildProgram = () => {
      const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
      const acts = ordered.slice(1).map((p, k) => ({ p, idx: k + 1 }));
      const progIndex = el('nav', { class: 'prog-index', 'aria-label': 'Concert program acts' },
        ...acts.map(({ p, idx }) =>
          el('a', { class: 'prog-pill', href: `#act-${idx}`, style: `--act-accent:${p.accent || t.accent}` },
            el('i', { class: 'prog-dot', 'aria-hidden': 'true' }),
            el('span', { class: 'prog-pill-act' }, p.act || `ACT ${ROMAN[idx - 1] || idx}`),
            el('span', { class: 'prog-pill-name' }, p.chapter || p.mood || ''),
          ),
        ),
      );
      const progList = el('div', { class: 'wrap prog-list' });
      for (const { p, idx } of acts) {
        const actAccent = p.accent || t.accent;
        const plateSizes = p.finale ? '(min-width: 960px) 780px, 94vw' : '(min-width: 960px) 52vw, 94vw';
        const plateBtn = makeFrameButton(idx, plateSizes, 'prog-plate-btn');
        plateBtn.style.setProperty('--ar', p.w / p.h);
        const plateWrap = el('div', { class: `prog-plate-wrap${p.finale ? ' prog-plate-wrap--finale' : ''}` },
          plateBtn,
          el('span', { class: 'prog-plate-tag' }, `PLATE ${pad2(idx + 1)} · ${ratioLabel(p.w, p.h)}`),
        );
        const inspectBtn = el('button', { type: 'button', class: 'prog-inspect' }, 'Inspect full plate ⤢');
        inspectBtn.addEventListener('click', () => {
          all[baseIdx + idx].btn = plateBtn;
          lightbox.open(baseIdx + idx);
        });

        let card;
        if (p.finale) {
          const credits = p.credits?.length
            ? el('ul', { class: 'prog-credits' }, ...p.credits.map((c) => el('li', {}, c)))
            : '';
          card = el('article', {
            class: 'prog-finale',
            id: `act-${idx}`,
            'data-fig-num': pad2(idx + 1),
            style: `--act-accent:${actAccent}`,
          },
          el('p', { class: 'prog-kicker' },
            el('i', { class: 'prog-dot', 'aria-hidden': 'true' }),
            `${p.act || `ACT ${ROMAN[idx - 1] || idx}`} · FINALE · ${p.mood || ''}`,
          ),
          el('h2', { class: 'prog-chapter' }, p.chapter || `Set ${idx}`),
          p.frames ? el('p', { class: 'prog-spec' }, p.frames) : '',
          plateWrap,
          p.note ? el('p', { class: 'prog-note prog-note--center' }, p.note) : '',
          credits,
          inspectBtn,
          );
        } else {
          const side = el('div', { class: 'prog-side' },
            el('span', { class: 'prog-roman', 'aria-hidden': 'true' }, ROMAN[idx - 1] || String(idx)),
            el('p', { class: 'prog-kicker' },
              el('i', { class: 'prog-dot', 'aria-hidden': 'true' }),
              [p.act || `ACT ${ROMAN[idx - 1] || idx}`, p.mood].filter(Boolean).join(' · '),
            ),
            el('h2', { class: 'prog-chapter' }, p.chapter || `Act ${idx}`),
            p.frames ? el('p', { class: 'prog-spec' }, p.frames) : '',
            p.note ? el('p', { class: 'prog-note' }, p.note) : '',
            inspectBtn,
          );
          card = el('article', {
            class: `prog-act${idx % 2 === 0 ? ' prog-act--flip' : ''}`,
            id: `act-${idx}`,
            'data-fig-num': pad2(idx + 1),
            style: `--act-accent:${actAccent}`,
          }, plateWrap, side);
        }
        card.addEventListener('pointerenter', () => setAmbient(actAccent));
        card.addEventListener('pointerleave', () => setAmbient(t.accent));
        progList.append(card);
      }
      modeEditorial.append(el('div', { class: 'wrap' }, progIndex), progList);
    };

    const CURATE = {
      program: buildProgram,
      arena: buildArena,
      heritage: buildHeritage,
      zine: buildZine,
      folio: buildFolio,
      keepsake: buildKeepsake,
      lookbook: buildLookbook,
    };
    if (CURATE[shoot.layout]) {
      CURATE[shoot.layout]();
    } else {
      const spreads = el('div', { class: 'ed-spreads' });
      for (let idx = 1; idx < total; idx++) {
        spreads.append(el('div', { class: 'wrap' }, figFrame(idx, '(min-width: 960px) 920px, 94vw', 'ed-solo')));
      }
      modeEditorial.append(spreads);
    }

    /* Mode 2: 35mm Interactive Filmstrip */
    const modeFilmstrip = el('div', { class: 'story-mode-panel filmstrip-panel', id: 'mode-filmstrip', hidden: '' });
    const filmMeta = `DG.TWNG 400 · HCMC · ${String(shoot.year || 'ARCHIVE').toUpperCase()}`;
    const filmSlides = ordered.map((p, idx) => {
      const btn = makeFrameButton(idx, '(min-width: 900px) 62vw, 88vw', 'film-btn');
      btn.style.setProperty('--ar', p.w / p.h);
      const slide = el('figure', { class: 'film-frame', 'data-film-idx': String(idx) },
        el('div', { class: 'film-edge-top' }, el('span', {}, `${pad2(idx + 1)}A`), el('span', {}, filmMeta)),
        btn,
        el('figcaption', { class: 'film-cap' }, p.alt),
      );
      return slide;
    });
    const filmTrack = el('div', { class: 'filmstrip-track', tabindex: '0', 'aria-label': '35mm filmstrip frames' }, ...filmSlides);
    const filmPrev = el('button', { type: 'button', class: 'film-nav-btn' }, '← Prev frame');
    const filmNext = el('button', { type: 'button', class: 'film-nav-btn' }, 'Next frame →');
    const filmReadout = el('span', { class: 'film-readout' }, `FRAME 01 / ${pad2(total)}`);

    let currentFilmIdx = 0;
    const goFilm = (nextIdx) => {
      currentFilmIdx = Math.max(0, Math.min(total - 1, nextIdx));
      filmSlides[currentFilmIdx].scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      filmReadout.textContent = `FRAME ${pad2(currentFilmIdx + 1)} / ${pad2(total)}`;
      liveFrameEl.textContent = `FIG. ${pad2(currentFilmIdx + 1)} / ${pad2(total)}`;
      filmSlides.forEach((s, i) => s.classList.toggle('is-centered', i === currentFilmIdx));
    };
    filmPrev.addEventListener('click', () => goFilm(currentFilmIdx - 1));
    filmNext.addEventListener('click', () => goFilm(currentFilmIdx + 1));
    filmSlides[0]?.classList.add('is-centered');

    let fDown = false; let fX = 0; let fLeft = 0; let fDrag = false;
    filmTrack.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      fDown = true; fDrag = false; fX = e.clientX; fLeft = filmTrack.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!fDown) return;
      const dx = e.clientX - fX;
      if (Math.abs(dx) > 6) {
        fDrag = true;
        filmTrack.classList.add('is-dragging');
        filmTrack.scrollLeft = fLeft - dx;
      }
    });
    window.addEventListener('pointerup', () => {
      if (!fDown) return;
      fDown = false;
      filmTrack.classList.remove('is-dragging');
      setTimeout(() => { fDrag = false; }, 0);
    });
    filmTrack.addEventListener('click', (e) => { if (fDrag) { e.preventDefault(); e.stopPropagation(); } }, true);

    modeFilmstrip.append(
      el('div', { class: 'film-sprockets', 'aria-hidden': 'true' }),
      filmTrack,
      el('div', { class: 'film-sprockets', 'aria-hidden': 'true' }),
      el('div', { class: 'wrap film-bar' }, filmPrev, filmReadout, filmNext),
    );

    /* Mode 3: Darkroom Light-Table Contact Sheet */
    const modeContact = el('div', { class: 'story-mode-panel wrap contact-sheet-panel', id: 'mode-contact', hidden: '' });
    const sheetHead = el('div', { class: 'contact-sheet-head' },
      el('span', {}, `CONTACT SHEET · ${shoot.title.toUpperCase()}`),
      el('span', {}, `${total} EXPOSURES · CLICK ANY FRAME TO INSPECT`),
    );
    const sheetGrid = el('ul', { class: 'contact-sheet-grid' },
      ...ordered.map((p, idx) => {
        const btn = makeFrameButton(idx, '(min-width: 900px) 22vw, 46vw', 'cs-frame-btn');
        const cell = el('li', { class: `cs-cell${p.lead ? ' is-lead' : ''}` },
          el('div', { class: 'cs-top' },
            el('span', { class: 'cs-num' }, `${pad2(idx + 1)}A`),
            p.lead ? el('span', { class: 'cs-star' }, '★ LEAD') : el('span', { class: 'cs-ratio' }, ratioLabel(p.w, p.h)),
          ),
          btn,
          el('div', { class: 'cs-foot' }, `${p.w}×${p.h}`),
        );
        return cell;
      }),
    );
    modeContact.append(sheetHead, sheetGrid);

    const panels = { editorial: modeEditorial, filmstrip: modeFilmstrip, contact: modeContact };
    modeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.mode;
        modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        Object.entries(panels).forEach(([k, panel]) => { panel.hidden = k !== target; });
        if (target === 'filmstrip') goFilm(currentFilmIdx);
        if (window.gsap && !reduced.matches) {
          gsap.fromTo(panels[target], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.32, clearProps: 'transform,opacity' });
        }
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      });
    });

    $('story').append(storyHero, storyBar, modeEditorial, modeFilmstrip, modeContact, nextLink(shoot.slug));
    setMeta(`${shoot.title} — Dg.Twng`, `${shoot.title}: ${plural(total, 'photo')}${shoot.genre ? `, ${shoot.genre.toLowerCase()} photography` : ''} by Dg.Twng in Ho Chi Minh City.`);

    /* Live editorial FIG counter on scroll */
    if ('IntersectionObserver' in window) {
      const figObs = new IntersectionObserver((entries) => {
        if (modeEditorial.hidden) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            liveFrameEl.textContent = `FIG. ${entry.target.dataset.figNum} / ${pad2(total)}`;
          }
        }
      }, { rootMargin: '-35% 0px -45% 0px' });
      modeEditorial.querySelectorAll('[data-fig-num]').forEach((elFig) => figObs.observe(elFig));
    }

    if (window.gsap && !reduced.matches) {
      gsap.from('.story-plaque', { opacity: 0, y: 18, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          document.querySelectorAll('.ed-asym-inset').forEach((inset) => {
            gsap.to(inset, {
              y: -36,
              ease: 'none',
              scrollTrigger: { trigger: inset.closest('.ed-asym'), start: 'top bottom', end: 'bottom top', scrub: 0.5 },
            });
          });
          document.querySelectorAll('.ed-cinema img').forEach((img) => {
            gsap.fromTo(img, { scale: 1.07 }, {
              scale: 1,
              ease: 'none',
              scrollTrigger: { trigger: img.closest('.ed-cinema'), start: 'top bottom', end: 'bottom top', scrub: 0.6 },
            });
          });
        });
      }
    }
  };

  const renderMore = () => {
    applyAmbientTheme('other');
    const jump = el('nav', { class: 'more-jump', 'aria-label': 'Archive sets' },
      ...more.map((s) => {
        const t = getTheme(s.slug);
        return el('a', { class: 'more-jump-pill', href: `#set-${s.slug}`, style: `--ev-accent:${t.accent}` },
          el('i', { 'aria-hidden': 'true' }),
          s.title,
          el('span', {}, pad2(s.photos.length)),
        );
      }),
    );
    const head = el('div', { class: 'story-more-head wrap' },
      el('div', { class: 'story-topbar' }, backLink()),
      buildPlate({ slug: 'other', title: 'More moments', variant: 'story', headingTag: 'h1', headingId: 'story-title' }),
      el('p', { class: 'more-intro' }, 'Smaller sets from concerts, fan meetings and the street.'),
      jump,
    );
    $('story').append(head);

    const makeMoreFigure = (p, sizes, ctx, cls = '') => {
      const btn = photoButton(p, sizes, ctx, 'cur-btn');
      btn.style.setProperty('--ar', p.w / p.h);
      return el('figure', { class: `cur-fig ${cls}`.trim() },
        btn,
        el('figcaption', { class: 'cur-cap' },
          el('span', { class: 'cur-fig-num' }, ratioLabel(p.w, p.h)),
          el('span', { class: 'cur-fig-alt' }, p.alt),
        ),
      );
    };

    const listWrap = el('div', { class: 'wrap' });
    for (const s of more) {
      const ctx = { slug: s.slug, title: s.title };
      const t = getTheme(s.slug);
      const divider = buildPlate({
        slug: s.slug,
        title: s.title,
        metaLine: meta(s),
        countLine: plural(s.photos.length, 'frame'),
        variant: 'more',
        headingTag: 'h2',
        headingId: `set-${s.slug}`,
      });
      let body;
      if (s.slug === '5am-concert') {
        body = el('div', { class: 'more-triptych' },
          makeMoreFigure(s.photos[0], '(min-width: 960px) 84vw, 94vw', ctx, 'more-triptych-lead'),
          el('div', { class: 'more-triptych-row' },
            makeMoreFigure(s.photos[1], '(min-width: 960px) 44vw, 94vw', ctx),
            makeMoreFigure(s.photos[2], '(min-width: 960px) 44vw, 94vw', ctx),
          ),
        );
      } else if (s.slug === 'ai-phuong') {
        body = el('div', { class: 'more-cinema' },
          el('div', { class: 'more-cinema-stage' },
            makeMoreFigure(s.photos[0], '(min-width: 960px) 45vw, 94vw', ctx),
            makeMoreFigure(s.photos[1], '(min-width: 960px) 45vw, 94vw', ctx),
          ),
          makeMoreFigure(s.photos[2], '(min-width: 960px) 620px, 94vw', ctx, 'more-cinema-detail'),
        );
      } else {
        body = el('div', { class: 'more-sheet' },
          el('div', { class: 'more-sheet-head' }, el('span', {}, `35MM ARCHIVE ROLL · ${pad2(s.photos.length)} EXPOSURES`), el('span', {}, 'HCMC')),
          justifiedRows(s.photos, ctx),
        );
      }
      const sec = el('section', { class: 'more-set', 'aria-labelledby': `set-${s.slug}`, style: `--ev-accent:${t.accent}` }, divider, body);
      sec.addEventListener('pointerenter', () => setAmbient(t.accent));
      sec.addEventListener('pointerleave', () => setAmbient('#e8f566'));
      listWrap.append(sec);
    }
    $('story').append(listWrap, nextLink('more'));
    setMeta('More moments — Dg.Twng', 'Smaller sets from concerts, fan meetings and the street, photographed by Dg.Twng in Ho Chi Minh City.');
  };

  /* Darkroom Cinema Lightbox with Filmstrip Scrubber & Auto-Hide HUD */
  const lightbox = (() => {
    const dlg = $('lightbox');
    const stage = $('lb-stage');
    const count = $('lb-count');
    const badge = $('lb-badge');
    const caption = $('lb-caption');
    const thumbsHost = $('lb-thumbs');
    const progressFill = $('lb-progress-fill');
    const closeBtn = $('lb-close');
    const hudToggle = $('lb-hud-toggle');
    const controls = [closeBtn, $('lb-prev'), $('lb-next'), hudToggle];
    const canMorph = () => !reduced.matches && typeof document.startViewTransition === 'function';
    let index = 0;
    let thumbBtns = [];

    const lbSizes = (p) => `min(92vw, ${((78 * p.w) / p.h).toFixed(2)}vh)`;
    const wrap = (i) => (i + all.length) % all.length;
    const preload = (i) => {
      const img = new Image();
      img.sizes = lbSizes(all[i].p);
      img.srcset = srcset(all[i].p);
    };

    const buildThumbs = () => {
      if (thumbBtns.length === all.length) return;
      thumbBtns = all.map((item, i) => {
        const t = getTheme(item.shootCtx?.slug || 'other');
        const btn = el('button', {
          type: 'button',
          class: 'lb-thumb',
          style: `--tar:${item.p.w}/${item.p.h};--ev-accent:${t.accent}`,
          'aria-label': `Jump to frame ${i + 1}`,
        }, el('img', { src: `${item.p.file}-800.webp`, alt: '', loading: 'lazy', decoding: 'async' }));
        btn.addEventListener('click', () => { index = i; render(); });
        return btn;
      });
      thumbsHost.replaceChildren(...thumbBtns);
    };

    const render = () => {
      buildThumbs();
      const item = all[index];
      const t = getTheme(item.shootCtx?.slug || 'other');
      stage.replaceChildren(image(item.p, { sizes: lbSizes(item.p), eager: true }));
      count.textContent = `${pad2(index + 1)} / ${pad2(all.length)}`;
      if (badge) {
        badge.style.setProperty('--ev-accent', t.accent);
        badge.replaceChildren(el('i', { 'aria-hidden': 'true' }), item.shootCtx?.title || 'Dg.Twng');
      }
      if (caption) caption.textContent = item.p.alt || '';
      if (progressFill) {
        progressFill.style.width = `${(((index + 1) / all.length) * 100).toFixed(2)}%`;
        progressFill.style.background = t.accent;
      }
      thumbBtns.forEach((b, i) => {
        const active = i === index;
        b.setAttribute('aria-current', String(active));
        if (active) b.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      });
      preload(wrap(index + 1));
      preload(wrap(index - 1));
    };

    const lbImg = () => stage.querySelector('img');
    const gridImg = () => all[index].btn?.querySelector('img') || null;
    const decoded = () => lbImg()?.decode().catch(() => {});

    const open = async (i) => {
      index = i;
      dlg.classList.remove('is-hud-hidden');
      if (hudToggle) hudToggle.textContent = 'Hide UI';
      const from = gridImg();
      const show = () => {
        render();
        dlg.showModal();
        closeBtn.focus();
      };
      if (canMorph() && from) {
        from.style.viewTransitionName = 'photo';
        const vt = document.startViewTransition(async () => {
          from.style.viewTransitionName = '';
          show();
          lbImg().style.viewTransitionName = 'photo';
          await decoded();
        });
        await vt.finished.catch(() => {});
        if (lbImg()) lbImg().style.viewTransitionName = '';
      } else {
        show();
      }
    };

    const close = async () => {
      const btn = all[index].btn;
      const done = () => {
        dlg.close();
        btn?.focus({ preventScroll: true });
      };
      const to = gridImg();
      if (canMorph() && to && lbImg()) {
        btn.scrollIntoView({ block: 'nearest' });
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
      } else {
        done();
      }
    };

    const go = (step) => {
      index = wrap(index + step);
      render();
    };
    const toggleHud = () => {
      const hidden = dlg.classList.toggle('is-hud-hidden');
      if (hudToggle) hudToggle.textContent = hidden ? 'Show UI' : 'Hide UI';
    };

    $('lb-prev').addEventListener('click', () => go(-1));
    $('lb-next').addEventListener('click', () => go(1));
    closeBtn.addEventListener('click', close);
    hudToggle?.addEventListener('click', toggleHud);
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'h' || e.key === 'H') toggleHud();
      else if (e.key === 'Tab') {
        const i = controls.indexOf(document.activeElement);
        const j = e.shiftKey ? (i <= 0 ? controls.length - 1 : i - 1) : (i + 1) % controls.length;
        e.preventDefault();
        controls[j].focus();
      }
    });

    let startX = null;
    let moved = false;
    stage.addEventListener('pointerdown', (e) => { startX = e.clientX; moved = false; });
    stage.addEventListener('pointermove', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 8) moved = true;
      if (!reduced.matches && lbImg()) {
        lbImg().style.transform = `translateX(${Math.max(-140, Math.min(140, dx)) * 0.45}px)`;
      }
    });
    stage.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (lbImg()) lbImg().style.transform = '';
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      else if (!moved) toggleHud();
    });
    stage.addEventListener('pointercancel', () => {
      startX = null;
      if (lbImg()) lbImg().style.transform = '';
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

  /* Two Sides of One Sheet: top + bottom page-peel corners & Alt+Shift+F */
  const setupSheetPeel = () => {
    const peels = [...document.querySelectorAll('[data-sheet-peel]')];
    const wipe = document.querySelector('[data-sheet-wipe]');
    const flipTo = (url, origin = '100% 100%') => {
      if (!wipe || reduced.matches) { location.href = url; return; }
      wipe.style.setProperty('--wipe-origin', origin);
      wipe.classList.add('is-active');
      setTimeout(() => { location.href = url; }, 310);
    };
    peels.forEach((peel) => {
      peel.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        flipTo(peel.href, peel.dataset.peelOrigin || '100% 100%');
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyF') {
        e.preventDefault();
        const first = peels[0];
        flipTo(first ? first.href : 'index.html', first?.dataset.peelOrigin || '100% 0%');
      }
    });
  };
  setupSheetPeel();

  /* Route */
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
