import React, { useContext } from 'react'
import './index.scss';
import { useFetchStandings } from '../../Hooks/useFetchStandings';
import { PicksContext } from '../../Context/PicksContext';
import LoadingSpinner from '../Spinner';
import { champions, PlayerName } from '../Champion';
import { UserContext } from "../../Context/UserContext";

const Standings = () => {
  const { url } = useContext(PicksContext);
  const { user } = useContext(UserContext);
  const { usersList, winsList, lossList, percentList, loading, error } = useFetchStandings(url + 'getStandings');

  if(loading) return <LoadingSpinner />
  if(error) return <p>Error: {error}</p>

  return <div className="standings">
    <div className="masthead">
      <div className="kicker">The Big 7 · 2026–27</div>
      <h1>Standings</h1>
      <p>Defending champion · {champions[0].name}</p>
    </div>
    <table aria-label="Current standings">
      <thead><tr><th>Player</th><th>Wins</th><th>Losses</th><th>Win %</th></tr></thead>
      <tbody>{usersList.map((name, i) =>
        <tr key={name} className={user === name ? 'mine' : ''}>
          <td><PlayerName name={name} /></td><td>{winsList[i]}</td>
          <td>{lossList[i]}</td><td>{Math.round(percentList[i])}%</td>
        </tr>)}</tbody>
    </table>
    <section className="history">
      <h2>Past champions</h2>
      {champions.map(({ season, name, wins, losses }) =>
        <div key={season}>
          <span>{season}</span><strong>{name}</strong>
          <span>{wins}–{losses} · {(100 * wins / (wins + losses)).toFixed(1)}%</span>
        </div>)}
    </section>
  </div>;
};
export default Standings;
