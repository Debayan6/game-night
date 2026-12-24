// The classic fleet on a 10 by 10 sea. A placed ship is { r, c, down }.
export const SIZE = 10;
export const SHIPS = [['Carrier', 5], ['Battleship', 4], ['Cruiser', 3], ['Submarine', 3], ['Destroyer', 2]];
export const squareName = (i) => `${'ABCDEFGHIJ'[Math.floor(i / SIZE)]}${(i % SIZE) + 1}`;

export const cellsOf = ({ r, c, down }, length) => Array.from({ length }, (_, k) => (r + (down ? k : 0)) * SIZE + c + (down ? 0 : k));

// Squares of every ship, or null if one leaves the sea or two overlap.
export function layout(fleet) {
  const used = new Set();
  const ships = [];
  for (const [i, [, length]] of SHIPS.entries()) {
    const ship = fleet[i];
    if (!ship || ![ship.r, ship.c].every((n) => Number.isInteger(n) && n >= 0 && n < SIZE)) return null;
    if ((ship.down ? ship.r : ship.c) + length > SIZE) return null;
    const cells = cellsOf(ship, length);
    if (cells.some((x) => used.has(x))) return null;
    cells.forEach((x) => used.add(x));
    ships.push(cells);
  }
  return ships;
}

export function randomFleet() {
  for (;;) {
    const fleet = SHIPS.map(([, length]) => {
      const down = Math.random() < 0.5;
      const along = Math.floor(Math.random() * (SIZE - length + 1));
      const across = Math.floor(Math.random() * SIZE);
      return down ? { r: along, c: across, down } : { r: across, c: along, down };
    });
    if (layout(fleet)) return fleet;
  }
}

// Fleets travel as short text: "r c down" per ship.
export const pack = (fleet) => fleet.map((s) => `${s.r},${s.c},${s.down ? 1 : 0}`).join(';');
export const unpack = (text) => String(text).split(';').map((part) => { const [r, c, d] = part.split(',').map(Number); return { r, c, down: d === 1 }; });
