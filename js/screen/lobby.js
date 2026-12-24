import { h, render } from '../dom.js';
import qrcode from '../../vendor/qrcode.mjs';

function qrSvg(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let path = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `-3 -3 ${n + 6} ${n + 6}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', path);
  p.setAttribute('fill', '#0b1a1e');
  svg.append(p);
  return svg;
}

export function lobbyView({ app, room, game, footer, practice, settings: previous, start }) {
  const joinUrl = new URL('join/', location.origin + location.pathname);
  const link = new URL(joinUrl);
  link.searchParams.set('room', room.code);
  if (new URLSearchParams(location.search).has('emu')) link.searchParams.set('emu', '');
  const settings = Object.fromEntries((game.settings ?? []).map((s) => [s.key, previous?.[s.key] ?? s.initial]));

  const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);
  const note = practice
    ? 'Practice mode: real phones can’t join yet. Click the QR code to add a pretend phone in a new tab.'
    : isLocal && 'Phones can’t open “localhost”. Open this page at your computer’s network address instead (serve.py prints it).';

  // Clicking the QR code opens a test phone on this computer.
  let testers = 0;
  const openTester = () => {
    const url = new URL(link);
    url.searchParams.set('p', Date.now().toString(36) + testers++);
    window.open(url, '_blank', 'noopener');
  };

  const roster = h('div', { class: game.teams ? 'roster teams' : 'roster' });
  const options = h('div', { class: 'settings' });
  const go = h('div', { class: 'go' });
  render(app,
    h('div', { class: 'lobby' },
      h('section', { class: 'join' },
        h('button', { class: 'qr', onclick: openTester, 'data-key': 'qr', title: 'Open a test phone in a new tab', 'aria-label': `QR code to join room ${room.code}. Click to open a test phone.` }, qrSvg(link.href)),
        h('p', { class: 'join-code' }, h('span', {}, 'Room '), h('strong', {}, room.code)),
        h('p', { class: 'join-url' }, joinUrl.host + joinUrl.pathname.replace(/\/$/, '')),
        note && h('p', { class: 'note' }, note)),
      h('section', { class: 'lobby-main' },
        h('header', {}, h('h1', {}, game.title), h('p', { class: 'kind' }, game.kind), h('ol', { class: 'rules' }, game.rules.map((rule) => h('li', {}, rule)))),
        roster, options, go)),
    footer);

  const chip = (player, fresh) => h('li', { class: `name${fresh.includes(player.uid) ? ' pop' : ''}${player.online ? '' : ' away'}` },
    h('button', { 'data-key': `name-${player.uid}`, title: `Remove ${player.name}`, onclick: () => room.remove(player.uid) }, player.name));

  const nudge = () => go.querySelector('p').animate([{ transform: 'translateX(0)' }, { transform: 'translateX(1.2rem)' }, { transform: 'translateX(0)' }], { duration: 160, iterations: 2 });
  function whoPlays() {
    const names = room.list().map((p) => p.name);
    if (game.section === 'two' && names.length > 2) return `${names[0]} and ${names[1]} play, the others watch. Click a name to remove it.`;
    return `${names.length} players are in`;
  }

  function drawRoster(fresh = []) {
    const everyone = room.list({ offline: true });
    if (game.teams) {
      const loose = everyone.filter((p) => !p.team);
      render(roster,
        ['A', 'B'].map((team) => h('div', { class: `team team-${team}` },
          h('h2', {}, `Team ${team}`),
          h('ul', {}, everyone.filter((p) => p.team === team).map((p) => chip(p, fresh))))),
        loose.length > 0 && h('div', { class: 'loose' }, h('h2', {}, 'Picking a team'), h('ul', {}, loose.map((p) => chip(p, fresh)))));
    } else {
      render(roster, h('ul', {}, everyone.map((p) => chip(p, fresh))));
    }
    const missing = game.ready(room.list());
    render(go,
      h('button', { class: 'button start', 'data-key': 'start', 'data-autofocus': true, 'aria-disabled': String(!!missing), onclick: () => (missing ? nudge() : start(settings)) }, 'Start game'),
      h('p', { role: 'status' }, missing ?? whoPlays()));
    if (document.activeElement === document.body) go.querySelector('button').focus();
  }

  function slider(s) {
    const value = h('output', {}, String(settings[s.key]));
    const input = h('input', { type: 'range', min: s.range[0], max: s.range[1], value: settings[s.key], 'aria-label': s.label, 'data-key': s.key, oninput() {
      settings[s.key] = Number(input.value);
      value.textContent = input.value;
      if (game.summary) options.querySelector('.summary').textContent = game.summary(settings);
    } });
    return h('div', { class: 'slider' }, input, value);
  }

  function drawOptions() {
    render(options, (game.settings ?? []).map((s) => h('div', { class: 'setting', role: 'group', 'aria-label': s.label },
      h('span', {}, s.label),
      s.range ? slider(s) : h('div', { class: 'choices' }, s.options.map(([value, label]) => h('button', {
        'data-key': `${s.key}-${value}`, 'aria-pressed': String(settings[s.key] === value),
        onclick: () => { settings[s.key] = value; drawOptions(); },
      }, label))))),
    game.summary && h('p', { class: 'summary', role: 'status' }, game.summary(settings)));
  }

  drawOptions();
  drawRoster();
  return { playersChanged: drawRoster };
}
