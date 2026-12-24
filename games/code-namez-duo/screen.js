import { h, render } from '../../js/dom.js';
import { drawFresh, shuffle } from '../../js/deck.js';
import { swapId } from '../../js/screen/room.js';
import { packs } from '../star-chart/words.js';
import { readClue, countText } from '../star-chart/clue.js';

// What each word is on the two players' maps: G agent, O bystander, X assassin.
// Each side has 9 agents and 3 assassins; 3 agents are shared, so 15 in all.
const PAIRS = [...Array(3).fill('GG'), ...Array(5).fill('GO'), ...Array(5).fill('OG'), 'GX', 'XG', 'XX', 'XO', 'OX', ...Array(7).fill('OO')];
export const AGENTS = 15;

export function start({ room, app, settings, saved, save, sound, again, menu }) {
  const g = saved ?? {
    phase: 'clue', // clue <-> guess; sudden when the turns run out; over
    seats: room.list().slice(0, 2).map((p) => p.uid), names: {}, words: drawFresh('star-chart', packs[settings.pack], 25), map: shuffle([...PAIRS]),
    found: Array(25).fill(false), tried: Array(25).fill(''), // tried: which seats already hit a bystander here
    giver: null, clue: null, made: 0, step: 1, left: settings.turns, won: null, end: null, struck: null,
  };
  let armed = null;
  let fresh = null;
  const name = (seat) => room.players[g.seats[seat]]?.name ?? g.names[seat] ?? 'Player';
  const total = () => g.found.filter(Boolean).length;
  const remaining = (seat) => g.map.filter((pair, i) => pair[seat] === 'G' && !g.found[i]).length;

  function commit() {
    [0, 1].forEach((i) => { g.names[i] = name(i); });
    const { map, ...open } = g;
    const state = { ...open, total: total(), remaining: [remaining(0), remaining(1)], ...(g.phase === 'over' && { map }) };
    room.publish(state, Object.fromEntries(g.seats.map((uid, i) => [uid, { map: map.map((pair) => pair[i]).join('') }]))).catch(console.warn);
    save(g);
    draw();
  }

  function finish(won, end) { Object.assign(g, { phase: 'over', won, end }); armed = null; sound(won ? 'win' : 'foul'); commit(); }

  // Every turn costs one of the shared turns, however it ended.
  function endTurn() {
    g.left--;
    g.step++;
    g.clue = null;
    armed = null;
    if (g.left <= 0) { g.phase = 'sudden'; g.giver = null; sound('end'); return commit(); }
    const next = 1 - g.giver;
    g.giver = remaining(next) ? next : g.giver; // no agents left to hint at: the other keeps giving
    g.phase = 'clue';
    commit();
  }

  const open = (i, guesser) => i >= 0 && i < 25 && !g.found[i] && !g.tried[i].includes(guesser);

  // A guess is judged by the partner's map.
  function guess(i, guesser) {
    if (!['guess', 'sudden'].includes(g.phase) || !open(i, guesser)) return;
    if (g.phase === 'guess' && guesser === g.giver) return;
    const kind = g.map[i][1 - guesser];
    armed = null;
    fresh = i;
    if (kind === 'X') { g.struck = i; return finish(false, { why: 'assassin', word: g.words[i] }); }
    if (kind === 'G') {
      g.found[i] = true;
      g.made++;
      if (total() === AGENTS) return finish(true, { why: 'all' });
      sound('good');
      // The guesser has found everything this clue-giver could point to.
      if (g.phase === 'guess' && !remaining(g.giver)) return endTurn();
      return commit();
    }
    g.tried[i] += guesser;
    if (g.phase === 'sudden') return finish(false, { why: 'sudden', word: g.words[i] });
    sound('end');
    endTurn();
  }

  function stop() { if (g.phase === 'guess' && g.made) endTurn(); }

  function action({ uid, type, value }) {
    const seat = g.seats.indexOf(uid);
    const [step, a, b] = String(value).split('|');
    if (seat < 0 || Number(step) !== g.step) return;
    if (type === 'clue' && g.phase === 'clue' && (g.giver === null || g.giver === seat)) { // either may start
      const clue = readClue(a, b);
      if (!clue) return;
      Object.assign(g, { clue, giver: seat, phase: 'guess', made: 0 });
      sound('join');
      commit();
    }
    if (type === 'guess') guess(Number(a), seat);
    if (type === 'stop' && seat !== g.giver) stop();
  }

  function choose(i) {
    if (g.phase !== 'guess' || !open(i, 1 - g.giver)) return;
    if (armed === i) return guess(i, 1 - g.giver);
    armed = i;
    draw();
  }

  // ---------- drawing ----------

  function headline() {
    if (g.phase === 'over') {
      const why = { all: 'All fifteen agents found.', assassin: `“${g.end.word}” was an assassin.`, sudden: `“${g.end.word}” was a bystander, and there were no turns left.` }[g.end.why];
      return [h('h1', {}, g.won ? 'You did it together!' : 'Game over'), h('p', {}, why)];
    }
    if (g.phase === 'sudden') return [h('h1', {}, 'Sudden death'), h('p', {}, 'No more clues. Either of you may guess on your phone, but one mistake loses.')];
    if (g.phase === 'clue') return [h('h1', {}, g.giver === null ? 'Who gives the first clue?' : `${name(g.giver)} is thinking of a clue`), g.giver === null && h('p', {}, 'Either of you can. Type it on your phone.')];
    return [h('h1', {}, g.clue.word, ' ', h('span', { class: 'sc-number' }, countText(g.clue.n))), h('p', {}, armed === null ? `${name(1 - g.giver)} guesses, as many as they like` : `Choose ${g.words[armed]} again to touch it`)];
  }

  function square(word, i) {
    const over = g.phase === 'over';
    const agent = g.map[i].includes('G');
    const cls = ['sc-square', g.found[i] && 'is-found', over && !g.found[i] && agent && g.struck !== i && 'missed', over && g.struck === i && 'is-X', armed === i && 'armed', fresh === i && 'flip'].filter(Boolean).join(' ');
    const locked = g.phase !== 'guess' || !open(i, 1 - g.giver);
    return h('button', { class: cls, 'data-key': `sq-${i}`, 'data-autofocus': i === 12 && g.phase === 'guess', 'aria-disabled': String(locked), onclick: () => choose(i) }, word,
      g.tried[i] && !g.found[i] && g.struck !== i && h('small', {}, `not for ${[...g.tried[i]].map((s) => name(Number(s))).join(' or ')}`));
  }

  function draw() {
    render(app, h('div', { class: `sc duo sc-${g.phase === 'sudden' ? 'clue' : g.phase}` },
      h('header', { class: 'sc-head' },
        h('section', { class: 'sc-side' }, h('p', { class: 'sc-left' }, String(total())), h('div', {}, h('h2', {}, 'agents'), h('p', {}, `of ${AGENTS} found`))),
        h('div', { class: 'sc-clue', role: 'status' }, headline()),
        h('section', { class: 'sc-side' }, h('p', { class: 'sc-left' }, String(g.left)), h('div', {}, h('h2', {}, g.left === 1 ? 'turn' : 'turns'), h('p', {}, 'left')))),
      h('div', { class: 'sc-grid' }, g.words.map(square)),
      h('div', { class: 'row sc-foot' }, g.phase === 'over'
        ? [h('button', { class: 'button', 'data-key': 'again', 'data-autofocus': true, onclick: again }, 'Play again'), h('button', { class: 'button quiet', 'data-key': 'menu', onclick: menu }, 'Other games')]
        : h('button', { class: 'button quiet', 'data-key': 'end', disabled: g.phase !== 'guess' || !g.made, onclick: stop }, 'End turn'))));
    fresh = null;
  }

  commit();
  return { action, playersChanged: commit, replaced(from, to) { swapId(g, from, to); commit(); } };
}
