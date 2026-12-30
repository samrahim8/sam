/* The Arsenal block: the song, the next match, the table. Live data from ESPN, loaded as the block gets close.
   It comes through /api because ESPN blocks browsers from asking directly. */
(() => {
const $ = s => document.querySelector(s), el = (t, text, cls) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const block = $('#arsenal'), song = $('#song'), audio = $('#song-audio'), video = $('#ars-video'), film = video.querySelector('video');

/* Song */
const PLAY = 'M6 3l15 9-15 9z', PAUSE = 'M5 3h5v18H5zM14 3h5v18h-5z';
const show = () => { const on = !audio.paused; song.setAttribute('aria-pressed', on); song.firstElementChild.textContent = `${on ? 'Pause' : 'Play'} North London Forever`; song.querySelector('path').setAttribute('d', on ? PAUSE : PLAY); };
song.addEventListener('click', () => audio.paused ? audio.play().catch(() => {}) : audio.pause());
for (const e of ['play', 'pause', 'ended']) audio.addEventListener(e, show);

/* Video: when Arsenal are top, their name in the table plays it */
const openVideo = () => { if (!film.src) film.src = film.dataset.src; audio.pause(); video.showModal(); film.play().catch(() => {}); };
video.addEventListener('click', e => { if (e.target === video || e.target.closest('.cl-button')) video.close(); });
video.addEventListener('close', () => film.pause());

/* Fixtures */
const LEAGUES = [['eng.1', 'Premier League'], ['uefa.champions', 'Champions League'], ['eng.fa', 'FA Cup'], ['eng.league_cup', 'Carabao Cup'], ['eng.charity', 'Community Shield']];
const get = async (url, ms = 8000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, { signal:c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
const teams = e => e.competitions[0].competitors, side = (e, s) => teams(e).find(c => c.homeAway === s)?.team, name = t => t.shortDisplayName || t.displayName;
const coming = events => (events || []).filter(e => { const c = e?.competitions?.[0]; return c && new Date(e.date) > Date.now() && !c.status?.type?.completed && Array.isArray(c.competitors) && c.competitors.some(t => String(t.team?.id) === '359') && side(e, 'home') && side(e, 'away'); }).sort((a, b) => new Date(a.date) - new Date(b.date));
const day = (e, o) => new Date(e.date).toLocaleDateString('en-US', { month:'short', day:'numeric', ...o });
async function fixtures() {
  const all = await Promise.all(LEAGUES.map(([id]) => get(`/api/arsenal-fixtures?league=${encodeURIComponent(id)}`).then(d => Array.isArray(d.events) ? d.events : null, () => null)));
  const box = $('#next-match'), missing = all.includes(null), next = coming(all.flatMap(e => e || []))[0];
  box.replaceChildren();
  if (next) {
    const time = next.timeValid === false || next.competitions[0].timeValid === false ? 'Kickoff time TBC' : new Date(next.date).toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit', timeZoneName:'short' });
    box.append(el('p', `${name(side(next, 'home'))} v ${name(side(next, 'away'))}`, 'match'), el('p', `${day(next, { weekday:'short' })}, ${time}`));
  } else box.append(el('p', missing ? 'Fixtures are temporarily unavailable.' : 'No upcoming fixtures listed.'));
  if (missing) { const b = el('button', 'Try again', 'ars-link'); b.type = 'button'; b.onclick = fixtures; box.append(b); }
  const list = $('#comps'); list.replaceChildren();
  LEAGUES.forEach(([id, title], i) => {
    const e = coming(all[i])[0]; if (id === 'eng.charity' && !e) return;
    let text = all[i] ? 'No upcoming fixture listed' : 'Temporarily unavailable';
    if (e) { const us = teams(e).find(t => String(t.team.id) === '359'), them = teams(e).find(t => String(t.team.id) !== '359').team; text = [id !== 'eng.1' && e.seasonType?.name, `${name(them)} ${us.homeAway === 'home' ? '(H)' : '(A)'}`, day(e)].filter(Boolean).join(', '); }
    list.append(el('dt', title), el('dd', text));
  });
}

/* Table */
const icon = (d, label) => `<svg viewBox="0 0 16 16" role="img" aria-label="${label}"><path d="${d}"/></svg>`;
const CROWN = icon('M1 13L2 4l3.5 3.4L8 2l2.5 5.4L14 4l1 9z', 'Top of the table'), BIN = icon('M6 1h4v1.5h4.5V4h-13V2.500H6zM3 5.500h10L12.200 15H3.800z', 'Lol');
async function table() {
  const body = $('#table-rows'), all = $('#table-all');
  try {
    const { final, table } = await get('/api/arsenal-table', 10000);
    if (final) $('#table-name').textContent = `Final table, ${final}`;
    body.replaceChildren(...table.map((t, i) => {
      const us = t.team === 'Arsenal', tr = el('tr', null, us ? 'us' : ''), club = el('td');
      if (us && !i) { const b = el('button', t.name); b.type = 'button'; b.title = 'Play'; b.onclick = openVideo; club.append(b); club.insertAdjacentHTML('beforeend', CROWN); }
      else { club.textContent = t.name; if (t.team.includes('Tottenham')) club.insertAdjacentHTML('beforeend', BIN); }
      tr.append(el('td', i + 1), club, ...[t.gp, t.w, t.d, t.l, t.pts].map(n => el('td', n))); return tr;
    }));
    const cut = k => { [...body.rows].forEach((r, i) => r.hidden = k && i > 9); all.textContent = k ? 'Full table' : 'Top 10'; all.onclick = () => cut(!k); };
    all.hidden = false; cut(true);
  } catch { body.innerHTML = '<tr><td colspan="7">Couldn’t load the table. Try again later.</td></tr>'; }
}
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fixtures(); table(); } }, { rootMargin:'600px' }).observe(block);
})();
