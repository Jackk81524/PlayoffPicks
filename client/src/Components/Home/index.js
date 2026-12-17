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
    if (!current) return <p className="notice">{error || 'Waiting for playoff matchups.'}</p>;
    const league = current.startsWith('CFP ') ? 'College Football Playoff' :
        current.startsWith('NFL ') || current === 'Super Bowl' ? 'NFL playoffs' : 'Big 7';
    const title = current.replace(/^(CFP|NFL) /, '').replace('First Round', 'First round');
    const selection = (id, game) => !locked(game) && id in drafts ? drafts[id] : game.picks[user];
    const count = games.filter(([id, game]) => selection(id, game)).length;
    const allLocked = games.every(([, game]) => locked(game));
    return (
        <div className="home">
            <div className="masthead">
                <div className="kicker">{league} · 2026</div>
                <h1>{title}</h1>
                <p>{allLocked && games.length ? 'Picks locked' : 'Pick the winner · Locks at kickoff'}</p>
            </div>
            {weeksList.length > 1 && <select aria-label="Round" value={current} disabled={saving}
                onChange={e => { setWeek(e.target.value); setMessage(''); setDrafts({}); }}>
                {weeksList.map(w => <option key={w}>{w}</option>)}
            </select>}
            {!games.length && <p className="notice">Waiting for matchups.</p>}
            {error && <p className="notice error">{error} Showing last saved schedule.</p>}
            {games.map(([id, game]) => <Picker key={id} game={game} locked={locked(game)} saving={saving}
                selected={selection(id, game)}
                onChange={pick => { setWeek(current); setDrafts({ ...drafts, [id]: pick }); setMessage(''); }} />)}
            {!allLocked && <button className="submission" onClick={submit} disabled={saving || !pending.length}>
                {saving ? 'Saving…' : 'Save picks'} <span>{count} of {games.length} picked</span>
            </button>}
            <p role="status">{message}</p>
        </div>
    );
};

export default Home;
