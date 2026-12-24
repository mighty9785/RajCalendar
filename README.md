# RajGov Calendar

This is a static site served from the domain root. The generated HTML, CSS and WebP files are included for GitHub Pages. No application server is needed.

## Local development

Run these commands from the repository root with Node.js 22+ and Python 3.

```sh
node scripts/build-site.mjs
python -m http.server 8000
```

Open `http://localhost:8000/`, `/calendar/2026/` or `/calendar/2027/`. Use HTTP so that local modules, asset URLs and navigation work correctly.

- Edit calendar layouts and metadata in `scripts/build-calendar.mjs`. The homepage selects the current Indian calendar year or the latest earlier edition. Year pages contain the holiday list in the initial HTML.
- Edit shared navigation and footer in `components/`. The build replaces the marked regions in the pages and exam archives, regenerates the article list and article pages from trusted editorial HTML in `articles/articles.json`, then creates the sitemap.
- After changing utility classes on articles or tools, rebuild the local Tailwind subset with `npx --yes tailwindcss@3.4.17 -c tailwind.config.cjs -i scripts/utilities.css -o assets/utilities.css --minify`. The calendar pages only use `site.css` and `calendar/calendar.css`.
- Run `python scripts/check-site.py` with Playwright for Python and Chromium installed. Set `CHROMIUM` if the binary is outside /usr/bin/chromium. This starts a temporary loopback server and blocks external services.

## Adding an edition

1. Add the twelve JPGs and PDF under `assets/<year>/`. Add a matching entry to `calendar-years.json`.
2. Transcribe public and optional holidays and the small lunar annotations in `scripts/almanac.mjs`. Compare the Saka and Vikram headings, day offsets and Panch Gaurav panels to the printed edition. Adjust `js/light-calendar.js` and `js/panels.js` when those change.
3. Run `bash scripts/prepare-images.sh` with ImageMagick for the optimized previews. The current crop coordinates and shared photo panels are specific to the 2026 and 2027 layout. Keep downloads pointed at the original files.
4. Rebuild the site and inspect the new image and HTML versions before deploying.

## Adaptive display

Auto uses a 100,000 bit/s threshold, the browser's estimated downlink or page transfer timing and an in-flight transfer check. It also honors Save-Data. These estimates can vary. Users can override the mode from the calendar toolbar. Only the selected month is displayed. HTML mode uses text, a table and small decorative images. Expanding an image or saving a JPG opens the full resolution original.

Month links are zero-based, for example `/calendar/2027/#month-0` for January. The holiday directory is at `/calendar/2027/#holidays`. Google Analytics and lazy ad scripts on the homepage start after the first image renders, avoiding competition with low-bandwidth calendar loads.
