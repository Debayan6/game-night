import { h } from '../../js/dom.js';
import { clock } from '../../js/clock.js';
import { clueForm, countText } from './clue.js';

let picked = []; // squares tapped, in order, waiting for "Flip"
let turn = null;

const left = (state) => h('p', { class: 'sc-tally' }, ['A', 'B'].map((team) => h('span', { class: `team-${team}` }, `${team}: ${state.left[team]} left`)));

export function view({ state, secret, me, act, button, now }) {
  if (turn !== state.turn || state.phase !== 'guess') { picked = []; turn = state.turn; }
  const top = (title) => h('header', { class: 'sc-top' }, h('h1', {}, title), state.endsAt > 0 && clock(state.endsAt, now));
  const mine = state.masters?.[me.team] === me.uid;
  const myTurn = state.team === me.team;

  if (state.phase === 'over') {
    return h('div', { class: 'sc-phone' }, h('h1', {}, state.winner === me.team ? 'Your team won!' : 'Your team lost'),
      h('p', {}, state.hole ? 'The black hole ended it.' : 'All stars were found.'), h('p', {}, 'Stay here for the next game.'));
  }
  if (state.phase === 'masters') {
    return h('div', { class: 'sc-phone' }, h('h1', {}, mine ? 'You’re the clue-master' : 'Look at the big screen'),
      h('p', {}, mine ? 'In a moment your phone shows the secret map. Keep it to yourself.' : 'The clue-masters are about to get the map.'));
  }
  if (!mine) {
    return h('div', { class: 'sc-phone' }, top(myTurn ? 'Your team’s turn' : `Team ${state.team}’s turn`), !state.clue && state.note && h('p', {}, state.note),
      h('p', { class: 'sc-big' }, state.clue ? `Clue: ${state.clue.word}, ${countText(state.clue.n)}` : `${state.masterNames[state.team]} is thinking of a clue.`), left(state));
  }
  if (!secret) return h('div', { class: 'sc-phone' }, h('p', {}, 'Getting the map…'));

  // Redrawing would close the keyboard, so leave a clue that is being typed alone.
  const typing = myTurn && state.phase === 'clue';
  if (typing && document.querySelector(`.sc-form[data-turn="${state.turn}"]`)) return null;

  const canFlip = myTurn && state.phase === 'guess';
  picked = picked.filter((i) => !state.shown[i]).slice(0, state.guesses);
  const toggle = (i) => {
    if (picked.includes(i)) picked = picked.filter((other) => other !== i);
    else if (picked.length < state.guesses) picked.push(i);
    redraw();
  };
  const redraw = () => document.querySelector('.sc-phone')?.replaceWith(view({ state, secret, me, act, button, now }));
  const map = h('div', { class: 'sc-map' }, state.words.map((word, i) => h('button', {
    type: 'button', class: `is-${secret.map[i]}${state.shown[i] ? ' found' : ''}${picked.includes(i) ? ' armed' : ''}${word.length > 8 ? ' long' : ''}`,
    disabled: !canFlip || !!state.shown[i], 'aria-pressed': String(picked.includes(i)), onclick: () => toggle(i),
  }, word)));

  const key = h('p', { class: 'sc-key' }, h('span', { class: `is-${me.team}` }, 'yours'), h('span', { class: `is-${me.team === 'A' ? 'B' : 'A'}` }, 'theirs'), h('span', { class: 'is-O' }, 'empty'), h('span', { class: 'is-X' }, 'black hole'));

  if (typing) return h('div', { class: 'sc-phone' }, h('h1', {}, 'Give a clue'), state.note && h('p', {}, state.note), map, key, clueForm({
    id: state.turn,
    open: state.words.filter((_, i) => !state.shown[i]),
    send: (word, n) => act('clue', `${state.turn}|${word}|${n}`),
  }));

  const guesses = state.guesses > 10 ? 'No limit on guesses' : `${state.guesses} ${state.guesses === 1 ? 'guess' : 'guesses'} left`;
  // Only the clue-master sees this, and they already have the map.
  const wrong = picked.find((i) => secret.map[i] !== me.team);
  const hint = !picked.length ? `Tap every word your team says, then flip them. ${guesses}.`
    : wrong === undefined ? `${picked.map((i) => state.words[i]).join(', ')}. ${guesses}.`
      : secret.map[wrong] === 'X' ? `${state.words[wrong]} is the black hole. Flipping it loses the game.`
        : `${state.words[wrong]} isn’t your star. Flipping it ends your turn.`;

  return h('div', { class: 'sc-phone' },
    top(canFlip ? `${state.clue.word}, ${countText(state.clue.n)}` : `Team ${state.team}’s turn`), map, key,
    canFlip
      ? [h('p', { class: 'sc-hint' }, hint),
        h('div', { class: 'sc-actions' },
          button('End turn', () => act('end', `${state.turn}`), { class: 'button quiet', disabled: !state.made }),
          button(picked.length > 1 ? `✓\uFE0E Flip ${picked.length} words` : '✓\uFE0E Flip it', () => { act('flip', `${state.turn}|${picked.join(',')}`); picked = []; redraw(); }, { disabled: !picked.length }))]
      : h('p', {}, state.clue ? `Their clue: ${state.clue.word}, ${countText(state.clue.n)}` : `${state.note ? `${state.note} ` : ''}Think ahead to your next clue.`));
}
