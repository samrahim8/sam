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
| `work[]` | "Work" section, newest first: `company`, `years` (use an en dash: `2021–2025`, `2026–now`), `title`, `description`, optional `link` `{label, url}`, optional `now[]` (lines under "Right now": `text`, optional `scene`. Advisory uses it for current clients, never named: Sam needs to be discreet while he works with them. `scene` is what the computer acts out when the line is tapped: `stadium`, `newspaper` or `members`, drawn in `sam.js`), optional `gallery` (only Street FC has one; it plays on the terminal screen). Gallery clips are short muted MP4 loops in `video/` (about 320px wide, `ffmpeg -i in.gif -vf "fps=30,scale=320:-2,format=yuv420p" -c:v libx264 -crf 24 -movflags +faststart -an video/name.mp4`) each with a same-name `.webp` poster; the build checks for that |
| `education` | Line under Work |
| `kindWords[]` | "Human Feedback" section: `quote` (no quote marks, the build adds them), `name`, `role`. The printer prints them in this order, each as large as it fits. Real quotes, word for word |
| `personalEffects.intro` | First line of "Open Tabs" |
| `personalEffects.currently[]` | "Currently" list. Numbered automatically from 1 |
| `personalEffects.next[]`, `nextNote` | "Next on the list". Numbering continues after Currently; `nextNote` is the small line under it (optional) |
| `personalEffects.device[]` | The to-do list on the Newton's screen: exactly 3 short words (9 letters or fewer) standing for the first Currently item and the first two Next items. Change it when those lists change |
| `personalEffects.businessesAndProducts[]`, `watching[]` | Link lists: `name`, `url`, and an optional `scene` (`bulbs`, `press`, `cards`, `dough`, `runner`, `label`). Each link is a tab on the Osborne's screen and the scene is what that tab acts out (drawn in `brand/js/tabs.js`). With no scene, the tab types out the link's name |
| `contact.email`, `contact.linkedin` | Under the message form: two matching text links (the email address, then "LinkedIn") |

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
- `+` is a mark, not a word. It only appears where it already is (the bio, the Advisory line, the Switchyards title and the garage line in Open Tabs). Use "and" in new copy.
- Plain, short, spoken sentences. No buzzwords, no narrator voice, no "Not X. Not Y. But Z." patterns.

## Settled decisions (don't re-propose)

- Section names (Sam, 2026-12-29): Work, Human Feedback (was Kind Words), Open Tabs (was Personal Effects). The links match the names (Sam, 2026-12-30): `#work`, `#human-feedback`, `#open-tabs`, `#contact`; `#arsenal` goes to the Arsenal block. Old `#kind-words`, `#personal-effects` and `#projects` links forward to the new ones (script at the bottom of `index.html`); keep that.
- Open Tabs has two computers side by side (Sam, 2026-12-30): the Newton with the to-do list, and an Osborne 1 whose tiny screen has all six links open as tabs. Pointing at a link opens its tab; clicking a link always goes to the site. Left alone, tabs pile up until "Too many tabs", it crashes, and Reset starts it over. The runner on the Marcus Milione tab is a plain silhouette on purpose; don't draw real people.
- There is no Current Projects section. Work leads with Advisory (was Consulting; Sam picked both the name and the order, 2026-12-29), then The Extra Times. The first job is open by default. Newspaper Department and The Performance Review are off the site; don't re-add them unless he asks.
- The Advisory entry reads "I work with founders + operators on their biggest revenue opportunities." Settled.
- High-agency copy (2026-12-01): active first-person verbs, same facts. Never go back to "helped" or "worked on".
- Open Tabs items are real, honest things Sam is doing. Don't pad the lists or invent items. Ask him.
- No holiday layer: the page looks the same all year.
- Browser tab icon: SR with the R's leg as the Computer Lab arrow. Phone home screen icon: a computer with SR on its screen (`brand/marks/home-sam.svg`). Bump `?v=` on the icon links if they change.
- Rejected: floppy disks, "SAM.EXE", dots, an arrow cursor on this page (Sam's page uses the pixel hand; the arrow belongs to Computer Lab).

## Design changes

Everything between `<!-- build:NAME -->` and `<!-- /build:NAME -->` in `index.html` is generated from `content.json`. Edit outside the markers, or change the renderer in `build.mjs`.

- Design "Machines" (2026-12-29; replaced Santa's workshop, archived at `archive/santas-workshop.html`). Each job is an old machine that acts out what the job was. Shares its look with Computer Lab.
- Colors: paper `#FCF3DF`, toner `#11110F`, signal `#FF480C`, disk `#123BC6`, tab `#FFBC13`. Fonts: Inter 700 for headings and labels, DM Sans for text, Jersey 10 only on machine screens. All self-hosted.
- `brand/css/`: `identity.css` (colors, fonts, buttons), `site.css` and `lab.css` (shared layout), `sam.css` (this page).
- `brand/js/`: `stage.js` (the engine: stage, striped ribbon, pixel hand, screens), `book.js` (the page flip, WebGL), `tabs.js` (the Osborne and its six tabs), `sam.js` (what each machine does), `arsenal.js` (song, fixtures, table).
- Machines are matched to jobs by company name: photo, size, color and alt text in `MACHINES` in `build.mjs`, motion in `jobs` at the end of `sam.js`. A new company with no machine still gets a plain row. If you rename a company, update both. The Switchyards labels say eight clubs, matching its description.
- The hero is done; Sam loves it. Don't change it without being asked.
- The Extra Times pages are Sam's real Issue 02 mockups, "Full Time: 2026" (`brand/objects/extra-times-02-*.webp`), with the page 7 answers blurred. Never publish that page unblurred. For a new issue: same five files (cover, three spreads, back) under a new number, then change the prefix in `sam.js` and the alt text in `build.mjs`.
- Machine photos are from Wikimedia Commons. Anything added or removed must also change in `credits.html`; the licenses require it.
- Reduced motion shows finished stills; without JavaScript the photos and all copy still show. Keep both working.
- Header (Sam, 2026-12-29): SR mark upper left (`brand/marks/logo-sam.svg`). Under 820px the links are a hamburger menu; wider screens show them.
- Advisory shows the work and asks for nothing (Sam, 2026-12-29): the computer acts out each current project, by itself or when tapped. Keep the stadium generic, no sport or team clues. Its one button, "Message me", goes to the bottom of the page.
- Human Feedback is an Apple ImageWriter II (2026-12-29; replaced a rotary phone, which only fit the old name): it prints each quote in passes, and the list beside it picks whose. Tap or drag the paper to tear it off. `printer` in `sam.js`. The Sound button is off until someone turns it on; keep it that way. The sound is generated in code (`noise`), no audio files.
- Contact is a message form on a Macintosh Plus: typing shows on its screen, Send flies the message off in stripes. `deliver()` in `sam.js` is how it reaches Sam. On phones the page keeps the box just above the keyboard with the screen over it.
- Safari draws CSS perspective slightly wrong, so `stage.js` lays screens onto the photos in strips there (`lay`). Check any new screen in Safari and Chrome.
- Phone first. Check 390px wide, and Safari, before shipping a layout change. Preview with a server, never file://. Plain `python3 -m http.server` does not run `/api`, so the Arsenal block shows its "unavailable" text there, and it caches scripts, so hard-refresh.

## Other files

| Path | What it is |
|---|---|
| `api/arsenal-fixtures.js`, `api/arsenal-table.js` | Vercel functions that fetch ESPN fixtures and the table for the Arsenal block (ESPN blocks browsers from asking directly) |
| `credits.html` | Photo credits at /credits, linked in the footer |
| `updates.html`, `updates/*.html` | Updates list and posts. Hand-edited, still in the old cream design. A new post is a new file in `updates/` plus a card in `updates.html` |
| `archive.html`, `archive/` | Old designs, password-protected by `middleware.js` |
| `middleware.js` | Archive password |
| `og-image.jpg`, `og-image.png` | Link-preview card (1200x630; keep the JPG under 300 KB or WhatsApp shows no picture). Made by opening `brand/og.html` at 1200x630 with reduced motion on and taking a screenshot. The PNG still serves old shares. Bump `?v=` in `index.html` when it changes |
| `*-holiday*` icons and cards | From the old design. Unused |
| `vercel.json` | Build command, clean URLs, redirects for retired pages (`/v2`, `/orlando`, `/next`) |
| `.vercelignore` | Repo-only files kept off the live site (this file, `CLAUDE.md`, `.claude/`, `brand/og.html`) |
| `streetfc-*.gif` | Original Street FC clips. The homepage uses `video/` instead; the archive still uses these |
| `assets/holiday.css`, `assets/holiday.js` | Holiday layer for the old Racing green design. The live homepage no longer loads it; only `archive/racing-green.html` does |
| `christmas.html` | Christmas living-room sketch at /christmas (unlinked, noindex) |
| `llms.txt` | Generated. Plain-text summary of the site for AI tools. Don't edit by hand |

## Don't

- Don't deploy with `vercel --prod` from this folder. It uploads untracked files (like `personal-effects-preview.html`). Push to `main` instead.
- Don't commit `personal-effects-preview.html`. It's a local scratch file.
- Don't push a build that fails `node build.mjs --check`. On Vercel a failing build stops the deploy and the site stays on the last good version, but `main` is then out of step with what's live.
