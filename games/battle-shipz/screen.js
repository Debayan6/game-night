import { h, render } from '../../js/dom.js';
import { swapId } from '../../js/screen/room.js';
import { SHIPS, SIZE, layout, unpack, squareName } from './fleet.js';

const COLORS = ['A', 'B']; // seat 0 plays orange, seat 1 blue

export function start({ room, app, settings, saved, save, sound, again, menu }) {
  const g = saved ?? {
    phase: 'place', // place -> fire -> over
    seats: room.list().slice(0, 2).map((p) => p.uid), names: {}, turn: Math.random() < 0.5 ? 0 : 1, shot: 0,
    fleets: ['', ''], sea: ['.'.repeat(SIZE * SIZE), '.'.repeat(SIZE * SIZE)], // sea[i]: shots that landed on seat i: . miss hit sunk
    news: '', fresh: [], winner: null,
  };
  const name = (seat) => room.players[g.seats[seat]]?.name ?? g.names[seat] ?? 'Player';
  const ships = (seat) => (g.fleets[seat] ? layout(unpack(g.fleets[seat])) : []);
  const sunk = (seat) => ships(seat).map((cells) => cells.every((x) => 'hs'.includes(g.sea[seat][x])));
  const afloat = (seat) => sunk(seat).filter((s) => !s).length;
  const volley = () => (settings.style === 'salvo' ? Math.min(afloat(g.turn), [...g.sea[1 - g.turn]].filter((x) => x === '.').length) : 1);

  function commit() {
    [0, 1].forEach((i) => { g.names[i] = name(i); });
    const { phase, seats, turn, shot, sea, news, winner, names } = g;
    const state = { phase, seats, turn, shot, sea, news, winner, names, shots: phase === 'fire' ? volley() : 0, ready: g.fleets.map((f) => !!f), down: phase === 'place' ? [] : [0, 1].map((s) => sunk(s).map(Number).join('')) };
    if (phase === 'over') state.fleets = g.fleets;
    const secrets = Object.fromEntries(seats.map((uid, i) => [uid, g.fleets[i] ? { fleet: g.fleets[i] } : null]));
    room.publish(state, secrets).catch(console.warn);
    save(g);
    draw();
    g.fresh = [];
  }

  function fire(targets) {
    const foe = 1 - g.turn;
    const water = [...g.sea[foe]];
    const before = sunk(foe);
    const hits = {};
    let misses = 0;
    for (const x of targets) {
      const ship = ships(foe).findIndex((cells) => cells.includes(x));
      water[x] = ship < 0 ? 'm' : 'h';
      if (ship < 0) misses++; else hits[ship] = (hits[ship] ?? 0) + 1;
    }
    g.sea[foe] = water.join('');
    sunk(foe).forEach((down, i) => { if (down) ships(foe)[i].forEach((x) => { water[x] = 's'; }); });
    g.sea[foe] = water.join('');
    g.fresh = targets.map((x) => `${foe}-${x}`);
    const newlySunk = sunk(foe).map((down, i) => down && !before[i]);
    // As at the table: say which ship was hit, and announce a sinking.
    const parts = Object.keys(hits).map((i) => (newlySunk[i] ? `the ${SHIPS[i][0]} is sunk!` : `hit on the ${SHIPS[i][0]}`));
    if (misses) parts.push(targets.length === 1 ? 'miss' : `${misses} ${misses === 1 ? 'miss' : 'misses'}`);
    g.news = `${name(g.turn)} fires at ${targets.map(squareName).join(', ')}: ${parts.join(', ')}`;
    g.shot++;
    sound(newlySunk.some(Boolean) ? 'foul' : Object.keys(hits).length ? 'good' : 'skip');
    if (!afloat(foe)) { g.phase = 'over'; g.winner = g.turn; sound('win'); } else g.turn = foe;
    commit();
  }

  function action({ uid, type, value }) {
    const seat = g.seats.indexOf(uid);
    if (seat < 0) return;
    if (type === 'fleet' && g.phase === 'place' && !g.fleets[seat] && layout(unpack(value))) {
      g.fleets[seat] = value;
      sound('join');
      if (g.fleets.every(Boolean)) { g.phase = 'fire'; sound('start'); }
      commit();
    }
    if (type === 'fire' && g.phase === 'fire' && seat === g.turn) {
      const [shot, list] = String(value).split('|');
      const targets = [...new Set((list ?? '').split(',').map(Number))];
      const ok = Number(shot) === g.shot && targets.length === volley() && targets.every((x) => g.sea[1 - seat][x] === '.');
      if (ok) fire(targets);
    }
  }

  // ---------- drawing ----------

  function sea(seat) {
    const own = g.phase === 'over' ? new Set(ships(seat).flat()) : new Set();
    const down = sunk(seat);
    return h('section', { class: `bs-side team-${COLORS[seat]}${g.phase === 'fire' && g.turn !== seat ? ' target' : ''}` },
      h('h2', {}, `${name(seat)}’s sea`, !room.players[g.seats[seat]]?.online && h('small', {}, ' (phone dropped out)')),
      h('div', { class: 'bs-sea', role: 'img', 'aria-label': `${name(seat)}: ${afloat(seat)} ships afloat` },
        h('i'), Array.from({ length: SIZE }, (_, c) => h('i', {}, String(c + 1))),
        Array.from({ length: SIZE }, (_, r) => [h('i', {}, 'ABCDEFGHIJ'[r]), [...g.sea[seat].slice(r * SIZE, (r + 1) * SIZE)].map((s, c) => {
          const x = r * SIZE + c;
          return h('b', { class: `${s === '.' ? '' : `is-${s === 'm' ? 'miss' : s === 'h' ? 'hit' : 'sunk'}`} ${own.has(x) ? 'ship' : ''} ${g.fresh.includes(`${seat}-${x}`) ? 'fresh' : ''}` });
        })])),
      h('ul', { class: 'bs-fleet' }, SHIPS.map(([ship, length], i) => h('li', { class: down[i] ? 'down' : '' }, ship, ' ', h('span', {}, '■'.repeat(length))))));
  }

  function draw() {
    if (g.phase === 'place') {
      render(app, h('div', { class: 'stage' }, h('h1', {}, 'Hide your ships'), h('p', { class: 'lead' }, 'Arrange your fleet on your phone. No peeking.'),
        h('ul', { class: 'bs-ready' }, [0, 1].map((i) => h('li', { class: `team-${COLORS[i]}${g.fleets[i] ? ' done' : ''}` }, h('strong', {}, name(i)), g.fleets[i] ? 'ready' : 'arranging ships…')))));
      return;
    }
    const shots = g.phase === 'fire' ? volley() : 0;
    render(app, h('div', { class: 'bs' },
      h('header', { class: 'bs-head', role: 'status' },
        g.phase === 'over' ? h('h1', { class: `team-${COLORS[g.winner]}` }, `${name(g.winner)} wins!`) : h('h1', { class: `team-${COLORS[g.turn]}` }, `${name(g.turn)} takes aim`, shots > 1 && ` (${shots} shots)`),
        h('p', {}, g.news || 'Every ship is still afloat.')),
      h('div', { class: 'bs-seas' }, sea(0), sea(1)),
      g.phase === 'over' && h('div', { class: 'row' }, h('button', { class: 'button', 'data-key': 'again', 'data-autofocus': true, onclick: again }, 'Play again'), h('button', { class: 'button quiet', 'data-key': 'menu', onclick: menu }, 'Other games'))));
  }

  commit();
  return { action, playersChanged: commit, replaced(from, to) { swapId(g, from, to); commit(); } };
}
