(() => {
  const data = window.PHOTO_DATA;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const SIZES = [800, 2048];
  const GAP = 8;

  const $ = (id) => document.getElementById(id);
  const el = (tag, attrs = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    node.append(...kids);
    return node;
  };
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const href = (slug) => `photography.html?shoot=${encodeURIComponent(slug)}`;

  const stories = data.shoots.filter((s) => s.group === 'story');
  const more = data.shoots.filter((s) => s.group !== 'story');
  const titleOf = (slug) => (data.shoots.find((s) => s.slug === slug) || {}).title || '';

  /* Images: file is "assets/photography/<slug>/<NN>"; 800 and 2048 are the long edge, so widths are scaled. */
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
    { threshold: 0.15 },
  );
  const develop = (img) => {
    if (!developing) return;
    img.classList.add('is-pending');
    developing.observe(img);
  };

  /* Lightbox photos of the current view, in page order. */
  const all = [];
  const photoButton = (p, sizes) => {
    const index = all.length;
    const btn = el('button', { class: 'photo', type: 'button' });
    const img = image(p, { sizes });
    btn.append(img);
    btn.addEventListener('click', () => lightbox.open(index));
    develop(img);
    all.push({ p, btn });
    return btn;
  };

  /* Justified rows. Greedy fill; a row keeps whichever of "with" or "without" the overflowing
     photo lands closer to the target height. The last row keeps the target height. */
  const justifiedRows = (photos) => {
    const host = el('div', { class: 'rows' });
    const buttons = photos.map((p) => photoButton(p, '100vw'));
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

  const meta = (s) => [s.genre, s.year].filter(Boolean).join(', ');
  const setMeta = (title, description) => {
    document.title = title;
    document.querySelector('meta[name="description"]').setAttribute('content', description);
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

    $('highlights').append(
      ...highlights.map((h) => {
        const ar = h.w / h.h;
        const img = image(h, { sizes: `calc(${ar.toFixed(3)} * clamp(220px, 32vw, 420px))` });
        develop(img);
        return el('li', { style: `--ar: ${ar}` }, el('a', { href: href(h.slug), 'aria-label': `${titleOf(h.slug)}, ${h.alt}` }, img));
      }),
    );

    $('services').append(
      ...services.items.map((item) => {
        const link = el('a', { class: 'text-link', href: '#work', 'data-genre': item.genre }, `See ${item.genre.toLowerCase()} work`);
        return el('li', {}, el('h3', {}, item.title), el('p', {}, item.text), link);
      }),
    );
    $('rates').textContent = services.note;

    /* Work: genre filter and shoot cards */
    const genres = [...new Set(stories.map((s) => s.genre).filter(Boolean))];
    const countOf = (g) => stories.filter((s) => s.genre === g).length;
    const filterBar = $('filters');
    const card = (slug, title, line, count, cover) => {
      const img = image(cover, { sizes: '(min-width: 1001px) 30vw, (min-width: 601px) 46vw, 92vw', alt: cover.alt });
      develop(img);
      return el(
        'li',
        {},
        el('a', { class: 'card', href: href(slug) }, el('span', { class: 'card-media' }, img), el('h3', {}, title), ...(line ? [el('p', {}, line)] : []), el('p', {}, count)),
      );
    };
    const cards = [];
    for (const s of stories) {
      const lead = s.photos.find((p) => p.lead) || s.photos[0];
      cards.push({ genre: s.genre, node: card(s.slug, s.title, meta(s), plural(s.photos.length, 'photo'), lead) });
    }
    if (more.length) {
      const total = more.reduce((n, s) => n + s.photos.length, 0);
      cards.push({ genre: null, node: card('more', 'More moments', '', plural(total, 'photo'), more[0].photos[0]) });
    }
    $('cards').append(...cards.map((c) => c.node));

    const buttons = ['All', ...genres].map((g) => {
      const n = g === 'All' ? stories.length : countOf(g);
      return el('button', { class: 'filter', type: 'button', 'aria-pressed': String(g === 'All'), 'data-genre': g }, g, el('span', { class: 'count' }, String(n)));
    });
    filterBar.append(...buttons);
    const apply = (genre) => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.genre === genre));
      for (const c of cards) c.node.hidden = genre !== 'All' && c.genre !== genre;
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
  };

  /* Story: one shoot */
  const nextLink = (current) => {
    const order = [...stories.map((s) => ({ slug: s.slug, title: s.title })), ...(more.length ? [{ slug: 'more', title: 'More moments' }] : [])];
    const i = order.findIndex((o) => o.slug === current);
    const n = order[(i + 1) % order.length];
    return el('a', { class: 'next', href: href(n.slug) }, `Next: ${n.title}`);
  };
  const back = () => el('a', { class: 'back text-link', href: 'photography.html#work' }, 'Back to all work');

  const renderStory = (shoot) => {
    const lead = shoot.photos.find((p) => p.lead) || shoot.photos[0];
    const rest = shoot.photos.filter((p) => p !== lead);
    const portrait = lead.h > lead.w;
    const facts = [['Role', shoot.role], ['Year', shoot.year], ['Genre', shoot.genre]].filter(([, v]) => v != null && v !== '');

    const leadBtn = photoButton(lead, portrait ? '(min-width: 901px) 58vw, 100vw' : '100vw');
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
      el('h1', { class: 'story-title', id: 'story-title', tabindex: '-1' }, shoot.title),
      el('div', { class: `lead-grid${portrait ? ' is-portrait' : ''}` }, leadBtn, text),
    );
    if (rest.length) $('story').append(justifiedRows(rest));
    $('story').append(nextLink(shoot.slug));
    setMeta(`${shoot.title} — Dg.Twng`, `${shoot.title}: ${plural(shoot.photos.length, 'photo')}${shoot.genre ? `, ${shoot.genre.toLowerCase()} photography` : ''} by Dg.Twng in Ho Chi Minh City.`);
  };

  const renderMore = () => {
    $('story').append(
      back(),
      el('h1', { class: 'story-title', id: 'story-title', tabindex: '-1' }, 'More moments'),
      el('p', { class: 'story-intro' }, 'Smaller sets from concerts, fan meetings and the street.'),
    );
    for (const s of more) {
      $('story').append(
        el('section', { class: 'more-set', 'aria-labelledby': `set-${s.slug}` }, el('h2', { id: `set-${s.slug}` }, s.title), ...(meta(s) ? [el('p', { class: 'meta' }, meta(s))] : []), justifiedRows(s.photos)),
      );
    }
    $('story').append(nextLink('more'));
    setMeta('More moments — Dg.Twng', 'Smaller sets from concerts, fan meetings and the street, photographed by Dg.Twng in Ho Chi Minh City.');
  };

  /* Lightbox: morphs the clicked photo into the viewer with the View Transitions API. */
  const lightbox = (() => {
    const dlg = $('lightbox');
    const stage = $('lb-stage');
    const count = $('lb-count');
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
      stage.replaceChildren(image(all[index].p, { sizes: lbSizes(all[index].p), eager: true }));
      count.textContent = `${index + 1} / ${all.length}`;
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
    stage.addEventListener('pointerup', (e) => {
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', () => {
      startX = null;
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
