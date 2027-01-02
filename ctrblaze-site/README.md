# ctrblaze.com

The home site: one main page, plus pages for each tool and Search Blitz. Plain HTML and CSS with no dependencies.

- `build.mjs`: all the text and page templates
- `static/`: styles, fonts, icon and scripts
  - `site.js` runs the menu and loads `cursor.js`, the flame cursor, on every page
  - `home.js` runs the deck of sites, the timeline fuse and the BLITZ keys (`blitz-scene.js`)
  - `world.js` holds what the 3D scenes share
  - `shots/` holds the site screenshots, 1120 by 700. The list of sites, skills and timeline entries is at the top of `build.mjs`. Only describe work that is on record.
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

`static/scenes.js` draws the three animations in "What I'm good at". Add `?at=8` to the page address to freeze them at second 8 and check a frame.
