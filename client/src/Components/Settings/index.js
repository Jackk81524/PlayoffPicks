import { useContext, useState } from 'react';
import { PicksContext } from '../../Context/PicksContext';
import { UserContext } from '../../Context/UserContext';
import AddGame from './AddGame';
import AddWeek from './AddWeek';
import SetResult from './SetResult';
import './index.scss';

const views = { 'Add game': AddGame, 'Add week': AddWeek, 'Set result': SetResult };

export default function Settings() {
  const [tab, setTab] = useState('Add game');
  const [resetting, setResetting] = useState(false);
  const { url, refresh } = useContext(PicksContext);
  const { user } = useContext(UserContext);
  const View = views[tab];

  async function reset() {
    if (!window.confirm('Clear all picks, manual games and result overrides for this season? Automatic games and results will return. This cannot be undone.')) return;
    setResetting(true);
    try {
      const response = await fetch(url + 'resetScores', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user })
      });
      if (!response.ok) throw new Error();
      await refresh();
      window.alert('Season reset.');
    } catch {
      window.alert('Could not reset this season.');
    } finally {
      setResetting(false);
    }
  }

  return <div className="settings">
    <div className="masthead">
      <div className="kicker">Big 7 · 2026–27</div>
      <h1>Settings</h1>
      <p>Manage games and results</p>
    </div>
    <div className="settings-toggle">
      {Object.keys(views).map(label => <button key={label} aria-pressed={tab === label}
        onClick={() => setTab(label)}>{label}</button>)}
    </div>
    <View />
    <details>
      <summary>Season reset</summary>
      <p>Clears this season’s picks, manual games and overrides. Scheduled games and official results will return.</p>
      <button disabled={resetting} onClick={reset}>{resetting ? 'Resetting…' : 'Reset season'}</button>
    </details>
  </div>;
}
