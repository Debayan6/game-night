import { h, render } from '../dom.js';
import { connect } from '../net/index.js';
import { runClocks } from '../clock.js';
import { gameById } from '../../games/index.js';

const app = document.getElementById('app');
const banner = document.getElementById('banner');
const params = new URLSearchParams(location.search);
const NAME = 'gamenight.name';

let net;
let path;          // rooms/CODE
let stops = [];    // subscriptions of the current room
let leavePresence = null;
let connected = true;
let notice = '';   // shown above the name form
let room = null;   // { code, meta, players, state, secret, joined }
let phoneModules = {};

const button = (label, onclick, props = {}) => h('button', { class: 'button', type: 'button', onclick, ...props }, label);
const me = () => room?.players?.[net.uid];
const act = (type, value) => net.push(`${path}/actions`, { uid: net.uid, type, value, at: net.STAMP }).catch(console.warn);

// ---------- entering a room ----------

function codeForm(error = '') {
  leaveRoom();
  history.replaceState(null, '', location.pathname);
  const input = h('input', { id: 'code', maxlength: 4, autocapitalize: 'characters', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', class: 'code-input', required: true });
  render(app, h('form', { class: 'panel', onsubmit: (e) => { e.preventDefault(); enter(input.value); } },
    h('h1', {}, 'Join the game'),
    h('label', { for: 'code' }, 'Room code on the big screen'),
    input,
    h('p', { class: 'error', role: 'alert' }, error),
    h('button', { class: 'button' }, 'Continue')));
}

function leaveRoom() {
  stops.forEach((stop) => stop());
  stops = [];
  leavePresence?.();
  leavePresence = null;
  room = null;
  banner.textContent = '';
}

async function enter(raw) {
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) return codeForm('A room code is four letters.');
  leaveRoom();
  render(app, h('p', { class: 'panel' }, 'Connecting…'));
  path = `rooms/${code}`;
  let meta;
  try { meta = await net.get(`${path}/meta`); } catch (error) { console.warn(error); return codeForm('Could not reach the game. Check your internet and try again.'); }
  if (!meta) return codeForm(`There is no room ${code}. Check the big screen.`);

  params.set('room', code);
  history.replaceState(null, '', `?${params}`);
  room = { code, meta, players: null, state: null, secret: null, joined: false };
  stops = [
    net.on(`${path}/meta`, (value) => {
      if (!value) return codeForm('That room has closed. Thanks for playing!');
      room.meta = value;
      draw();
    }),
    net.on(`${path}/players`, (value) => {
      room.players = value ?? {};
      const mine = room.players[net.uid];
      if (mine && !room.joined) {
        room.joined = true;
        leavePresence = net.presence(`${path}/players/${net.uid}/online`);
      } else if (!mine && room.joined) {
        room.joined = false;
        leavePresence?.();
        leavePresence = null;
        notice = 'The host removed you from the room. You can join again.';
      }
      draw();
    }),
    net.on(`${path}/state`, (value) => { room.state = value; draw(); }),
    net.on(`${path}/private/${net.uid}`, (value) => { room.secret = value; draw(); }),
  ];
}

// ---------- views ----------

let draft = localStorage.getItem(NAME) ?? '';

function nameForm() {
  if (app.querySelector('#name')) return; // don't disturb typing
  const input = h('input', { id: 'name', maxlength: 14, value: draft, autocomplete: 'given-name', enterkeyhint: 'go', required: true, oninput: () => { draft = input.value; } });
  const error = h('p', { class: 'error', role: 'alert' }, notice);
  const submit = async (event) => {
    event.preventDefault();
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (!name) { error.textContent = 'Type a name first.'; return; }
    localStorage.setItem(NAME, name);
    notice = '';
    go.disabled = true;
    try {
      await net.update({ [`${path}/players/${net.uid}`]: { name, joinedAt: net.STAMP, online: true } });
    } catch (problem) {
      console.warn(problem);
      error.textContent = 'That did not go through. Try again.';
      go.disabled = false;
    }
  };
  const go = h('button', { class: 'button' }, 'Join');
  render(app, h('form', { class: 'panel', onsubmit: submit },
    h('p', { class: 'room-tag' }, `Room ${room.code}`),
    h('h1', {}, 'What’s your name?'),
    h('label', { for: 'name' }, 'It appears on the big screen'),
    input, error, go));
}

function teamButtons() {
  const mine = me().team;
  return h('div', { class: 'team-pick' }, ['A', 'B'].map((team) => {
    const names = Object.values(room.players).filter((p) => p.team === team).map((p) => p.name);
    return h('button', {
      type: 'button', class: `team-button team-${team}`, 'data-key': `team-${team}`, 'aria-pressed': String(mine === team),
      onclick: () => net.update({ [`${path}/players/${net.uid}/team`]: team }).catch(console.warn),
    }, h('strong', {}, `Team ${team}`), h('span', {}, names.join(', ') || 'Nobody yet'));
  }));
}

function waiting(title, text, extra) {
  render(app, h('div', { class: 'panel' }, h('p', { class: 'room-tag' }, `${me().name}, room ${room.code}`), h('h1', {}, title), h('p', {}, text), extra));
}

// Redrawing replaces the buttons. If that happens between a finger going down
// and coming up, the tap is lost, so updates wait for the finger (0.7 s at most).
let pressing = null;
let stale = false;
function release() {
  clearTimeout(pressing);
  pressing = null;
  if (stale) setTimeout(() => { if (stale) draw(); });
}
addEventListener('pointerdown', () => { clearTimeout(pressing); pressing = setTimeout(release, 700); }, true);
addEventListener('click', release, true); // before the button's own handler, which may redraw at once
for (const type of ['pointerup', 'pointercancel']) {
  // A click follows just after the finger lifts, unless it slid off the button.
  addEventListener(type, () => { const press = pressing; setTimeout(() => { if (press && pressing === press) release(); }, 50); }, true);
}

async function draw() {
  if (!room?.players) return;
  if (pressing) { stale = true; return; }
  stale = false;
  banner.textContent = !connected ? 'Reconnecting…' : room.meta.online === false ? 'The big screen is offline. Hang on.' : '';
  document.body.className = '';
  const player = me();
  if (!player) return nameForm();
  if (player.team) document.body.classList.add(`on-${player.team}`);

  const game = gameById(room.meta.game);
  if (!game) return waiting('You’re in!', 'The next game is being picked on the big screen.');
  if (game.teams && !player.team) return waiting('Pick your team', `Next up: ${game.title}`, teamButtons());
  if (room.meta.status !== 'playing' || !room.state) {
    return waiting('You’re in!', `${game.title} starts from the big screen.`, game.teams && teamButtons());
  }
  const current = room;
  const module = phoneModules[game.id] ??= await game.phone();
  if (room !== current || !me() || room.meta.status !== 'playing' || !room.state) return;
  // A game returns null to leave the page as it is, for example while someone types.
  const page = module.view({ state: room.state, secret: room.secret, me: { uid: net.uid, ...me() }, players: room.players, act, button, now: () => net.now(), redraw: draw });
  if (page) render(app, page);
}

// ---------- start ----------

runClocks(() => net?.now() ?? Date.now());

const stayAwake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
document.addEventListener('visibilitychange', stayAwake);
addEventListener('pointerdown', stayAwake);

render(app, h('p', { class: 'panel' }, 'Connecting…'));
try {
  net = await connect(`phone${params.get('p') ?? ''}`);
  net.onConnection((value) => { connected = value; draw(); });
  if (params.get('room')) enter(params.get('room')); else codeForm();
} catch (error) {
  console.error(error);
  render(app, h('div', { class: 'panel' }, h('h1', {}, 'Could not connect'), h('p', {}, 'Check your internet, then try again.'), button('Try again', () => location.reload())));
}
