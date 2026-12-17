import { useContext, useState } from 'react';
import { PicksContext } from '../../../Context/PicksContext';
import './index.scss';

const SetResult = () => {
  const { weeksList, weeksData, url, refresh } = useContext(PicksContext);
  const [week, setWeek] = useState('');
  const [id, setId] = useState('');
  const [winner, setWinner] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const current = week || weeksList[0];
  const games = weeksData[current]?.Games || {};
  const gameId = id || Object.keys(games)[0];
  const game = games[gameId];

  const submit = async () => {
    setSaving(true);
    try {
      const response = await fetch(url + 'addResult', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Week: current, GameId: gameId, Result: winner === 'auto' ? null : winner })
      });
      if (!response.ok) throw new Error();
      await refresh();
      setWinner('');
      setMessage('Result saved.');
    } catch {
      setMessage('Could not save result.');
    } finally {
      setSaving(false);
    }
  };

  return <div className="settings-child">
    <label>Round<select value={current} onChange={e => {
      setWeek(e.target.value); setId(''); setWinner(''); setMessage('');
    }}>
      {weeksList.map(w => <option key={w}>{w}</option>)}
    </select></label>
    <label>Game<select value={gameId} onChange={e => {
      setId(e.target.value); setWinner(''); setMessage('');
    }}>
      {Object.entries(games).map(([key,g]) =>
        <option key={key} value={key}>{g.team1} vs {g.team2}</option>)}
    </select></label>
    {game && <>
      <p>Current result · {game.result || 'Pending'}</p>
      <label>Winner<select value={winner} onChange={e => setWinner(e.target.value)}>
        <option value="">Choose winner</option>
        <option>{game.team1}</option>
        <option>{game.team2}</option>
        <option value="auto">Clear manual result</option>
      </select></label>
      <button className="submission" disabled={!winner || saving} onClick={submit}>Save result</button>
    </>}
    <p role="status">{message}</p>
  </div>;
};
export default SetResult;
