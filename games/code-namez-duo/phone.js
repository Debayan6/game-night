import { h } from '../../js/dom.js';
import { clueForm, countText } from '../star-chart/clue.js';

let armed = null;
let step = null;

const page = (...content) => h('div', { class: 'sc-phone' }, content);

export function view({ state, secret, me, act, button, redraw }) {
  const seat = state.seats.indexOf(me.uid);
  if (seat < 0) return page(h('h1', {}, 'You’re watching'), h('p', {}, `${state.names[0]} and ${state.names[1]} are playing. Look at the big screen.`));
  if (state.phase === 'over') return page(h('h1', {}, state.won ? 'You did it together!' : 'Not this time'), h('p', {}, `You found ${state.total} of 15 agents.`), h('p', {}, 'Stay here for the next game.'));
  if (!secret) return page(h('p', {}, 'Getting your map…'));
  if (step !== state.step) { step = state.step; armed = null; }

  const partner = state.names[1 - seat];
  const typing = state.phase === 'clue' && (state.giver ?? seat) === seat;
  // Leave the page alone while a clue is being typed, so the keyboard stays open.
  if (typing && document.querySelector(`.sc-form[data-turn="${state.step}"]`)) return null;

  const guessing = state.phase === 'sudden' || (state.phase === 'guess' && state.giver !== seat);
  if (armed !== null && state.found[armed]) armed = null;
  const map = h('div', { class: 'sc-map' }, state.words.map((word, i) => h('button', {
    type: 'button', class: `duo-${secret.map[i]}${state.found[i] ? ' found' : ''}${armed === i ? ' armed' : ''}${word.length > 8 ? ' long' : ''}`,
    disabled: !guessing || state.found[i] || state.tried[i].includes(seat), onclick: () => { armed = i; redraw(); },
  }, word)));
  const key = h('p', { class: 'sc-key' }, h('span', { class: 'duo-G' }, 'agent'), h('span', { class: 'duo-O' }, 'bystander'), h('span', { class: 'duo-X' }, 'assassin'));

  if (typing) {
    return page(h('h1', {}, 'Give a clue'), h('p', {}, state.giver === undefined || state.giver === null ? 'Either of you may go first.' : `Point ${partner} to your green words.`), map, key, clueForm({
      id: state.step, open: state.words.filter((_, i) => !state.found[i]), send: (word, n) => act('clue', `${state.step}|${word}|${n}`),
    }));
  }
  const title = state.phase === 'sudden' ? 'Sudden death' : state.clue ? `${state.clue.word}, ${countText(state.clue.n)}` : `${partner} is thinking`;
  return page(h('h1', {}, title), map, key,
    guessing
      ? [h('p', {}, armed !== null ? `Touch ${state.words[armed]}?` : `These colours are your map, not ${partner}’s. Your guess is judged by ${partner}’s map.`),
        h('div', { class: 'sc-actions' }, state.phase === 'guess' && button('End turn', () => act('stop', `${state.step}`), { class: 'button quiet', disabled: !state.made }),
          button('Touch it', () => { const i = armed; armed = null; act('guess', `${state.step}|${i}`); }, { disabled: armed === null }))]
      : h('p', {}, state.phase === 'guess' ? `${partner} is guessing. Keep a straight face.` : 'Think about your next clue.'));
}
