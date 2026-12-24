import { h, render, math } from '../dom.js';
import { connect, isPractice } from '../net/index.js';
import { games, gameById } from '../../games/index.js';
import { moveFocus } from './nav.js';
import { orbitCanvas } from './orbits.js';
import { HostRoom } from './room.js';
import { lobbyView } from './lobby.js';
import { runClocks } from '../clock.js';
import { play as sound, toggleMute, isMuted } from './sfx.js';
import { startMusic, setMusicMood, toggleMusic, isMusicOn } from './music.js';

const app = document.getElementById('app');
const overlay = document.getElementById('overlay');
const SECTIONS = {
  two: { math: 'n = 2', label: 'Two players', orbit: 'two' },
  group: { math: 'n > 2', label: 'Three or more', orbit: 'three' },
};
const SAVE = 'gamenight.host'; // { code, game, settings, state } so a reload can carry on

let net = null;
let room = null;
let view = { name: 'home' };
let running = null; // the game in progress, or the open lobby
let paused = null;  // { game, state } left behind by a reload, offered on the home screen

const saved = () => { try { return JSON.parse(localStorage.getItem(SAVE)) ?? {}; } catch { return {}; } };
const save = (changes) => localStorage.setItem(SAVE, JSON.stringify({ ...saved(), ...changes }));

// ---------- moving between views ----------

function show(next) {
  running?.destroy?.();
  running = null;
  view = next;
  setMusicMood(view.name === 'game' ? 'game' : 'menu');
  const draw = () => {
    app.className = `view-${view.name}`;
    app.replaceChildren();
    ({ home, menu, lobby, game: gameView, wait, problem })[view.name]();
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !calm && !document.hidden) {
    const transition = document.startViewTransition(draw);
    transition.ready.catch(() => {});
    transition.finished.catch(() => {});
  } else draw();
}

function goBack() {
  if (overlay.firstChild) return closeDialog();
  if (view.name === 'menu') return show({ name: 'home', from: view.section });
  if (view.name === 'lobby') return leaveTo({ name: 'menu', section: gameById(view.game).section });
  if (view.name === 'problem') return show({ name: 'home' });
  if (view.name === 'game') {
    dialog('Leave this game?', 'The score is lost. Everyone stays connected for the next game.', [
      ['Keep playing', closeDialog],
      ['Leave game', () => { closeDialog(); openLobby(view.game); }],
    ]);
  }
}

function leaveTo(next) {
  room?.setStage('menu').catch(console.warn);
  save({ game: null, state: null });
  show(next);
}

function dialog(title, text, choices) {
  overlay.replaceChildren(h('div', { class: 'dialog', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': title },
    h('h2', {}, title), h('p', {}, text),
    h('div', { class: 'row' }, choices.map(([label, onclick], i) => h('button', { class: i ? 'button quiet' : 'button', onclick }, label)))));
  overlay.querySelector('button').focus();
}
function closeDialog() {
  overlay.replaceChildren();
  app.querySelector('[data-autofocus], button')?.focus();
}

// ---------- views ----------

// The key hints can be clicked too, without taking focus from what is selected.
const helper = (key, onclick, text) => h('button', { class: 'hint', tabindex: -1, onmousedown: (e) => e.preventDefault(), onclick }, h('kbd', {}, key), text);

function footer() {
  return h('footer', { class: 'hints' },
    h('span', {}, helper('←', () => moveFocus({ key: 'ArrowLeft' })), helper('→', () => moveFocus({ key: 'ArrowRight' })), ' choose'),
    helper('Enter', () => document.activeElement?.click(), ' select'),
    view.name !== 'home' && h('button', { class: 'hint', onclick: goBack }, h('kbd', {}, 'Esc'), ' back'),
    h('button', { class: 'hint', onclick: music, 'data-key': 'music' }, h('kbd', {}, 'M'), h('span', { class: 'music-label' }, musicText())),
    h('button', { class: 'hint', onclick: mute, 'data-key': 'mute' }, h('kbd', {}, 'S'), h('span', { class: 'mute-label' }, muteText())),
    room && view.name !== 'game' && h('button', { class: 'hint room-chip', onclick: confirmClose }, `Close room ${room.code} (`, h('span', { class: 'count' }, countText()), ')'));
}
const countText = () => { const n = room.list().length; return `${n} ${n === 1 ? 'phone' : 'phones'}`; };

const musicText = () => (isMusicOn() ? ' music on' : ' music off');
const muteText = () => (isMuted() ? ' sounds off' : ' sounds on');
const label = (cls, text) => { const el = document.querySelector(cls); if (el) el.textContent = text; };
function music() { toggleMusic(); label('.music-label', musicText()); }
function mute() { toggleMute(); label('.mute-label', muteText()); }

function confirmClose() {
  dialog(`Close room ${room.code}?`, 'All phones are disconnected and the room is deleted.', [
    ['Keep it open', closeDialog],
    ['Close room', async () => {
      closeDialog();
      const closing = room;
      room = null;
      paused = null;
      save({ code: null, game: null, state: null });
      show({ name: 'home' });
      await closing.close().catch(console.warn);
    }],
  ]);
}

function carryOn() {
  const { game, state } = paused;
  paused = null;
  if (state) show({ name: 'game', game, settings: saved().settings?.[game], state });
  else openLobby(game);
}

function home() {
  // Start on the section we came from, or the first one with a finished game.
  const first = view.from ?? Object.keys(SECTIONS).find((id) => games.some((game) => game.section === id && !game.soon));
  const tile = (id, focus) => h('button', {
    class: 'section-tile', 'data-key': id, 'data-autofocus': focus, 'aria-label': `${SECTIONS[id].math}, ${SECTIONS[id].label}`,
    onclick: () => show({ name: 'menu', section: id }),
  },
  orbitCanvas(SECTIONS[id].orbit),
  h('span', { class: 'section-math', style: `view-transition-name: math-${id}` }, math(SECTIONS[id].math)),
  h('span', { class: 'section-label' }, SECTIONS[id].label));

  render(app,
    h('h1', { class: 'title' }, h('span', {}, 'Debayan’s'), ' ', h('span', {}, 'Game Night')),
    h('div', { class: 'sections' }, tile('two', first === 'two'), tile('group', first === 'group')),
    paused && room && h('button', { class: 'button continue', 'data-key': 'continue', onclick: carryOn }, `Continue ${gameById(paused.game).title} in room ${room.code}`),
    footer());
}

function menu() {
  const { section } = view;
  const list = games.filter((game) => game.section === section);
  const firstReady = list.find((game) => !game.soon);
  render(app,
    h('header', { class: 'menu-head' },
      h('h1', { style: `view-transition-name: math-${section}` }, math(SECTIONS[section].math)),
      h('p', {}, firstReady ? 'Pick a game' : 'These games are still being built')),
    h('div', { class: 'cards' }, list.map((game) => h('button', {
      class: 'game-card', 'data-key': game.id, disabled: game.soon, 'data-autofocus': game === firstReady,
      onclick: () => openLobby(game.id),
    },
    h('span', { class: 'game-title' }, game.title),
    h('span', { class: 'game-kind' }, game.kind),
    h('span', { class: 'game-pitch' }, game.pitch),
    h('span', { class: 'game-meta' }, game.soon ? 'Coming soon' : game.players)))),
    footer());
  if (!firstReady) app.querySelector('.hint')?.focus();
}

function wait() { render(app, h('p', { class: 'wait' }, view.text)); }

function problem() {
  render(app, h('div', { class: 'problem' },
    h('h1', {}, 'Could not open a room'),
    h('p', {}, view.text),
    h('div', { class: 'row' },
      h('button', { class: 'button', 'data-autofocus': true, onclick: view.retry }, 'Try again'),
      h('button', { class: 'button quiet', onclick: () => show({ name: 'home' }) }, 'Back'))));
}

function explain(error) {
  const code = String(error?.code ?? error?.message ?? error);
  if (/configuration-not-found|operation-not-allowed|admin-restricted/.test(code)) return 'Anonymous sign-in is off. Turn it on in Firebase under Authentication, Sign-in method.';
  if (/api-key/.test(code)) return 'Firebase does not accept the API key. Check js/config.js.';
  if (/permission/i.test(code)) return 'The database refused the room. Publish database.rules.json in Firebase under Realtime Database, Rules.';
  if (/network|fetch|import/i.test(code)) return 'No connection to Firebase. Check the internet on this screen.';
  if (/timeout/.test(code)) return 'Firebase did not answer. Check databaseURL in js/config.js and the internet connection.';
  return `Firebase said: ${error?.message ?? code}`;
}
const within = (ms, promise) => Promise.race([promise, new Promise((_, no) => { setTimeout(() => no(new Error('timeout')), ms); })]);

// Picking a game opens the room the first time and reuses it afterwards.
async function openLobby(id) {
  paused = null;
  try {
    if (!room) {
      show({ name: 'wait', text: 'Opening a room…' });
      net ??= await within(15000, connect('screen'));
      adopt(await within(15000, HostRoom.create(net)));
    }
    room.setStage('lobby', id).catch(console.warn);
    save({ code: room.code, game: id, state: null });
    show({ name: 'lobby', game: id });
  } catch (error) {
    console.error(error);
    show({ name: 'problem', text: explain(error), retry: () => openLobby(id) });
  }
}

function adopt(newRoom) {
  room = newRoom;
  room.onPlayers = (players, joined) => {
    if (joined.length) sound('join');
    running?.playersChanged?.(joined);
    const count = document.querySelector('.room-chip .count');
    if (count) count.textContent = countText();
  };
  room.onAction = (action) => running?.action?.(action);
  room.onReplaced = (from, to) => running?.replaced?.(from, to);
}

function lobby() {
  const game = gameById(view.game);
  running = lobbyView({
    app, room, game, footer: footer(), practice: isPractice,
    settings: saved().settings?.[game.id],
    start(settings) {
      save({ settings: { ...saved().settings, [game.id]: settings }, state: null });
      show({ name: 'game', game: game.id, settings });
    },
  });
}

async function gameView() {
  const mine = view;
  const game = gameById(mine.game);
  try {
    const module = await game.screen();
    if (view !== mine) return;
    running = module.start({
      room, net, app, sound,
      settings: mine.settings,
      saved: mine.state,
      save: (state) => save({ state }),
      again: () => openLobby(game.id),
      menu: () => leaveTo({ name: 'menu', section: game.section }),
    });
    if (!mine.state) await room.setStage('playing', game.id);
  } catch (error) {
    console.error(error);
    show({ name: 'problem', text: explain(error), retry: () => openLobby(game.id) });
  }
}

// ---------- input ----------

addEventListener('pointerdown', startMusic);
addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'm') startMusic();
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (moveFocus(event)) return;
  if (event.key === 'Escape') { event.preventDefault(); goBack(); return; }
  if (event.key.toLowerCase() === 'm') { music(); return; }
  if (event.key.toLowerCase() === 's') { mute(); return; }
  if (!overlay.firstChild) running?.key?.(event);
  // Enter with nothing focused should still do the obvious thing.
  if (event.key === 'Enter' && document.activeElement === document.body) {
    event.preventDefault();
    (overlay.querySelector('button') ?? app.querySelector('[data-autofocus]:not(:disabled)'))?.click();
  }
});

// A TV should not go to sleep halfway through a round.
const stayAwake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); };
document.addEventListener('visibilitychange', stayAwake);
addEventListener('pointerdown', stayAwake, { once: true });
stayAwake();

// ---------- start: always the home screen, with a way back into an open room ----------

runClocks(() => net?.now() ?? Date.now());
show({ name: 'home' });
(async () => {
  const last = saved();
  if (!last.code) return;
  try {
    net = await connect('screen');
    const found = await HostRoom.resume(net, last.code);
    if (!found || room) { if (!found) save({ code: null, game: null, state: null }); return; }
    adopt(found);
    if (last.game && gameById(last.game)) paused = { game: last.game, state: last.state };
    if (view.name === 'home') show({ name: 'home' });
  } catch (error) { console.warn('Could not reopen the last room:', error); }
})();
