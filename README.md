# Shiwam Singh | Mountain meteorology

Independent redesign of the original portfolio at commit a0bf9c6. Static site with no runtime dependencies beyond the browser and external forecast APIs. The homepage includes an AI-generated Himalayan panorama (1921 × 819, with a 2× upscaled version for larger displays), a portrait, a tower instrument guide, a neutral-profile experiment and a field photo viewer. The publication search supports filtered BibTeX exports. White and warm paper are independent of the valley simulation. One INTROMET image loads from the original public archive.



## Layout

| Path | What it is | Edit by hand? |
|---|---|---|
| `src/pages/*.html` | The text of each page | Yes. This is where content lives. |
| `src/layout.html` | Header, footer and `<head>` shared by every page | Yes |
| `assets/css/site.css` | Base styling, and the simulation styles | Yes |
| `assets/js/site.js` | Paper colour switch, menu, search (Ctrl K), citation boxes, filters | Yes |
| `assets/js/hero.js` | The animated valley on the home page | Yes |
| `assets/js/explorer.js` | Stability function explorer on the Research page | Yes |
| `assets/js/forecast.js` | The Forecast page (weather, 7-day chart, air quality, advisories for the visitor's location) and the weather band on the home page. Data: Open-Meteo, CAMS, Google WeatherNext 2 | Yes |
| `assets/js/gallery.js` | Gallery albums and the full-screen viewer | Yes |
| `gallery/gallery.json` | Album list, titles, captions | Captions, yes |
| `index.html`, `about.html`, ... at the root | Finished pages | No, they are generated |
| `assets/js/search-index.js`, `sitemap.xml`, `robots.txt` | Search entries and search-engine files | No, generated |

## Making a change

1. Edit the page in `src/pages/`, or the CSS and JS in `assets/`.
2. Run `python3 tools/build.py`. It rebuilds every page, the search index and the cache-busting version string.
3. Preview with `python3 -m http.server` and open http://localhost:8000.
4. Commit and push. Hard refresh with Ctrl+Shift+R.

Anything with a `data-find="Kind|Title|Description"` attribute and an `id` shows up in the site search.

## Adding photos

```
pip3 install pillow
python3 tools/add_photos.py egu-2026 photo1.jpg photo2.jpg \
    --title "EGU General Assembly 2026" --date 2026-05-05 \
    --place "Vienna, Austria" --category conference
```

Categories: `field`, `conference`, `school`, `campus`, `travel`. Photos are resized to 2000 px with 700 px thumbnails, and camera metadata (including GPS) is dropped. Write captions in `gallery/gallery.json`. For an event over several days, add `"end": "YYYY-MM-DD"` to the album and the gallery shows the range, for example 19 to 21 November 2026. Run the same command with an existing album id to add more photos to it. No rebuild is needed for photos.


## Design and deployment

The redesign uses assets/css/alpine.css and assets/js/alpine.js. Publish main from the repository root on GitHub Pages at /shiwam-portfolio/. Analytics are off. The original Cloudflare workflow is archived in tools/deploy.yml.disabled and cannot deploy from here.
