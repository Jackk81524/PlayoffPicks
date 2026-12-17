import { useContext, useState } from 'react';
import { PicksContext } from '../../../Context/PicksContext';
import { useAddWeek } from '../../../Hooks/useAddWeek';

export default function AddWeek() {
  const { url, refresh } = useContext(PicksContext);
  const { addWeek, loading, error } = useAddWeek();
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = data.get('week').trim();
    if (!name || name.includes('/')) return setMessage('Enter a week name without slashes.');
    setMessage('');
    if (await addWeek(url + 'addWeek', name, new Date(data.get('time')).toISOString())) {
      await refresh();
      form.reset();
      setMessage('Week added.');
    }
  }

  return <form className="settings-child" onSubmit={submit}>
    <label>Week name<input name="week" required /></label>
    <label>Starts · local time<input name="time" type="datetime-local" required /></label>
    <button className="submission" disabled={loading}>{loading ? 'Saving…' : 'Add week'}</button>
    <p role="status">{error ? 'Could not save week.' : message}</p>
  </form>;
}
