const season = 2026;
const users = ['Jack', 'Kyle', 'Matt', 'Logan', 'Nick', 'Mogo', 'Rich'];
const feeds = {
  cfp: `college-football/scoreboard?dates=${season}&seasontype=3&limit=200&groups=80`,
  nfl: `nfl/scoreboard?dates=${season + 1}&limit=100`
};

function homeSpread(game) {
  const odds = game.odds?.[0];
  const line = odds?.pointSpread?.home?.close?.line;
  if (typeof line === 'string' && /^[+-]?\d+(\.\d+)?$/.test(line)) return Number(line);
  return Number.isFinite(odds?.spread) ? odds.spread : null;
}

function normalize(event, league) {
  const game = event.competitions?.[0];
  if (event.season?.year !== season || event.season.type !== 3 || !game?.timeValid) return;
  const headline = game.notes?.map(n => n.headline).join(' ') || '';
  let week;
  if (league === 'cfp') {
    const round = headline.match(/College Football Playoff (First Round|Quarterfinal|Semifinal|National Championship)/i);
    if (round) week = 'CFP ' + round[1];
  } else if (/Super Bowl/i.test(headline)) {
    week = 'Super Bowl';
  } else {
    week = [null, 'NFL Wild Card', 'NFL Divisional', 'NFL Conference Championships'][event.week?.number];
  }
  const teams = ['away', 'home'].map(side => game.competitors.find(c => c.homeAway === side));
  const names = teams.map(t => t?.team?.shortDisplayName);
  if (!week || names.some(n => !n || /^(TBD|TBA)$/i.test(n)) || !Number.isFinite(Date.parse(event.date))) return;
  const status = event.status.type;
  const winner = teams.findIndex(t => t.winner === true);
  const final = status.completed && status.name === 'STATUS_FINAL' && winner !== -1;
  if (!final && !['pre','in'].includes(status.state)) return;
  const address = game.venue?.address;
  const [away, home] = teams.map(t => t.team);
  return {
    week, id: league + '-' + event.id,
    fields: {
      team1: names[0], team2: names[1], gameTime: new Date(event.date).toISOString(),
      location: [address?.city, address?.state].filter(Boolean).join(', '),
      neutral: !!game.neutralSite,
      awayCode: away.abbreviation || '', homeCode: home.abbreviation || '',
      awayColor: away.color || '', homeColor: home.color || '',
      homeSpread: status.name === 'STATUS_SCHEDULED' ? homeSpread(game) : null,
      started: status.state === 'in' || final || status.name !== 'STATUS_SCHEDULED',
      result: final ? names[winner] : null,
      score: final ? [teams[winner].score, teams[1 - winner].score].join('–') : null
    }
  };
}

async function schedule(league) {
  const response = await fetch('https://site.api.espn.com/apis/site/v2/sports/football/' + feeds[league],
    { signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw new Error('Schedule HTTP ' + response.status);
  const { events } = await response.json();
  return events.map(event => normalize(event, league)).filter(Boolean);
}

function standings(weeks) {
  const games = Object.values(weeks).flatMap(w => Object.values(w.Games)).filter(g => g.result);
  const rows = users.map(user => {
    const wins = games.filter(g => g.picks[user] === g.result).length;
    return { user, wins, losses: games.length - wins, percent: games.length ? 100 * wins / games.length : 0 };
  }).sort((a,b) => b.wins - a.wins);
  return {
    users: rows.map(r => r.user), wins: rows.map(r => r.wins),
    losses: rows.map(r => r.losses), percentages: rows.map(r => r.percent)
  };
}

module.exports = { season, users, feeds, schedule, normalize, standings };
