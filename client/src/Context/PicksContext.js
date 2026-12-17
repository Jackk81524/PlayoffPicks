import React, { createContext } from 'react';
import { useFetchWeeks } from '../Hooks/useFetchWeeks';

export const PicksContext = createContext();

export const PicksProvider = ({ children }) => {
  const base = process.env.REACT_APP_API_URL || (process.env.NODE_ENV === 'development'
    ? 'http://localhost:5001' : 'https://playoff-picks-97jl.vercel.app');
  const url = base.replace(/(?:\/api)?\/?$/, '') + '/api/';
  const state = useFetchWeeks(url + 'allData');
  return <PicksContext.Provider value={{ ...state, url }}>{children}</PicksContext.Provider>;
};
