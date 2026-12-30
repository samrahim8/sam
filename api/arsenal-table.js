const URL_ = 'https://site.api.espn.com/apis/v2/sports/soccer/eng.1/standings';

// Premier League table, served here because ESPN only sometimes allows browser requests.
// Before a season starts (nobody has played), it returns last season's final table with its label.
module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const get = async (url) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error('Table provider unavailable');
    return r.json();
  };
  const stat = (e, n) => e.stats.find((s) => s.name === n)?.value ?? 0;
  try {
    let data = await get(URL_), rows = data.children[0].standings.entries, final = null;
    if (!rows.some((e) => stat(e, 'gamesPlayed'))) {
      const y = (data.season?.year || new Date().getFullYear()) - 1;
      data = await get(`${URL_}?season=${y}`);
      rows = data.children[0].standings.entries;
      final = `${y}–${String(y + 1).slice(2)}`;
    }
    const table = rows.map((e) => ({
      name: e.team.shortDisplayName || e.team.displayName, team: e.team.displayName,
      gp: stat(e, 'gamesPlayed'), w: stat(e, 'wins'), d: stat(e, 'ties'), l: stat(e, 'losses'), pts: stat(e, 'points'),
      gd: stat(e, 'pointDifferential'), gf: stat(e, 'pointsFor'),
    })).sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return res.status(200).json({ final, table });
  } catch (error) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: 'Table provider unavailable' });
  }
};
