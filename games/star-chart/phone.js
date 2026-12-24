import { h } from '../../js/dom.js';

let armed = null; // square tapped once, waiting for "Flip it"
let turn = null;

const left = (state) => h('p', { class: 'sc-tally' }, ['A', 'B'].map((team) => h('span', { class: `team-${team}` }, `${team}: ${state.left[team]} left`)));

export function view({ state, secret, me, act, button }) {
  if (turn !== state.turn || state.phase !== 'guess') { armed = null; turn = state.turn; }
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
    return h('div', { class: 'sc-phone' }, h('h1', {}, myTurn ? 'Your team’s turn' : `Team ${state.team}’s turn`),
      h('p', { class: 'sc-big' }, state.clue ? `Clue: ${state.clue.word}, ${state.clue.n}` : `${state.masterNames[state.team]} is thinking of a clue.`), left(state));
  }
  if (!secret) return h('div', { class: 'sc-phone' }, h('p', {}, 'Getting the map…'));

  // Redrawing would close the keyboard, so leave a clue that is being typed alone.
  const typing = myTurn && state.phase === 'clue';
  if (typing && document.querySelector(`.sc-form[data-turn="${state.turn}"]`)) return null;

  const canFlip = myTurn && state.phase === 'guess';
  const redraw = () => document.querySelector('.sc-phone')?.replaceWith(view({ state, secret, me, act, button }));
  const map = h('div', { class: 'sc-map' }, state.words.map((word, i) => h('button', {
    type: 'button', class: `is-${secret.map[i]}${state.shown[i] ? ' found' : ''}${armed === i ? ' armed' : ''}${word.length > 8 ? ' long' : ''}`,
    disabled: !canFlip || !!state.shown[i], onclick: () => { armed = i; redraw(); },
  }, word)));

  const key = h('p', { class: 'sc-key' }, h('span', { class: `is-${me.team}` }, 'yours'), h('span', { class: `is-${me.team === 'A' ? 'B' : 'A'}` }, 'theirs'), h('span', { class: 'is-O' }, 'empty'), h('span', { class: 'is-X' }, 'black hole'));

  if (typing) return h('div', { class: 'sc-phone' }, h('h1', {}, 'Give a clue'), map, key, clueForm(state, act));

  return h('div', { class: 'sc-phone' },
    h('h1', {}, canFlip ? `${state.clue.word}, ${state.clue.n}` : `Team ${state.team}’s turn`), map, key,
    canFlip
      ? [h('p', {}, armed === null ? 'Tap the word your team picks. Give nothing away!' : `Did your team say ${state.words[armed]}?`),
        h('div', { class: 'sc-actions' },
          button('End turn', () => act('end', `${state.turn}`), { class: 'button quiet' }),
          button('Flip it', () => { const i = armed; armed = null; act('flip', `${state.turn}|${i}`); }, { disabled: armed === null }))]
      : h('p', {}, state.clue ? `Their clue: ${state.clue.word}, ${state.clue.n}` : 'Think ahead to your next clue.'));
}

function clueForm(state, act) {
  let n = null;
  const input = h('input', { id: 'clue', maxlength: 20, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' });
  const error = h('p', { class: 'error', role: 'alert' });
  const numbers = h('div', { class: 'sc-numbers', role: 'group', 'aria-label': 'How many words' }, [1, 2, 3, 4, 5, 6].map((value) => h('button', {
    type: 'button', 'aria-pressed': 'false',
    onclick(event) { n = value; for (const b of numbers.children) b.setAttribute('aria-pressed', String(b === event.currentTarget)); },
  }, String(value))));
  const problem = (word) => {
    if (!word) return 'Type a clue first.';
    if (/[\s|]/.test(word)) return 'One word only.';
    const clash = state.words.find((w, i) => !state.shown[i] && (w.toLowerCase().includes(word.toLowerCase()) || word.toLowerCase().includes(w.toLowerCase())));
    if (clash) return `Too close to ${clash}, which is on the grid.`;
    return n ? '' : 'Pick how many words it fits.';
  };
  return h('form', { class: 'sc-form', 'data-turn': state.turn, onsubmit(event) {
    event.preventDefault();
    const word = input.value.trim();
    error.textContent = problem(word);
    if (!error.textContent) act('clue', `${state.turn}|${word}|${n}`);
  } },
  h('label', { for: 'clue' }, 'One word'), input, h('span', { class: 'sc-label' }, 'For how many words?'), numbers, error, h('button', { class: 'button' }, 'Send clue'));
}
