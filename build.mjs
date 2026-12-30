#!/usr/bin/env node
// Renders content.json into the marked regions of index.html and writes llms.txt.
//
//   node build.mjs          check the copy, then write index.html + llms.txt
//   node build.mjs --check  check the copy and fail if index.html or llms.txt is out of date
//
// Vercel runs `node build.mjs` on every deploy (vercel.json), so a copy rule
// failure stops the deploy and the live site stays on the last good version.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const CHECK = process.argv.includes('--check');
const content = JSON.parse(readFileSync(join(root, 'content.json'), 'utf8'));

// ── Copy rules ────────────────────────────────────────────────────────────
const problems = [];
const where = [];

function lint(text, path) {
  if (typeof text !== 'string' || !text.trim()) { problems.push(`${path}: missing or empty`); return; }
  const prose = text.replace(/\]\([^)]*\)/g, ']'); // ignore link URLs
  if (/—/.test(prose)) problems.push(`${path}: em dash (—). Rewrite the sentence; no em dashes anywhere.`);
  if (/\s-\s/.test(prose)) problems.push(`${path}: spaced hyphen used as a dash. Rewrite the sentence.`);
  if (/\p{Extended_Pictographic}/u.test(prose)) problems.push(`${path}: emoji. No emojis in site copy.`);
  if (/<\/?[a-z]/i.test(prose)) problems.push(`${path}: raw HTML. Write plain text; links are [text](https://url).`);
  if (/(^|[\s(])(\*|_)[^*_\s][^*_]*\2(?=[\s.,!?)]|$)/.test(prose)) problems.push(`${path}: italics/emphasis markup. No italics in site copy.`);
  // Sam's own wording, approved with the mark (2026-12-14); every other line stays plain
  const samsExclamations = ['Being a first-time dad!'];
  if (!samsExclamations.includes(text) && /!/.test(prose.replace(/\[[^\]]*\]/g, ''))) problems.push(`${path}: exclamation mark. Keep the voice plain.`);
}
function lintUrl(url, path) {
  if (typeof url !== 'string' || !/^(https?:\/\/|mailto:)/.test(url)) problems.push(`${path}: needs a full https:// URL`);
}
function lintLinksIn(text, path) {
  for (const m of (text || '').matchAll(/\[([^\]]*)\]\(([^)]*)\)/g)) lintUrl(m[2], `${path} link "${m[1]}"`);
}

const c = content;
lint(c.meta?.title, 'meta.title');
lint(c.meta?.description, 'meta.description');
lint(c.bio, 'bio'); lintLinksIn(c.bio, 'bio');
let galleries = 0;
(c.work || []).forEach((w, i) => {
  for (const k of ['company', 'years', 'title', 'description']) lint(w[k], `work[${i}].${k}`);
  (w.now || []).forEach((t, j) => { lint(t.text, `work[${i}].now[${j}].text`); if (t.scene && !['stadium', 'newspaper', 'members'].includes(t.scene)) problems.push(`work[${i}].now[${j}].scene: must be stadium, newspaper or members (drawn in brand/js/sam.js), or left out`); });
  if (w.link) { lint(w.link.label, `work[${i}].link.label`); lintUrl(w.link.url, `work[${i}].link.url`); }
  if (w.gallery) { galleries++; w.gallery.forEach((g, j) => { lint(g.src, `work[${i}].gallery[${j}].src`); lint(g.alt, `work[${i}].gallery[${j}].alt`); }); }
});
(c.work || []).forEach((w, i) => (w.gallery || []).forEach((g, j) => { if (!/^video\/[\w-]+\.mp4$/.test(g.src)) problems.push(`work[${i}].gallery[${j}].src: must be an .mp4 in video/ with a matching .webp poster`); }));
if (galleries > 1) problems.push('work: only one entry can have a gallery (the page has one montage slot).');
lint(c.education, 'education');
if (!c.kindWords?.length) problems.push('kindWords: needs at least one quote (the section is always on the page)');
(c.kindWords || []).forEach((q, i) => { for (const k of ['quote', 'name', 'role']) lint(q[k], `kindWords[${i}].${k}`); });
const pe = c.personalEffects || {};
lint(pe.intro, 'personalEffects.intro');
if (pe.device?.length !== 3 || pe.device.some((t) => typeof t !== 'string' || !t || t.length > 9 || t.includes(','))) problems.push('personalEffects.device: needs exactly 3 short words (9 letters or fewer), the to-do list on the Newton screen');
(pe.currently || []).forEach((t, i) => lint(t, `personalEffects.currently[${i}]`));
(pe.next || []).forEach((t, i) => lint(t, `personalEffects.next[${i}]`));
if (pe.nextNote) lint(pe.nextNote, 'personalEffects.nextNote');
for (const key of ['businessesAndProducts', 'watching']) {
  (pe[key] || []).forEach((l, i) => { lint(l.name, `personalEffects.${key}[${i}].name`); if (l.scene && !['bulbs', 'press', 'cards', 'dough', 'runner', 'label'].includes(l.scene)) problems.push(`personalEffects.${key}[${i}].scene: must be bulbs, press, cards, dough, runner or label (drawn in brand/js/tabs.js), or left out`); lintUrl(l.url, `personalEffects.${key}[${i}].url`); });
}
if (!/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(c.contact?.email || '')) problems.push('contact.email: not an email address');
lintUrl(c.contact?.linkedin, 'contact.linkedin');

if (problems.length) {
  console.error(`content.json has ${problems.length} problem(s):\n  - ` + problems.join('\n  - '));
  process.exit(1);
}

// ── Rendering ─────────────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (url) => /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';
// Plain text with [text](url) links. " + " keeps its neighbours on the same line.
const inline = (s) => esc(s)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${ext(u)}>${t}</a>`)
  .replace(/ \+ /g, '&nbsp;+&nbsp;');
const plain = (s) => String(s).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1');
const pad = (n) => ' '.repeat(n);
const plus = '<span aria-hidden="true">+</span>';

// Each job's machine: photo in brand/objects/, its size, the colour behind it, alt text and any
// extra control under the description. The motion for each one is in brand/js/sam.js, matched by
// the row's id (the company name in lower case with hyphens). A company that isn't listed here
// still gets a row, without a machine.
const MACHINES = {
  'The Extra Times': { id: 'selectric', w: 1500, h: 1176, bg: 'disk', alt: 'A green IBM Selectric typewriter printing Issue 02 of The Extra Times, which then opens page by page.', extra: () => '<p class="hint">Drag a page to turn it.</p>' },
  'Advisory': { id: 'apple-iic', w: 1500, h: 1547, bg: 'tab', alt: 'An Apple IIc acting out each project: a stadium filling up, an email becoming a newspaper, new members walking into a club.', extra: () => `<a class="cl-button" href="#contact">Message me ${plus}</a>` },
  'Switchyards': { id: 'dymo', w: 1300, h: 1189, bg: 'disk', alt: 'A label maker printing eight labels, one for each club, that say sold out.' },
  'Street FC': { id: 'vt100', w: 1700, h: 1426, bg: 'signal', alt: 'A VT100 terminal playing Street FC clips.' },
  'Guild Education': { id: 'mac-portable', w: 1600, h: 1005, bg: 'tab', alt: 'A Macintosh Portable showing graduates throwing their caps.', extra: () => '<p class="hint">Press the screen to throw the caps again.</p>' },
  'The Walt Disney Company': { id: 'sx70', w: 886, h: 857, bg: 'tab', alt: 'A Polaroid SX-70 printing travel photos.', extra: () => '<p class="hint">Press the camera for another photo.</p>' },
  'Lokal Travel': { id: 'trackman', w: 1500, h: 1283, bg: 'disk', alt: 'A trackball mouse whose ball is a spinning globe.', extra: () => '<p class="hint">Drag the globe to spin it.</p>' },
};
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const regions = {
  meta: () => [
    `<title>${esc(c.meta.title)}</title>`,
    `<meta name="description" content="${esc(c.meta.description)}">`,
    `<meta property="og:title" content="${esc(c.meta.title)}">`,
    `<meta property="og:description" content="${esc(c.meta.description)}">`,
  ].join('\n'),

  bio: () => `<p>${inline(c.bio)}</p>`,

  work: () => {
    const rows = c.work.map((w, i) => {
      const m = MACHINES[w.company];
      const about = [`<p>${inline(w.description).replace('locally-run', '<span class="nb">locally-run</span>')}</p>`];
      if (w.now?.length) about.push(`<div class="now"><h4>Right now</h4><ul>${w.now.map((t) => `<li>${t.scene ? `<button type="button" data-scene="${t.scene}" aria-pressed="false">${esc(t.text)}</button>` : inline(t.text)}</li>`).join('')}</ul></div>`);
      if (w.link) about.push(`<a class="cl-button" href="${esc(w.link.url)}"${ext(w.link.url)}>${esc(w.link.label)} ${plus}</a>`);
      if (w.gallery) about.push(`<div class="try"><div class="apps">${w.gallery.map((g, j) => `<button type="button" data-clip="${esc(g.src.replace(/^video\/|\.mp4$/g, ''))}" aria-pressed="${!j}">${esc(g.alt)}</button>`).join('')}</div></div>`);
      if (m?.extra) about.push(m.extra());
      return [
        `<details name="job" id="${slug(w.company)}"${i ? '' : ' open'}>`,
        `${pad(4)}<summary><span class="years label">${esc(w.years)}</span><h3>${esc(w.company)}</h3>${m ? `<img class="thumb" src="/brand/objects/thumb-${m.id}.webp" height="240" alt="">` : ''}<span class="role label">${inline(w.title)}</span><span class="plus" aria-hidden="true"></span></summary>`,
        `${pad(4)}<div class="inside${m ? '' : ' plain'}">`,
        ...(m ? [`${pad(6)}<div class="show" style="background:var(--cl-${m.bg})"><img src="/brand/objects/${m.id}.webp" width="${m.w}" height="${m.h}" loading="lazy" alt="${esc(m.alt)}"></div>`] : []),
        `${pad(6)}<div class="about">${about.join('')}</div>`,
        `${pad(4)}</div>`,
        `${pad(2)}</details>`,
      ].join('\n');
    });
    return `${rows.join('\n' + pad(2))}\n${pad(2)}<p class="school"><b>Education</b> ${esc(c.education)}</p>`;
  },

  // The printer prints each quote; the list beside it is the same words, and picks which one prints
  'kind-words': () => {
    const said = c.kindWords.map((q) => `<figure><blockquote>“${esc(q.quote)}”</blockquote><figcaption><b>${esc(q.name)}</b><span>${esc(q.role)}</span></figcaption><button type="button" aria-pressed="false" aria-label="Print what ${esc(q.name)} said"></button></figure>`);
    return [`<div class="show show-printer"><img src="/brand/objects/imagewriter.webp" width="1604" height="1169" loading="lazy" alt="An Apple ImageWriter II printing what people have said about Sam."></div>`, `<div class="said">`, ...said.map((s) => '  ' + s), `</div>`].join('\n' + pad(2));
  },

  'personal-effects': () => {
    const cur = pe.currently || [], next = pe.next || [];
    const numbered = (heading, items, start, note) => items.length ? [`<h3>${heading}</h3>`, `<ol${start > 1 ? ` start="${start}"` : ''}>${items.map((t, i) => `<li><b aria-hidden="true">${start + i}</b><span>${inline(t)}</span></li>`).join('')}</ol>`, ...(note ? [`<p class="note">${inline(note)}</p>`] : [])] : [];
    // Each link is a tab on the Osborne's screen; `scene` picks what that tab acts out
    const links = (heading, items) => items?.length ? `<div><h3>${heading}</h3><ul>${items.map((l) => `<li><a href="${esc(l.url)}" data-tab="${esc(l.scene || '')}"${ext(l.url)}>${esc(l.name)}</a></li>`).join('')}</ul></div>` : '';
    return [
      `<p class="intro">${inline(pe.intro)}</p>`,
      `<div class="desk">`,
      `  <div class="show show-list" data-list="${esc(pe.device.join(','))}"><img src="/brand/objects/newton.webp" width="1200" height="1924" loading="lazy" alt="An Apple Newton showing a to-do list that a waking baby keeps interrupting."></div>`,
      ...[...numbered('Currently', cur, 1), ...numbered('Next on the list', next, cur.length + 1, pe.nextNote)].map((l) => pad(1) + l),
      `</div>`,
      `<div class="desk">`,
      `  <div class="show show-tabs"><img src="/brand/objects/osborne.webp" width="2300" height="1702" loading="lazy" alt="An Osborne 1 portable computer with too many browser tabs open on its tiny screen."></div>`,
      `  <div class="pair">${links('Businesses &amp; Products', pe.businessesAndProducts)}${links('Watching', pe.watching)}</div>`,
      `</div>`,
    ].join('\n' + pad(2));
  },

  contact: () => [
    `<div class="links">`,
    `  <a href="mailto:${esc(c.contact.email)}">${esc(c.contact.email)}</a>`,
    `  <a href="${esc(c.contact.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`,
    `</div>`,
  ].join('\n' + pad(2)),
};

const htmlPath = join(root, 'index.html');
const before = readFileSync(htmlPath, 'utf8');

// "Updated" line at the bottom: the date of the build that made the page, so on Vercel it is the
// deploy date (Orlando time). --check keeps whatever date is already in index.html.
const DATE_RE = /<!-- build:updated -->\n[ ]*<p class="updated">Updated <time datetime="([\d-]+)">/;
function updatedLine() {
  let iso = CHECK && before.match(DATE_RE)?.[1];
  if (!iso) iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [y, m, d] = iso.split('-').map(Number);
  const label = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
  return `<p class="updated">Updated <time datetime="${iso}">${label}</time></p>`;
}
regions.updated = updatedLine;
let html = before;
for (const [name, render] of Object.entries(regions)) {
  const re = new RegExp(`(<!-- build:${name} -->\\n)([ ]*)[\\s\\S]*?\\n([ ]*)(<!-- /build:${name} -->)`);
  const m = html.match(re);
  if (!m) { console.error(`index.html: missing <!-- build:${name} --> ... <!-- /build:${name} --> markers`); process.exit(1); }
  html = html.replace(re, (_, open, indent, closeIndent, close) => `${open}${indent}${render()}\n${closeIndent}${close}`);
}

// ── llms.txt: the same content as plain markdown for AI tools reading the site ──
const md = [];
md.push(`# ${plain(c.meta.title)}`, '', `> ${plain(c.bio)}`, '');
md.push('## Work', ...c.work.map((w) => `- ${w.company}, ${w.title} (${w.years}): ${w.description}${w.now?.length ? ` Right now: ${w.now.map((t) => t.text).join(' ')}` : ''}${w.link ? ` [${w.link.label}](${w.link.url})` : ''}`), '');
md.push('## Education', `- ${c.education}`, '');
md.push('## Kind words', ...c.kindWords.map((q) => `- "${q.quote}" ${q.name}, ${q.role}`), '');
md.push('## Personal effects', '');
if (pe.currently?.length) md.push('Currently:', ...pe.currently.map((t) => `- ${t}`), '');
if (pe.next?.length) md.push('Next on the list:', ...pe.next.map((t) => `- ${t}`), '');
if (pe.businessesAndProducts?.length) md.push('Businesses and products I like:', ...pe.businessesAndProducts.map((l) => `- [${l.name}](${l.url})`), '');
if (pe.watching?.length) md.push('Watching:', ...pe.watching.map((l) => `- [${l.name}](${l.url})`), '');
md.push('Arsenal supporter since 1995.', '');
md.push('## Contact', `- Email: ${c.contact.email}`, `- LinkedIn: ${c.contact.linkedin}`, `- Updates: https://www.samrahim.com/updates`, '');
const llms = md.join('\n');
const llmsPath = join(root, 'llms.txt');
let llmsBefore = '';
try { llmsBefore = readFileSync(llmsPath, 'utf8'); } catch {}

if (CHECK) {
  const stale = [html !== before && 'index.html', llms !== llmsBefore && 'llms.txt'].filter(Boolean);
  if (stale.length) { console.error(`${stale.join(' and ')} out of date with content.json. Run: node build.mjs`); process.exit(1); }
  console.log('content.json passes the copy rules; index.html and llms.txt are up to date.');
} else {
  writeFileSync(htmlPath, html);
  writeFileSync(llmsPath, llms);
  console.log(`Built index.html${html === before ? ' (no change)' : ''} and llms.txt from content.json.`);
}
