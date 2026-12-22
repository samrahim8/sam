# samrahim.com

Sam Rahim's personal site. Static HTML, no framework. Live at https://www.samrahim.com (the apex `samrahim.com` redirects to `www`).

- Repo: `samrahim8/sam` on GitHub, branch `main`
- Hosting: Vercel project `sam-rahim-site`. **Every push to `main` deploys to production automatically.** Vercel runs `node build.mjs` first.

## Updating the homepage (the usual job)

All homepage copy lives in **`content.json`**. Edit that file, never the copy in `index.html`.

1. Edit `content.json`.
2. Run `node build.mjs`. It checks the copy rules, then writes the content into `index.html` and regenerates `llms.txt`. If it prints problems, fix them in `content.json` and run it again.
3. Preview if the layout could be affected: `python3 -m http.server 8000`, open http://localhost:8000.
4. Commit `content.json`, `index.html` and `llms.txt` together, then `git push origin main`.
5. Verify live after about a minute: `curl -sL https://www.samrahim.com | grep -F "<the new text>"`.

`node build.mjs --check` checks the copy and fails if `index.html` or `llms.txt` is out of date. Run it before pushing.

### What each field in content.json does

| Field | On the page |
|---|---|
| `meta.title`, `meta.description` | Browser tab title, search and link-preview text |
| `bio` | The paragraph under the name. Links are written `[text](https://url)` |
| `featureImage` | Full-width photo under the bio: `src` (file in `images/`), `alt`, `width`, `height` in pixels. Remove the field to hide it. Save new photos as WebP about 1400px wide (`cwebp -q 80 -resize 1400 0 in.png -o images/name.webp`) |
| `work[]` | "Work" section, newest first: `company`, `years` (use an en dash: `2021–2025`, `2026–now`), `title`, `description`, optional `link` `{label, url}`, optional `gallery` (only Street FC has one; the page has one gallery slot). Gallery clips are short muted MP4 loops in `video/` (about 320px wide, `ffmpeg -i in.gif -vf "fps=30,scale=320:-2,format=yuv420p" -c:v libx264 -crf 24 -movflags +faststart -an video/name.mp4`) each with a same-name `.webp` poster; the build checks for that |
| `education` | Line under Work |
| `kindWords[]` | "Kind Words" section: `quote` (no quote marks, the build adds them), `name`, `role`. The first one is set large, so keep it short. Real quotes, word for word |
| `personalEffects.intro` | First line of "Personal Effects" |
| `personalEffects.currently[]` | "Currently" list. Numbered automatically from 1 |
| `personalEffects.next[]`, `nextNote` | "Next on the list". Numbering continues after Currently; `nextNote` is the small line under it (optional) |
| `personalEffects.businessesAndProducts[]`, `watching[]` | Link lists: `name`, `url` |
| `contact.email`, `contact.linkedin` | Bottom of the page: two matching text links (the email address, then "LinkedIn") |

The "Updated December 1, 2026" line under the contact links is not in `content.json`. `node build.mjs` stamps the build date (Orlando time), so on Vercel it is the deploy date; `--check` ignores it.

Text fields are plain text plus `[text](url)` links. No HTML, no markdown emphasis. Curly quotes and en dashes are fine as they are. A spaced ` + ` is kept on one line automatically.

An empty `currently`, `next`, `businessesAndProducts` or `watching` list hides that row.

## Copy rules

The build enforces the starred ones; the rest are on you.

- \* No em dashes (—), and no spaced hyphens used as dashes. Rewrite the sentence.
- \* No emojis. No exclamation marks. One exception, Sam's own line: "Being a first-time dad!" (Currently #1, 2026-12-14), allowed by name in `build.mjs`.
- \* No italics or emphasis.
- No monospace text anywhere.
- When Sam gives you wording, use it word for word. Fix only what he names.
- Don't rewrite copy Sam didn't ask you to change, even on a "polish it" request.
- Don't add links, projects or sections he didn't ask for. He curates this site tightly; a project existing is not a reason to list it here.
- `+` is a mark, not a word. It only appears where it already is (the bio, the Consulting line and the Switchyards title). Use "and" in new copy.
- Plain, short, spoken sentences. No buzzwords, no narrator voice, no "Not X. Not Y. But Z." patterns.

## Settled decisions (don't re-propose)

- Every section starts closed.
- There is no Current Projects section (removed 2026-12-10, Sam's call): Work leads with The Extra Times (Founder, 2026–now), which replaced the Newspaper Department entry. Newspaper Department and The Performance Review are off the site; don't re-add them unless he asks. Old `#projects` links open Work.
- The consulting entry (was "Provisions") reads "I work with founders + operators on their biggest revenue challenges." (Sam's wording 2026-12-14, replacing his 2026-11-06 line); settled.
- Kind Words (2026-12-22, Sam asked for the provisions.work testimonials here): a third parcel between Work and Personal Effects, closed like the others. No headshots, logos, stars or carousel. In December the title reads "The Nice List" (Sam approved 2026-12-22): the `<head>` script adds `nice` to `<html>` from Dec 1 to Dec 31, then it goes back to "Kind Words" by itself on Jan 1, while the rest of the holiday layer stays to Jan 6. Both titles are in the trigger in `index.html`; `?holiday=on` / `off` previews them.
- High-agency copy pass (2026-12-01, Sam approved): active first-person verbs, same facts. Keep that voice in new copy; never go back to "helped" or "worked on".
- Personal Effects items are real, honest things Sam is doing. Don't pad the lists or invent items. Ask him.
- Favicon is "SR" in Bungee, chalk on ink. Rejected: a newspaper glyph, a cream +, his portrait, Instrument Serif initials. In the holiday season (Dec 1 to Jan 6, Sam asked 2026-12-10) `middleware.js` serves a Christmas version at the same paths: the same SR in Bungee as red-and-white candy cane on deep green, with a Santa hat on the S like the neon sign (`favicon-holiday.ico`, `favicon-holiday-32.png`, `favicon-holiday-192.png`, `apple-touch-icon-holiday.png`; the 32px and .ico use wider stripes so they read small). Bump the `?v=` on the icon links if you change them.

## Design changes

Layout, CSS and JS live in `index.html`. Everything between `<!-- build:NAME -->` and `<!-- /build:NAME -->` markers is generated from `content.json` and gets overwritten on every build. Edit outside the markers, or change the matching renderer in `build.mjs`.

- Design "Santa's workshop" (live 2026-12-08; replaced "Vintage Christmas", archived at `archive/vintage-christmas.html`; Racing green is at `archive/racing-green.html`). Same palette and textures as Vintage Christmas: olive `#46512A`, cream `#F2EDD2`, butter `#FBE3A0`, tomato `#E2422E`. The whole background is painted pegboard (`.pegboard`).
- Fonts: Neonderthaw (neon script) and Tilt Neon (neon block) for the sign, Lilita One for section titles, Nunito Sans for body. All from Google Fonts.
- Top: butter scallop trim along the very top edge (the red band was removed 2026-12-08, Sam's call), then a string of C9 lights drawn in JS as SVG. Glows use `mix-blend-mode: plus-lighter`, so `.marquee`, `.den` and their strands must not create a stacking context (keep `z-index: auto`).
- The name is a neon sign (`h1.neon`, read as "Sam Rahim's Workshop"): red script "Sam Rahim's" with a small neon Santa hat on the S, warm-white "WORKSHOP" below, on smoked acrylic cut to the letters' outline (SVG filters `#contour` and `#contour-sm`), hung from the trim on two wires whose length JS sets. It powers on with a flicker after the lights plug in; one O in WORKSHOP flickers every 14s. Sam liked the script font; keep it.
- Sections arrive as kraft-paper parcels tied with baker's twine. Opening one slips the twine off and tears the paper down the middle; it then scrolls itself into view if the card would run off the screen. Keep the unwrap quick (Sam asked for it to feel snappy).
- On wide screens (1240px and up) the left wall holds a Christmas tree during the holiday season (Sam swapped it in for the wrapping station 2026-12-10): a fir in a wooden slat crate (burlap round the trunk, tied with baker's twine) on a pegboard shelf with four 3D wrapped gifts (kraft with a tag, red polka dot, green tartan, cream with gold stars; lids, wrap-around ribbon, multi-loop bows), hung higher than the window (top 110px, Sam 2026-12-10) so the whole tree fits the first screen, 58 warm painted-glass C7 bulbs in the Tru-Tone style (Sam's reference, 2026-12-10: each bulb lights the needles near it with a tight halo, a faint amber glow from inside, a stronger amber glow on the wall; filaments breathe slowly, never blink; keep the tree deep green, big halos wash it out), powering on like the rest of the page: bulbs start as unlit glass, flicker on along the strings 1.5s after load, then the wall warms and the neon star buzzes on, vintage glass ornaments, tinsel, and a warm-white neon star matching the sign. The static drawing is `assets/tree.svg` (about 190 KB, so a script loads it only on wide screens in season; phones never download it); the bulbs, glows and star are inline (`svg.tree-lights`) so they can animate. The tree was drawn by a throwaway Python script; edit the SVG directly or redraw it.
- On phones and tablets (under 1240px) the same tree element is moved by script into the den, standing on the floor under the TV (no shelf), shown with `assets/tree-floor.webp` (70 KB, loaded only as the den gets close) and powering on when it scrolls into view (Sam asked for it 2026-12-10).
- Out of season the left wall is the wrapping station (Sam first picked it over hand tools and a tree 2026-12-08): a steel paper rack with red, green and kraft rolls and a cutter bar, a shelf of wrapped gifts and a tape dispenser, ribbon spools on a dowel with curled tails, scissors, blank tags. All one SVG (`svg.station`, ids prefixed `ss-`).
- The right wall is a window (`.window`): one night scene behind the glass (`svg.win-scene`: moon, hills, pines, a cabin with a lit window and chimney smoke), three depths of falling snow (`.win-snow`, tile heights divide the 232px glass so the loop is seamless), then the frame on top (`svg.win-frame`: frost, casing, wreath, candle on the sill). Ids prefixed `wn-`. Off season the snow, wreath, frost and tree caps go and the hills turn green.
- Bottom: "the den", wood paneling with a second strand and a 70s TV. Pressing play streams Christmas music from YouTube (`STATIONS` in the TV script, each with its length in seconds so the random start lands inside the video). Under each knob is a label and two buttons: Channel back/next, Volume -/+ (levels 0 to 10, shown as green bars on screen). The player pre-buffers silently so sound starts in about half a second, but only loads once scrolling pauses so it never stutters a scroll. The player needs http, so preview with `python3 -m http.server 8000`, never file://.
- Sideways overflow (light strings, sign glow, torn parcel paper) is clipped at the root (`html { overflow-x: clip }`) and where it hangs (`.marquee`, `.den`, and `.top`/`.list` on narrow screens). Never put `overflow` on `body`: with the root clipped, body becomes a second scroll area nested in the window and scrolling fights itself (it pulled visitors back up or held them at the bottom, fixed 2026-12-08).
- Cards are deckled with halftone dots. The rough edge is a CSS mask of four small edge SVGs (no filters), and the shadow sits on `.panel-body` itself.
- Phone speed rules (Safari renders SVG filters and blend modes in software; the site lagged on iPhones when scrolling after opening a section, fixed 2026-12-10): never put `filter: url(#...)` on anything big or anything that changes size; no `mix-blend-mode` on full-screen fixed layers on touch screens (`@media (hover: none)` turns them off); animations pause off screen (`.offscreen`, set by an IntersectionObserver), and so do the Street FC loops; on touch screens the YouTube player is only built once the TV is on screen and scrolling has paused; the scroll-into-view after opening a section is skipped if the visitor has started scrolling. The `#deckle` filter is still defined in the page but unused.
- Seasons: "Sam Rahim's Workshop" is the year-round identity. The holiday layer (Santa hat, both light strings, the tree, window snow, wreath, Christmas radio) shows Dec 1 to Jan 6 only: a script at the top of `<head>` puts `holiday` or `offseason` on `<html>`. Preview either with `?holiday=on` or `?holiday=off`. Off season the strings are `visibility: hidden` (not removed) so the sign keeps its spacing, and the neon powers on sooner. The den TV stays all year.
- Tapping the neon sign switches it off with a buzz-and-die flicker; tap again to relight (`.neon.dark`).
- Christmas radio: a small red tabletop radio fixed to the bottom-right corner (holiday only; shown at 72% size on phones so it doesn't cover the parcels; dial glows and the needle swings while it plays) that plays the den TV from anywhere on the page, with an arrow that scrolls to the TV. It appears after the lights plug in and hides while the TV itself is on screen. The TV script exposes `window.denTV` and fires a `tv:state` event the pill listens to.
- The den sits close under the contact links so the TV's top edge peeks in near the fold on desktop.
- Phone first. Check 390px wide before shipping a layout change.
- Section ids are deep-link targets: `#work`, `#kind-words`, `#personal-effects` (old `#arsenal` links are rewritten to `#personal-effects`, old `#projects` links to `#work`).

## Other files

| Path | What it is |
|---|---|
| `api/arsenal-fixtures.js` | Vercel function that proxies ESPN fixtures for the Arsenal block |
| `updates.html`, `updates/*.html` | Updates list and posts. Hand-edited, still in the old cream design. A new post is a new file in `updates/` plus a card in `updates.html` |
| `archive.html`, `archive/` | Old designs, password-protected by `middleware.js` |
| `middleware.js` | Archive password, plus the holiday swaps (link-preview card and favicons) |
| `og-image.jpg`, `og-image-holiday.jpg` | Link-preview cards (1200x630, about 200 KB each; keep them under 300 KB or WhatsApp shows no picture): the real desktop page in preview-card mode (`?og`: the neon sign centred between the left wall and the window, everything fully lit, no text or parcels). Holiday card = tree, sign, snowy window, lights; the other = wrapping station, sign, summer-night window. Tags point at `og-image.jpg?v=6` with width, height and alt tags; `middleware.js` serves the holiday card at that path Dec 1 to Jan 6. Re-render whenever the top of the page changes, with `python3 -m http.server 8000` running: render at 1440x756 (`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=1440,756 --virtual-time-budget=9000 --screenshot=/tmp/h.png "http://localhost:8000/?holiday=on&og"`, and `holiday=off`), scale to 1200x630 into the PNGs (`sips -z 630 1200 /tmp/h.png --out og-image-holiday.png`), then `sips -s format jpeg -s formatOptions 70 og-image-holiday.png --out og-image-holiday.jpg` (same for `og-image`). Bump `?v=`. The PNGs are the sources and still serve old shares |
| `vercel.json` | Build command, clean URLs, redirects for retired pages (`/v2`, `/orlando`, `/next`) |
| `.vercelignore` | Repo-only files kept off the live site (this file, `CLAUDE.md`, `.claude/`) |
| `streetfc-*.gif` | Original Street FC clips. The homepage uses `video/` instead; the archive still uses these. The holiday TV plays the small `assets/streetfc-tv.gif` |
| `assets/holiday.css`, `assets/holiday.js` | Holiday layer for the old Racing green design. The live homepage no longer loads it; only `archive/racing-green.html` does |
| `christmas.html` | Christmas living-room sketch at /christmas (unlinked, noindex) |
| `llms.txt` | Generated. Plain-text summary of the site for AI tools. Don't edit by hand |

## Don't

- Don't deploy with `vercel --prod` from this folder. It uploads untracked files (like `personal-effects-preview.html`). Push to `main` instead.
- Don't commit `personal-effects-preview.html`. It's a local scratch file.
- Don't push a build that fails `node build.mjs --check`. On Vercel a failing build stops the deploy and the site stays on the last good version, but `main` is then out of step with what's live.
