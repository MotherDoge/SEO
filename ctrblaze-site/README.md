# ctrblaze.com

The home site: one main page, plus pages for each tool, Search Blitz and past work. Plain HTML and CSS with no dependencies.

- `build.mjs`: all the text and page templates
- `static/`: styles, fonts, icon and scripts
  - `home.js` runs the title test. It works on its own; the 3D is added on top when the browser supports it.
  - `hero-scene.js` and `blitz-scene.js` are the 3D scenes, `world.js` holds what they share
  - `three.min.js` is three r180, bundled with only the parts these scenes import

Build it with `node build.mjs`. The result goes to `dist/`.

## Deploy
Actions > Deploy ctrblaze.com home site > Run workflow.

1. Run `staging` and check https://ctrblaze.com/new-site/
2. Take a full hosting backup, including the current `public_html/.htaccess`. The live deploy replaces that file, which turns off the old WordPress pages.
3. Run `live`.
4. Submit https://ctrblaze.com/sitemap.xml in Search Console.

The live deploy only replaces `.htaccess`, `404.html` and `robots.txt`, and adds the new pages. Other folders in `public_html` (client demos and the tools) stay as they are.

To go back, restore `.htaccess` and delete `index.html` from `public_html`.

## Add Search Blitz
Put the game in `static/search-blitz-game/` with an `index.html`, then set `BLITZ_READY` to `true` in `build.mjs`.
