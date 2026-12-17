import './index.scss';

const Picker = ({ game, selected, locked, onChange, saving }) => {
  const kickoff = new Date(game.gameTime).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
  });
  const status = game.result ? `Final · ${game.result} wins${game.score ? ' · ' + game.score : ''}`
    : locked ? 'Locked' : 'Locks at kickoff';
  return (
    <div className="picker">
      <div>{kickoff}</div>
      {[game.team1, game.team2].map((team, index) => {
        const outcome = !game.result ? 'pending' : game.result === team ? 'correct' : 'incorrect';
        return <button key={team} disabled={locked || saving} aria-pressed={selected === team}
          onClick={() => onChange(selected === team ? null : team)}
          className={`${index ? 'right' : 'left'} button ${selected === team ? 'selected ' + outcome : ''}`}>
          {team}
        </button>;
      })}
      <div>{status}</div>
    </div>
  );
};

export default Picker;
