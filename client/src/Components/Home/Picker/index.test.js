import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Picker from './index';

const game = { team1: 'Indiana', team2: 'BYU', gameTime: '2026-12-19T01:00:00Z' };

function Matchup() {
  const [selected, setSelected] = useState(null);
  return <Picker game={game} selected={selected} onChange={setSelected} />;
}

test('the first click highlights the pick without a blur or another selection', () => {
  render(<Matchup />);
  const away = screen.getByRole('button', { name: 'Indiana' });
  const home = screen.getByRole('button', { name: 'BYU' });
  away.focus();
  fireEvent.click(away);
  expect(away).toHaveFocus();
  expect(away).toHaveAttribute('aria-pressed', 'true');
  expect(away.firstElementChild).toHaveClass('selected');
  fireEvent.click(home);
  expect(away.firstElementChild).not.toHaveClass('selected');
  expect(home.firstElementChild).toHaveClass('selected');
  fireEvent.click(home);
  expect(home.firstElementChild).not.toHaveClass('selected');
});
