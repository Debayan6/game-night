import { h } from '../../js/dom.js';
import { clock as countdown } from '../../js/clock.js';

const card = (secret) => h('div', { class: 'dm-secret' },
  h('strong', {}, secret.word),
  h('p', {}, 'Forbidden'),
  h('ul', {}, secret.ban.map((word) => h('li', {}, word))));

const head = (title, right) => h('header', { class: 'dm-head' }, h('h1', {}, title), right);

let buzzed = null; // card id we already buzzed on, for instant feedback

export function view({ state, secret, me, act, button, now }) {
  const clock = () => countdown(state.endsAt, now, 'dm-time');
  if (state.phase === 'foul') buzzed = null; // after a take-back the same card can be buzzed again
  const isGiver = state.giver === me.uid;
  const guessing = state.team === me.team;
  const score = h('p', { class: 'dm-tally' }, h('span', { class: 'team-A' }, `A ${state.score.A}`), h('span', { class: 'team-B' }, `B ${state.score.B}`));

  if (state.phase === 'over') {
    const { A, B } = state.score;
    const won = (A > B ? 'A' : 'B') === me.team;
    return h('div', { class: 'dm-phone' }, head(won ? 'Your team won!' : 'Your team lost'), score, h('p', {}, 'Stay here for the next game.'));
  }

  if (state.phase === 'ready') {
    if (isGiver) {
      return h('div', { class: 'dm-phone' }, head('You give the clues'),
        h('p', {}, 'Get your team to say the word. Don’t say the forbidden words or any part of a word on the card. No gestures, noises, rhymes or spelling. Passing gives the other team a point.'),
        button('Start my turn', () => act('begin'), { class: 'button huge', 'data-key': 'begin' }), score);
    }
    return h('div', { class: 'dm-phone' }, head(guessing ? 'Get ready to guess' : 'Get ready to listen'),
      h('p', {}, guessing
        ? `${state.giverName ?? 'A teammate'} gives you clues. Shout your guesses out loud.`
        : `You will see Team ${state.team}’s card. Buzz if ${state.giverName ?? 'the clue-giver'} says a forbidden word.`), score);
  }

  const mine = secret?.cardId === state.cardId ? secret : null;

  if (state.phase === 'foul') {
    const byMe = state.foul.by === me.uid;
    return h('div', { class: 'dm-phone foul' }, head('Foul!'), h('p', {}, byMe ? 'You buzzed.' : `${state.foul.name} buzzed.`),
      mine && card(mine),
      byMe && button('Take it back', () => act('takeback', state.cardId), { class: 'button quiet', 'data-key': 'takeback' }));
  }

  if (isGiver) {
    return h('div', { class: 'dm-phone' }, head('Describe', clock(state)), mine ? card(mine) : h('p', {}, 'Next card…'),
      h('div', { class: 'dm-actions' },
        button('Pass', () => act('skip', state.cardId), { class: 'button quiet', disabled: !mine, 'data-key': 'skip' }),
        button('Got it!', () => act('right', state.cardId), { class: 'button right', disabled: !mine, 'data-key': 'right' })));
  }

  if (guessing) {
    return h('div', { class: 'dm-phone' }, head('Guess out loud!', clock(state)),
      h('p', { class: 'dm-big' }, `Listen to ${state.giverName}. Say anything that comes to mind.`), score);
  }

  const done = buzzed === state.cardId;
  const buzz = (event) => {
    // React on touch-down: a click only fires when the finger lifts.
    if (buzzed === state.cardId) return;
    buzzed = state.cardId;
    event.currentTarget.textContent = 'Buzzed!';
    navigator.vibrate?.(120);
    act('buzz', state.cardId);
  };
  return h('div', { class: 'dm-phone' }, head(`Catch ${state.giverName}`, clock(state)), mine ? card(mine) : h('p', {}, 'Next card…'),
    h('button', { type: 'button', class: 'dm-buzz', 'data-key': 'buzz', disabled: !mine || done, onpointerdown: buzz, onclick: buzz }, done ? 'Buzzed!' : 'Buzz'));
}
