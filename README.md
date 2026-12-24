RajCalendar static website.

## Adding a calendar year

1. Add the year's 12 monthly JPG images and full-year PDF under `assets/<year>/`, using `Rajasthan_Calendar_<year>_<Mon>.jpg` (Jan through Dec) and `Rajasthan_Calendar_<year>.pdf`.
2. Add the year to `calendar-years.json` with its `year`, `assets` folder, `imagePrefix`, and `pdf` path.
3. Add a dedicated `calendar/<year>/index.html` page with year-specific SEO metadata, then add its URL to `sitemap.xml`.

The homepage automatically selects the current calendar year when its assets are configured; otherwise it displays the latest available year.
