import { h } from '../../js/dom.js';
import { clock } from '../../js/clock.js';
import { pickList } from '../../js/phone/pick.js';
import { ROLES } from './roles.js';

let peek = false; // the role is covered, and covers itself again after a few seconds

const page = (...content) => h('div', { class: 'page' }, content);
const top = (title, right) => h('header', { class: 'top' }, h('h1', {}, title), right);

function roleCard(secret, redraw) {
  return h('button', { type: 'button', class: `ww-card push${peek ? ` role-${secret.role}` : ''}`, 'data-key': 'role', onclick() {
    peek = !peek;
    redraw();
    if (peek) setTimeout(() => { if (peek) { peek = false; redraw(); } }, 5000);
  } },
    peek ? [h('strong', {}, ROLES[secret.role].name), h('span', {}, ROLES[secret.role].job), secret.mates?.length > 0 && h('span', {}, `Your pack: ${secret.mates.map((m) => m.name).join(', ')}`)] : 'Tap to see your role');
}

export function view({ state, secret, me, act, button, now, redraw }) {
  const self = state.players.find((p) => p.uid === me.uid);
  if (!self || !secret) return page(top('A game is on'), h('p', {}, 'You’re in for the next one. Until then, watch the big screen.'));
  if (state.phase === 'over') {
    const won = (secret.role === 'wolf') === (state.winner === 'wolves');
    return page(top(won ? 'You won!' : 'You lost'), h('p', {}, `You were ${ROLES[secret.role].a}.`), h('p', { class: 'soft' }, 'Stay here for the next game.'));
  }
  if (!self.alive) return page(top('You’re out'), h('p', {}, 'Say nothing about what you know. You can still win with your side.'), h('p', { class: 'soft' }, `You were ${ROLES[secret.role].a}.`));

  if (state.phase === 'roles') {
    return page(top(ROLES[secret.role].name), h('p', { class: 'dm-big' }, ROLES[secret.role].job), secret.mates?.length > 0 && h('p', {}, `Your pack: ${secret.mates.map((m) => m.name).join(', ')}`),
      button('Got it', () => act('seen', 0), { class: 'button push', 'data-key': 'seen' }));
  }

  const others = state.players.filter((p) => p.alive && p.uid !== me.uid);
  if (state.phase === 'night') {
    const send = (uid) => act('pick', `${state.night}|${uid}`);
    const items = (list, note = () => null, off = () => false) => list.map((p) => ({ id: p.uid, name: p.name, note: note(p), disabled: off(p) }));
    const timer = clock(state.endsAt, now);
    if (secret.role === 'wolf') {
      const mates = secret.mates ?? [];
      const agree = mates.filter((m) => m.pick).map((m) => m.name);
      return page(top('Choose a victim', timer), h('p', {}, mates.length ? 'Your pack must agree on one.' : 'Nobody will know it was you.'),
        pickList(items(others.filter((p) => !mates.some((m) => m.uid === p.uid)), (p) => mates.filter((m) => m.pick === p.uid).map((m) => m.name).join(', ')), secret.pick, send), agree.length > 0 && h('p', { class: 'soft' }, 'Names on the right are your pack’s choices.'));
    }
    if (secret.role === 'seer') {
      const last = secret.pick && secret.visions?.at(-1);
      return page(top(last ? `${last.name} is ${last.wolf ? 'a wolf!' : 'not a wolf'}` : 'Look at someone', timer), h('p', {}, last ? 'Use it wisely tomorrow.' : 'You learn whether they are a wolf.'),
        pickList(items(others, (p) => { const v = secret.visions?.find((x) => x.uid === p.uid); return v && (v.wolf ? 'wolf' : 'not a wolf'); }), secret.pick, send, { locked: !!secret.pick }));
    }
    if (secret.role === 'doctor') {
      return page(top('Protect someone', timer), h('p', {}, 'If the wolves come for them, they live.'),
        pickList(items([self, ...others], (p) => (p.uid === secret.lastSaved ? 'last night' : p.uid === me.uid ? 'you' : null), (p) => p.uid === secret.lastSaved), secret.pick, send));
    }
    return page(top('Who do you suspect?', timer), h('p', {}, 'Only you see this. Pick someone, so nobody can tell who has a night job.'), pickList(items(others), secret.pick, send));
  }

  if (state.phase === 'vote') {
    const options = state.runoff ? state.players.filter((p) => state.runoff.includes(p.uid)) : others;
    return page(top('Vote someone out', clock(state.endsAt, now)), pickList([...options.map((p) => ({ id: p.uid, name: p.name })), { id: 'none', name: 'Nobody' }], secret.pick, (id) => act('vote', `${state.round}|${id}`)),
      h('p', { class: 'soft' }, 'You can change your vote until everyone has voted.'));
  }
  return page(top(state.phase === 'day' ? 'Discuss' : 'Look at the big screen', state.phase === 'day' && clock(state.endsAt, now)),
    h('p', {}, state.phase === 'day' ? 'Who is lying? The vote comes next.' : ''),
    secret.visions?.length > 0 && peek && h('p', {}, `You have seen: ${secret.visions.map((v) => `${v.name} (${v.wolf ? 'wolf' : 'not a wolf'})`).join(', ')}`),
    roleCard(secret, redraw));
}
