import { h } from '../../js/dom.js';
import { clock } from '../../js/clock.js';
import { pickList } from '../../js/phone/pick.js';
import { places } from './places.js';

let mode = 'card';       // card, accuse or guess
let round = 0;
let ruledOut = new Set(); // places crossed out by this player, only on this phone
let guess = null;
let listOpen = false;

const page = (...content) => h('div', { class: 'page' }, content);
const top = (title, right) => h('header', { class: 'top' }, h('h1', {}, title), right);

export function view({ state, secret, me, act, button, now, redraw }) {
  if (round !== state.round) { round = state.round; mode = 'card'; ruledOut = new Set(); guess = null; }
  const name = (uid) => state.names[uid];
  const go = (next) => () => { mode = next; guess = null; redraw(); };
  if (!state.order.includes(me.uid)) return page(top('A round is on'), h('p', {}, 'You join in when the next round starts.'));

  if (state.phase === 'reveal' || state.phase === 'over') {
    const spy = state.spy === me.uid;
    return page(top(spy === (state.result.winner === 'spy') ? 'You won the round!' : 'You lost the round'), h('p', {}, spy ? 'You were the spy.' : `${name(state.spy)} was the spy.`), h('p', {}, `The place was ${state.place}. You have ${state.score[me.uid]} points.`));
  }
  if (!secret) return page(h('p', {}, 'Dealing the cards…'));
  const people = (list) => list.map((uid) => ({ id: uid, name: name(uid) }));
  const others = state.order.filter((uid) => uid !== me.uid);

  if (state.phase === 'vote') {
    const { by, suspect, votes } = state.trial;
    if (suspect === me.uid) return page(top(`${name(by)} accuses you!`), h('p', { class: 'dm-big' }, 'Defend yourself out loud.'));
    const mine = votes[me.uid];
    return page(top(`Is ${name(suspect)} the spy?`, clock(state.trial.until, now)), h('p', {}, by === me.uid ? 'You made the accusation. The others are voting.' : 'Everyone has to agree. One no is enough to stop it.'),
      by !== me.uid && h('div', { class: 'two-buttons push' }, button('No', () => act('vote', 'no'), { class: 'button quiet', disabled: !!mine }), button('Yes, spy!', () => act('vote', 'yes'), { class: 'button danger', disabled: !!mine })),
      mine && by !== me.uid && h('p', {}, 'Your vote is in.'));
  }
  if (state.phase === 'final') {
    if (state.accuser !== me.uid) return page(top('Time is up'), h('p', { class: 'dm-big' }, `${name(state.accuser)} is choosing who to accuse.`));
    return page(top('Time is up: accuse someone'), pickList(people(others), null, (uid) => act('accuse', uid)));
  }

  if (mode === 'accuse') return page(top('Who is the spy?', clock(state.endsAt, now)), h('p', {}, 'This stops the clock for a vote. You can do it once a round.'), pickList(people(others), null, (uid) => { mode = 'card'; act('accuse', uid); }), button('Back', go('card'), { class: 'button quiet push' }));
  if (mode === 'guess') {
    return page(top('Where are you?', clock(state.endsAt, now)), h('p', {}, 'One guess. Right and you win, wrong and you lose.'), pickList(places.map((p) => ({ id: p.name, name: p.name })), guess, (id) => { guess = id; redraw(); }, { cls: 'two' }),
      h('div', { class: 'two-buttons' }, button('Back', go('card'), { class: 'button quiet' }), button('Guess', () => act('guess', guess), { class: 'button danger', disabled: !guess })));
  }

  const asking = state.asker === me.uid;
  return page(top(asking ? 'Your question' : `${name(state.asker)} asks`, clock(state.endsAt, now)),
    h('div', { class: 'sf-card' }, secret.spy ? [h('strong', {}, 'You’re the odd one out'), h('span', {}, 'Work out where everyone is. Don’t get caught.')] : [h('strong', {}, secret.place), h('span', {}, `Your job here: ${secret.job}`)]),
    asking && [h('p', {}, 'Ask someone out loud, then tap their name. They ask next.'), pickList(people(others).map((p) => ({ ...p, disabled: p.id === state.askedBy, note: p.id === state.askedBy && 'just asked you' })), null, (uid) => act('ask', uid))],
    h('details', { class: 'sf-list', open: listOpen, ontoggle: (e) => { if (e.target.isConnected) listOpen = e.target.open; } }, h('summary', {}, 'All places (tap to cross out)'),
      h('div', {}, places.map((p) => h('button', { type: 'button', 'aria-pressed': String(ruledOut.has(p.name)), onclick(e) { if (!ruledOut.delete(p.name)) ruledOut.add(p.name); e.currentTarget.setAttribute('aria-pressed', String(ruledOut.has(p.name))); } }, p.name)))),
    h('div', { class: `push ${secret.spy ? 'two-buttons' : ''}` }, button(state.used?.[me.uid] ? 'Already accused' : 'Accuse', go('accuse'), { class: 'button quiet', disabled: !!state.used?.[me.uid] }), secret.spy && button('Guess the place', go('guess'), { class: 'button quiet' })));
}
