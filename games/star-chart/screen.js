import { h, render } from '../../js/dom.js';
import { drawFresh, shuffle } from '../../js/deck.js';
import { packs } from './words.js';

// What a square hides: A or B (a team's star), O (empty space), X (black hole).
const FIRST = 8; // the starting team has one more star to find
const other = (team) => (team === 'A' ? 'B' : 'A');
const HIDES = { A: 'Team A star', B: 'Team B star', O: 'Empty space', X: 'Black hole' };

export function start({ room, app, settings, saved, save, sound, again, menu }) {
  const g = saved ?? deal();
  let armed = null;     // square chosen once; choosing it again flips it
  let justFlipped = null;

  function deal() {
    const team = Math.random() < 0.5 ? 'A' : 'B';
    const map = shuffle([...team.repeat(FIRST), ...other(team).repeat(FIRST - 1), ...'O'.repeat(25 - 2 * FIRST), 'X']);
    return {
      phase: 'masters', // masters -> clue <-> guess -> over
      team, turn: 1, map: map.join(''), words: drawFresh('star-chart', packs[settings.pack], 25),
      shown: Array(25).fill(''), masters: {}, clue: null, guesses: 0, winner: null, hole: false,
    };
  }

  const name = (uid) => room.players[uid]?.name ?? 'Someone';
  const left = (team) => [...g.map].filter((kind, i) => kind === team && !g.shown[i]).length;

  function commit() {
    const { map, ...open } = g;
    if (g.phase === 'over') open.map = map;
    open.masterNames = { A: name(g.masters.A), B: name(g.masters.B) };
    open.left = { A: left('A'), B: left('B') };
    const secrets = {};
    // The map goes to the two clue-masters only, and only once play has begun.
    if (g.phase !== 'masters') for (const uid of Object.values(g.masters)) secrets[uid] = { map };
    room.publish(open, secrets).catch(console.warn);
    save(g);
    draw();
  }

  function chooseMaster(team, next = false) {
    const list = room.list({ team });
    if (!list.length) return;
    const i = list.findIndex((p) => p.uid === g.masters[team]);
    if (i < 0) g.masters[team] = list[Math.floor(Math.random() * list.length)].uid;
    else if (next) g.masters[team] = list[(i + 1) % list.length].uid;
  }

  function begin() { g.phase = 'clue'; sound('start'); commit(); }

  function endTurn() {
    g.team = other(g.team);
    g.turn++;
    g.phase = 'clue';
    g.clue = null;
    armed = null;
    commit();
  }

  function finish(winner, hole = false) {
    Object.assign(g, { phase: 'over', winner, hole });
    armed = null;
    sound(hole ? 'foul' : 'win');
    commit();
  }

  function flip(i) {
    if (g.phase !== 'guess' || g.shown[i] || !(i >= 0 && i < 25)) return;
    const kind = g.map[i];
    g.shown[i] = kind;
    armed = null;
    justFlipped = i;
    if (kind === 'X') return finish(other(g.team), true);
    const cleared = ['A', 'B'].find((team) => !left(team));
    if (cleared) return finish(cleared);
    g.guesses--;
    sound(kind === g.team ? 'good' : kind === 'O' ? 'skip' : 'end');
    if (kind !== g.team || !g.guesses) return endTurn();
    commit();
  }

  function choose(i) {
    if (g.phase !== 'guess' || g.shown[i]) return;
    if (armed === i) return flip(i);
    armed = i;
    draw();
  }

  function action({ uid, type, value }) {
    if (uid !== g.masters[g.team]) return;
    const [turn, a, b] = String(value).split('|');
    if (Number(turn) !== g.turn) return; // sent just before the turn changed
    if (type === 'clue' && g.phase === 'clue') {
      const n = Number(b);
      const word = a.trim().slice(0, 20);
      if (!word || !(n >= 1 && n <= 8)) return;
      g.clue = { word, n };
      g.guesses = n + 1;
      g.phase = 'guess';
      sound('join');
      commit();
    }
    if (type === 'flip') flip(Number(a));
    if (type === 'end' && g.phase === 'guess') endTurn();
  }

  // ---------- drawing ----------

  const side = (team) => h('section', { class: `sc-side team-${team}${g.phase !== 'over' && g.team === team ? ' active' : ''}` },
    h('p', { class: 'sc-left' }, String(left(team))),
    h('div', {}, h('h2', {}, `Team ${team}`), h('p', {}, left(team) === 1 ? 'star left' : 'stars left')));

  function headline() {
    if (g.phase === 'over') {
      return [h('h1', { class: `team-${g.winner}` }, `Team ${g.winner} wins!`),
        h('p', {}, g.hole ? `Team ${other(g.winner)} fell into the black hole.` : 'Every star found.')];
    }
    const master = g.masters[g.team];
    const away = !room.players[master]?.online && h('p', { class: 'sc-warning' }, `${name(master)}’s phone dropped out. Scan the code again with the same name to get the map back. The room is ${room.code}.`);
    if (g.phase === 'clue') return [h('h1', { class: `team-${g.team}` }, `${name(master)} is thinking of a clue`), away];
    return [h('h1', { class: `team-${g.team}` }, g.clue.word, ' ', h('span', { class: 'sc-number' }, String(g.clue.n))),
      h('p', {}, armed === null ? `Team ${g.team}: ${g.guesses} ${g.guesses === 1 ? 'guess' : 'guesses'} left` : `Choose ${g.words[armed]} again to flip it`), away];
  }

  function square(word, i) {
    const kind = g.shown[i] || (g.phase === 'over' ? g.map[i] : '');
    const cls = ['sc-square', kind && `is-${kind}`, kind && !g.shown[i] && 'unfound', armed === i && 'armed', justFlipped === i && 'flip'].filter(Boolean).join(' ');
    // Flipped squares stay focusable, so the arrow keys never lose their place.
    return h('button', { class: cls, 'data-key': `sq-${i}`, 'data-autofocus': i === 12 && g.phase === 'guess', 'aria-disabled': String(g.phase !== 'guess' || !!g.shown[i]), 'aria-label': kind ? `${word}, ${HIDES[kind]}` : word, onclick: () => choose(i) }, word);
  }

  function draw() {
    if (g.phase === 'masters') {
      render(app, h('div', { class: 'sc-masters' },
        h('h1', {}, 'Meet the clue-masters'),
        h('div', { class: 'row' }, ['A', 'B'].map((team) => h('section', { class: `team-${team}` },
          h('h2', {}, `Team ${team}`), h('p', {}, name(g.masters[team])),
          h('button', { class: 'button quiet', 'data-key': `swap-${team}`, disabled: room.list({ team }).length < 2, onclick: () => { chooseMaster(team, true); commit(); } }, 'Someone else')))),
        h('p', { class: 'sc-hint' }, 'The secret map appears on their two phones. Everyone else looks away.'),
        h('button', { class: 'button', 'data-key': 'begin', 'data-autofocus': true, onclick: begin }, 'Show them the map')));
      return;
    }
    render(app, h('div', { class: `sc sc-${g.phase}` },
      h('header', { class: 'sc-head' }, side('A'), h('div', { class: 'sc-clue', role: 'status' }, headline()), side('B')),
      h('div', { class: 'sc-grid' }, g.words.map(square)),
      h('div', { class: 'row sc-foot' }, g.phase === 'over'
        ? [h('button', { class: 'button', 'data-key': 'again', 'data-autofocus': true, onclick: again }, 'Play again'), h('button', { class: 'button quiet', 'data-key': 'menu', onclick: menu }, 'Other games')]
        : h('button', { class: 'button quiet', 'data-key': 'end', disabled: g.phase !== 'guess', onclick: endTurn }, 'End turn'))));
    justFlipped = null;
  }

  chooseMaster('A');
  chooseMaster('B');
  // With one phone per team there is nobody to choose between.
  if (g.phase === 'masters' && ['A', 'B'].every((team) => room.list({ team }).length === 1)) begin();
  else commit();

  return {
    action,
    playersChanged() {
      if (g.phase === 'masters') for (const team of ['A', 'B']) if (!room.players[g.masters[team]]?.online) { g.masters[team] = null; chooseMaster(team); }
      commit();
    },
    replaced(from, to) {
      for (const team of ['A', 'B']) if (g.masters[team] === from) g.masters[team] = to;
      commit();
    },
  };
}
