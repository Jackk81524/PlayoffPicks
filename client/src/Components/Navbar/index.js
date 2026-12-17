import { useContext } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { UserContext } from '../../Context/UserContext';
import { FaCog } from 'react-icons/fa';
import './index.scss';

export default function Navbar() {
  const { user } = useContext(UserContext);
  const login = useLocation().pathname === '/login';
  return <header className="nav-bar">
    <Link className="brand" to="/">Big <span>7</span></Link>
    {login || !user ? <span className="season">2026–27</span> : <>
      <nav aria-label="Main">
        <NavLink to="/" end>Picks</NavLink>
        <NavLink to="/standings">Standings</NavLink>
      </nav>
      <div className="account">
        {user === 'Jack' && <NavLink to="/settings" aria-label="Settings"><FaCog /></NavLink>}
        <Link to="/login" aria-label={user + ', switch player'}>{user} <span aria-hidden="true">⌄</span></Link>
      </div>
    </>}
  </header>;
}
