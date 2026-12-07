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
| `currentProjects[]` | "Current Projects" section, in order: `name`, `url`, `description` |
| `work[]` | "Work" section, newest first: `company`, `years` (use an en dash: `2021–2025`, `2026–now`), `title`, `description`, optional `link` `{label, url}`, optional `gallery` (only Street FC has one; the page has one gallery slot). Gallery clips are short muted MP4 loops in `video/` (about 320px wide, `ffmpeg -i in.gif -vf "fps=30,scale=320:-2,format=yuv420p" -c:v libx264 -crf 24 -movflags +faststart -an video/name.mp4`) each with a same-name `.webp` poster; the build checks for that |
| `education` | Line under Work |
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
- \* No emojis. No exclamation marks.
- \* No italics or emphasis.
- No monospace text anywhere.
- When Sam gives you wording, use it word for word. Fix only what he names.
- Don't rewrite copy Sam didn't ask you to change, even on a "polish it" request.
- Don't add links, projects or sections he didn't ask for. He curates this site tightly; a project existing is not a reason to list it here.
- `+` is a mark, not a word. It only appears where it already is (the Consulting line and the Switchyards title). Use "and" in new copy.
- Plain, short, spoken sentences. No buzzwords, no narrator voice, no "Not X. Not Y. But Z." patterns.

## Settled decisions (don't re-propose)

- Every section starts closed.
- Current Projects is The Extra Times, The Performance Review, then Newspaper Department (The Performance Review was removed 2026-11-06 and added back 2026-11-27 at Sam's request).
- The consulting entry (was "Provisions") reads "I work with founders + operators on whatever is standing between them and more revenue." Sam picked it 2026-11-06; settled.
- High-agency copy pass (2026-12-01, Sam approved): active first-person verbs, same facts. Keep that voice in new copy; never go back to "helped" or "worked on".
- Personal Effects items are real, honest things Sam is doing. Don't pad the lists or invent items. Ask him.
- Favicon is "SR" in Bungee, chalk on ink. Rejected: a newspaper glyph, a cream +, his portrait, Instrument Serif initials.

## Design changes

Layout, CSS and JS live in `index.html`. Everything between `<!-- build:NAME -->` and `<!-- /build:NAME -->` markers is generated from `content.json` and gets overwritten on every build. Edit outside the markers, or change the matching renderer in `build.mjs`.

- Design "Vintage Christmas" (live 2026-12-07, Sam: "looks so good"; replaced "Racing green", which is archived at `archive/racing-green.html`). Kraft-paper olive ground `#46512A`, cream ink `#F2EDD2`, soft `#DFDAB8`, faint `#A9A77B`, butter `#FBE3A0`, tomato red `#E2422E`. Textures are SVG noise data URIs (`--grain`, `--grain-soft`, `--fibers`, `--speckle`); tokens are the CSS variables at the top of `index.html`. One palette, no dark mode.
- Fonts: Lilita One (name and section titles) and Nunito Sans (body), from Google Fonts.
- Top: red band, scalloped butter trim and a string of C9 lights drawn in JS as SVG. The lights "plug in" on load, tint the name with their colors, glow toward the cursor, and toggle when clicked. Glows use `mix-blend-mode: plus-lighter`, so `.marquee`, `.den` and their strands must not create a stacking context (keep `z-index: auto`).
- Bottom: "the den", wood paneling with a second strand and a 70s TV. Pressing play streams Christmas music from YouTube (`STATIONS` in the TV script, each with its length in seconds so the random start lands inside the video). Under each knob is a label and two buttons: Channel back/next, Volume -/+ (levels 0 to 10, shown as green bars on screen); the channel knob steps forward, the volume knob mutes. The player loads and silently pre-buffers before anyone presses play, so sound starts in about half a second. The player needs http, so preview with `python3 -m http.server 8000`, never file://.
- Cards are deckled (SVG filter `#deckle`) with halftone dots.
- Phone first. Check 390px wide before shipping a layout change.
- Section ids are deep-link targets: `#projects`, `#work`, `#personal-effects` (old `#arsenal` links are rewritten to `#personal-effects`).

## Other files

| Path | What it is |
|---|---|
| `api/arsenal-fixtures.js` | Vercel function that proxies ESPN fixtures for the Arsenal block |
| `updates.html`, `updates/*.html` | Updates list and posts. Hand-edited, still in the old cream design. A new post is a new file in `updates/` plus a card in `updates.html` |
| `archive.html`, `archive/` | Old designs, password-protected by `middleware.js` |
| `middleware.js` | Archive password, plus the holiday link-preview swap |
| `og-image.png` | Link-preview image (old design; `og-image.html` is its source). Tags point at `og-image.png?v=3` |
| `og-image-holiday.png`, `og-image-holiday.html` | Holiday link-preview card and its source. `middleware.js` serves it at `/og-image.png` Dec 1 to Jan 6 (crawlers don't run page scripts, so the swap is server-side). Rebuild the PNG by rendering the HTML at 1200x630 in headless Chrome |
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
