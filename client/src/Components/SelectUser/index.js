import React, { useContext } from 'react'
import { UserContext } from '../../Context/UserContext'
import { useNavigate } from 'react-router-dom';
import './index.scss'
import { PlayerName } from '../Champion'

const SelectUser = () => {
    const { login } = useContext(UserContext);
    const navigate = useNavigate();

    const loginUser = (selectedUser) => {
        login(selectedUser);
        navigate('/')
    }

  return (
    <div className='selectUser'>
        {['Jack', 'Matt', 'Nick', 'Rich', 'Kyle', 'Logan', 'Mogo'].map(name =>
          <button key={name} onClick={() => loginUser(name)}><PlayerName name={name} /></button>
        )}
    </div>
  )
}

export default SelectUser
