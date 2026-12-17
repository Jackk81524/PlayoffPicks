import { useContext } from 'react';
import { UserContext } from '../../Context/UserContext';
import { useNavigate } from 'react-router-dom';
import { PlayerName } from '../Champion';
import './index.scss';

export default function SelectUser() {
  const { login, user } = useContext(UserContext);
  const navigate = useNavigate();
  return <>
    <div className="masthead">
      <div className="kicker">College &amp; NFL playoffs</div>
      <h1>Playoff picks</h1>
      <p>Choose your name to enter</p>
    </div>
    <div className="players">
      {['Jack', 'Matt', 'Nick', 'Rich', 'Kyle', 'Logan', 'Mogo'].map(name =>
        <button key={name} onClick={() => { login(name); navigate('/'); }}>
          <span><PlayerName name={name} /></span>
          {user === name && <small>Current player</small>}
          <span aria-hidden="true">→</span>
        </button>)}
    </div>
  </>;
}
