import { useContext, useState } from 'react';
import { PicksContext } from '../../../Context/PicksContext';
import { useAddGame } from '../../../Hooks/useAddGame';

export default function AddGame() {
  const { weeksList, url, refresh } = useContext(PicksContext);
  const { addGame, loading, error } = useAddGame();
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const away = data.get('away').trim(), home = data.get('home').trim();
    if (!away || !home || away === home) return setMessage('Enter two different teams.');
    setMessage('');
    const ok = await addGame(url + 'addGame', data.get('week'),
      new Date(data.get('time')).toISOString(), away, home);
    if (ok) {
      await refresh();
      form.reset();
      setMessage('Game added.');
    }
  }

  if (!weeksList.length) return <p className="notice">Add a week before adding a game.</p>;
  return <form className="settings-child" onSubmit={submit}>
    <label>Round<select name="week" required>
      {weeksList.map(week => <option key={week}>{week}</option>)}
    </select></label>
    <label>Away team<input name="away" required /></label>
    <label>Home team<input name="home" required /></label>
    <label>Kickoff · local time<input name="time" type="datetime-local" required /></label>
    <button className="submission" disabled={loading}>{loading ? 'Saving…' : 'Add game'}</button>
    <p role="status">{error ? 'Could not save game.' : message}</p>
  </form>;
}
