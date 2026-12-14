# CV site

A static personal CV and portfolio site for Truong Nguyen Hoang Long, published with GitHub Pages at https://decsr.github.io/CV/. There is no build step and no framework.

## Files

- `index.html` is the CV page and `photography.html` is the photography page.
- `site.data.js` holds all public content. Edit it to update the site.
- `site.js` renders the pages from that data.
- `styles.css` holds all styles.
- `cv.pdf` is the downloadable CV. It is generated outside this repo and committed as is.
- `favicon.svg` and `assets/og-image.png` are the tab icon and the link preview image.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

Push to `main`. GitHub Pages serves the `main` branch from `/ (root)` (Settings > Pages).

## Add a project

Add one object to `projects` in `site.data.js` and a card renders. Put the preview image in `assets/projects/`. Leave `github` or `demo` empty and that button is not shown. Set `featured: true` to make a card span the full row.

## Add photos

Put the images in `assets/photography/` and add entries to `photography.photos` in `site.data.js` (`src`, `title`, `desc`, `category`). While `photos` is empty the Photography menu link and the callout on the CV page are hidden. They appear automatically once there is at least one photo.

## Optional Supabase content

The site can read its content from Supabase instead of `site.data.js`. Use only the publishable key. To try it locally, add `<script src="supabase-config.js"></script>` before `site.js` in the HTML. `supabase-config.js` is ignored by Git. Without it the site uses `site.data.js`.

## Privacy

GitHub Pages is public. Everything committed here, including `site.data.js` and `cv.pdf`, can be read by anyone. Do not commit phone numbers, private documents, passwords or service keys.
