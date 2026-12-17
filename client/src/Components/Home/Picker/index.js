import './index.scss';

const formatLine = points => points === 0 ? 'PK' : (points > 0 ? '+' : '−') + Math.abs(points);
const letters = {
  Indiana: ['IU', '#9c202b'], BYU: ['Y', '#174480'], Iowa: ['IA', '#252525'],
  Tennessee: ['T', '#bd560a'], 'Boise St': ['BS', '#194ca5'], Texas: ['TX', '#af450d'],
  'Texas Tech': ['TT', '#a31b29'], Miami: ['U', '#006148']
};

function monogram(game, team, side) {
  const code = game[side + 'Code'] || team.split(/\s+/).map(word => word[0]).join('');
  const color = game[side + 'Color'];
  const [label, ink] = letters[team] || [code.slice(0, 3), /^[0-9a-f]{6}$/i.test(color)
    ? 'color-mix(in srgb, #' + color + ' 72%, var(--ink))' : 'var(--ink)'];
  return <span aria-hidden="true" className="monogram" style={{ '--school': ink }}>{label}</span>;
}

const date = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });

export default function Picker({ game, selected, locked, onChange, saving }) {
  const kickoff = new Date(game.gameTime);
  const teamButton = (team, home) => {
    const active = team === selected;
    const spread = !locked && Number.isFinite(game.homeSpread) && formatLine(home ? game.homeSpread : -game.homeSpread);
    return <button type="button" disabled={locked || saving} aria-pressed={active} onClick={() => onChange(active ? null : team)}>
      <span className={active ? 'team selected' : 'team'}>
        {monogram(game, team, home ? 'home' : 'away')}
        <span>{team}{spread && <small>{spread}</small>}</span>
        {active && <b aria-hidden="true">{game.result && game.result !== team ? '×' : '✓'}</b>}
      </span>
    </button>;
  };
  return <section className="picker" aria-label={game.team1 + ' versus ' + game.team2}>
    <div className="game-info">
      <time dateTime={game.gameTime}>{date.format(kickoff)} · {time.format(kickoff).replace(':00', '')}</time>
      <span>{game.location}</span>
    </div>
    <div className="pair">
      {teamButton(game.team1, false)}
      <em>{game.neutral ? 'vs' : 'at'}</em>
      {teamButton(game.team2, true)}
    </div>
    {locked && <div className="outcome">
      {game.result ? 'Final · ' + game.result + ' wins' + (game.score ? ' · ' + game.score : '') : 'Locked'}
      {!selected ? ' · No pick' : game.result && (selected === game.result ? ' · Correct' : ' · Incorrect')}
    </div>}
  </section>;
}
