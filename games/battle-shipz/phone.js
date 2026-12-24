import { h } from '../../js/dom.js';
import { SHIPS, SIZE, layout, cellsOf, randomFleet, pack, unpack, squareName } from './fleet.js';

let fleet = null;   // being arranged on this phone, until it is sent
let held = 0;       // ship selected for moving
let aim = [];       // squares chosen for the next shots
let aimShot = -1;

const page = (...content) => h('div', { class: 'page' }, content);
const top = (title, right) => h('header', { class: 'top' }, h('h1', {}, title), right);

function grid(cell, cls = '') {
  return h('div', { class: `bs-grid ${cls}` }, h('i'), Array.from({ length: SIZE }, (_, c) => h('i', {}, String(c + 1))),
    Array.from({ length: SIZE }, (_, r) => [h('i', {}, 'ABCDEFGHIJ'[r]), Array.from({ length: SIZE }, (_, c) => cell(r * SIZE + c, r, c))]));
}
const mark = { '.': '', m: 'is-miss', h: 'is-hit', s: 'is-sunk' };

export function view({ state, secret, me, act, button, redraw }) {
  const seat = state.seats.indexOf(me.uid);
  if (seat < 0) return page(top('You’re watching'), h('p', {}, `${state.names[0]} plays ${state.names[1]}. Look at the big screen.`));
  const foe = 1 - seat;

  if (state.phase === 'place') {
    aimShot = -1;
    if (state.ready[seat]) { fleet = null; return page(top('Fleet hidden'), h('p', {}, `Waiting for ${state.names[foe]}.`)); }
    fleet ??= randomFleet();
    const ships = layout(fleet);
    // Tap a ship to hold it, then tap the square its front end should move to.
    const tryMove = (next) => { const moved = fleet.map((ship, i) => (i === held ? next : ship)); if (layout(moved)) { fleet = moved; redraw(); } else navigator.vibrate?.(60); };
    const tap = (x, r, c) => () => { const hit = ships.findIndex((cells) => cells.includes(x)); if (hit >= 0 && hit !== held) { held = hit; redraw(); } else tryMove({ ...fleet[held], r, c }); };
    const turn = () => {
      const ship = fleet[held];
      const length = SHIPS[held][1];
      const max = SIZE - length;
      const down = !ship.down;
      // Slide back from the edge if the turned ship would stick out.
      tryMove({ r: down ? Math.min(ship.r, max) : ship.r, c: down ? ship.c : Math.min(ship.c, max), down });
    };
    return page(top('Hide your ships'), h('p', {}, 'Tap a ship, then tap where it should start.'),
      grid((x, r, c) => { const i = ships.findIndex((cells) => cells.includes(x)); return h('button', { type: 'button', class: i < 0 ? '' : i === held ? 'ship held' : 'ship', 'aria-label': squareName(x), onclick: tap(x, r, c) }); }),
      h('p', {}, `Holding: ${SHIPS[held][0]}, ${SHIPS[held][1]} squares`),
      h('div', { class: 'two-buttons push' }, button('Turn it', turn, { class: 'button quiet' }), button('Shuffle all', () => { fleet = randomFleet(); redraw(); }, { class: 'button quiet' })),
      button('Ready', () => act('fleet', pack(fleet))));
  }

  const mine = secret?.fleet ? new Set(unpack(secret.fleet).flatMap((ship, i) => cellsOf(ship, SHIPS[i][1]))) : new Set();
  const own = h('div', { class: 'bs-own' }, h('p', {}, 'Your sea'), grid((x) => h('b', { class: `${mine.has(x) ? 'ship' : ''} ${mark[state.sea[seat][x]]}` }), 'small'));
  if (state.phase === 'over') { fleet = null; return page(top(state.winner === seat ? 'You won!' : 'Your fleet is sunk'), h('p', {}, 'The big screen shows where every ship was hiding.'), own); }

  const myTurn = state.turn === seat;
  if (aimShot !== state.shot) { aimShot = state.shot; aim = []; }
  const choose = (x) => () => { aim = aim.includes(x) ? aim.filter((y) => y !== x) : [...aim, x].slice(-state.shots); redraw(); };
  return page(top(myTurn ? 'Take aim' : `${state.names[foe]} is aiming`),
    grid((x) => h('button', { type: 'button', class: `${mark[state.sea[foe][x]]} ${aim.includes(x) ? 'aim' : ''}`, disabled: !myTurn || state.sea[foe][x] !== '.', 'aria-label': squareName(x), onclick: choose(x) }), myTurn ? '' : 'waiting'),
    myTurn && button(aim.length === state.shots ? `Fire at ${aim.map(squareName).join(', ')}` : state.shots === 1 ? 'Pick a square' : `Pick ${state.shots} squares (${aim.length})`, () => act('fire', `${state.shot}|${aim.join(',')}`), { disabled: aim.length !== state.shots, class: 'button danger', 'data-key': 'fire' }),
    own);
}
