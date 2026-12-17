// Most recent completed season first. Keep history independent of seasonal resets.
export const champions = [
  { season: '2025–26', name: 'Matt', wins: 16, losses: 3 }
];

export function PlayerName({ name }) {
  return <>{name}{name === champions[0]?.name &&
    <span role="img" aria-label="Defending champion" title="Defending champion"> 👑</span>}</>;
}
