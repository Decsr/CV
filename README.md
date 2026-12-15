# CV site

A static personal CV and portfolio site for Truong Nguyen Hoang Long, published with GitHub Pages at https://decsr.github.io/CV/. There is no build step and no framework.

## Files

- `index.html` is the CV page and `photography.html` is the photography page, with its own `photography.data.js`, `photo.css`, `photo.js` and `starburst.svg`.
- `site.data.js` holds the public content of the CV page. Edit it to update that page.
- `site.js` renders the pages from that data.
- `styles.css` holds all styles.
- `cv.pdf` is the downloadable CV. It is generated outside this repo and committed as is.
- `favicon.svg` and `assets/og-image.png` are the tab icon and the CV page's link preview image. The photography page uses `assets/og-photography.jpg` as its link preview, generated outside the repo.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

Push to `main`. GitHub Pages serves the `main` branch from `/ (root)` (Settings > Pages).

## Add a project

Add one object to `projects` in `site.data.js` and a card renders. Put the preview image in `assets/projects/`. Leave `github` or `demo` empty and that button is not shown. Set `featured: true` to make a card span the full row.

## Photography page

`photography.html` is a separate dark page for the Dg.Twng photography. It loads `photography.data.js`, `photo.css` and `photo.js` only (not `styles.css` or `site.js`). The same data file drives the Photography menu link and the Dg.Twng band on the CV page: both appear while `shoots` is not empty.

- `photography.html` shows the landing page: hero, highlights strip, services, a filterable grid of shoots, about and contact.
- `photography.html?shoot=<slug>` shows one shoot. `?shoot=more` shows all shoots whose group is `more` on one page. An unknown slug shows the landing page.
- `photography.data.js` holds everything the page says. Its header comment describes the shape: `brand`, `tagline`, `instagram`, `facebook`, `email`, `hero`, `highlights`, `services`, `about` and `shoots`. The file is generated from a photo export but is meant to be edited by hand.
- Images live in `assets/photography/<slug>/` as `NN-800.webp` and `NN-2048.webp`, where 800 and 2048 are the long edge in pixels and `NN` is the photo number (`01` is the lead). Only WebP is stored.

### Add a shoot by hand

1. Export each photo twice as WebP, with the long edge at 800 and at 2048 pixels, and save them as `assets/photography/<slug>/01-800.webp`, `01-2048.webp`, `02-800.webp` and so on.
2. Add an object to `shoots` in `photography.data.js`: `slug`, `title`, `year`, `genre`, `group` (`story` for its own page and card, `more` for the More moments page), `role`, `background` (any of these three may be `null`) and `photos`.
3. For each photo add `{ file: "assets/photography/<slug>/NN", w, h, lead, alt }`. `w` and `h` are the size of the 2048 file, `lead: true` marks the cover (exactly one per shoot) and `alt` is a short description of what is visible.
4. Keep stories before `more` shoots. To feature a shoot, add an entry to `highlights`. A service links to the genre filter by `genre`, so use the same spelling as the shoot.

## Optional Supabase content

The site can read its content from Supabase instead of `site.data.js`. Use only the publishable key. To try it locally, add `<script src="supabase-config.js"></script>` before `site.js` in the HTML. `supabase-config.js` is ignored by Git. Without it the site uses `site.data.js`.

## Privacy

GitHub Pages is public. Everything committed here, including `site.data.js` and `cv.pdf`, can be read by anyone. Do not commit phone numbers, private documents, passwords or service keys.
