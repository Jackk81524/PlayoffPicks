import { useContext, useEffect, useState } from 'react';
import './index.scss';
import { PicksContext } from '../../Context/PicksContext';
import Picker from './Picker';
import { UserContext } from '../../Context/UserContext';
import LoadingSpinner from '../Spinner';

const locked = game => Boolean(game.started || game.result || Date.now() >= Date.parse(game.gameTime));

const Home = () => {
    const { user } = useContext(UserContext);
    const { weeksList, weeksData, loading, error, url, refresh } = useContext(PicksContext);
    const [week, setWeek] = useState('');
    const [drafts, setDrafts] = useState({});
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [, tick] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => tick(t => t + 1), 1000);
        const poll = setInterval(refresh, 60000);
        window.addEventListener('focus', refresh);
        return () => {
            clearInterval(timer);
            clearInterval(poll);
            window.removeEventListener('focus', refresh);
        };
    }, [refresh]);

    const current = weeksData[week] ? week : [...weeksList].reverse().find(w =>
        Object.values(weeksData[w].Games).some(g => !locked(g))) || weeksList[0];
    const games = Object.entries(weeksData[current]?.Games || {});
    const pending = games.filter(([id, game]) => id in drafts && !locked(game));

    const submit = async () => {
        setSaving(true);
        setMessage('');
        try {
            for (const [id] of pending) {
                const response = await fetch(url + 'updatePick', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ Week: current, GameId: id, User: user, Pick: drafts[id] })
                });
                if (!response.ok) throw new Error(response.status === 409 ? 'Game locked. Check your saved picks.' : 'Some picks could not be saved.');
            }
            await refresh();
            setDrafts({});
            setMessage('Picks saved.');
        } catch (err) {
            setMessage(err.message);
            await refresh();
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingSpinner />;
    if (!current) return <p>{error || 'Waiting for playoff matchups.'}</p>;
    return (
        <div className="home">
            <select aria-label="Round" className="dropdown" value={current} disabled={saving}
                onChange={e => { setWeek(e.target.value); setMessage(''); setDrafts({}); }}>
                {weeksList.map(w => <option key={w}>{w}</option>)}
            </select>
            {games.some(([, g]) => !locked(g) && Number.isFinite(g.homeSpread)) &&
                <p className="line-note">Pick the winner. Spreads are for reference only.</p>}
            {error && <p>{error} Showing last saved schedule.</p>}
            {games.map(([id, game]) => <Picker key={id} game={game} locked={locked(game)} saving={saving}
                selected={!locked(game) && id in drafts ? drafts[id] : game.picks[user]}
                onChange={pick => { setWeek(current); setDrafts({ ...drafts, [id]: pick }); setMessage(''); }} />)}
            <button className="submission" onClick={submit} disabled={saving || !pending.length}>
                {saving ? 'Saving…' : 'Submit for ' + user}
            </button>
            <p role="status">{message}</p>
        </div>
    );
};

export default Home;
