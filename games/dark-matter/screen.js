import { h, render } from '../../js/dom.js';
import { drawDeck } from './words.js';

const UNDO = 5000;        // how long a foul can be taken back; play goes on meanwhile
const DEAF = 1200;        // after a foul, ignore a second buzz that was meant for the same slip
const GRACE = 400;        // a tap at 0.1 s left still has to travel
const GIVER_WAIT = 6000;  // how long to wait for a clue-giver who dropped out
const other = (team) => (team === 'A' ? 'B' : 'A');

export function start({ room, net, app, settings, saved, save, sound, again, menu }) {
  // Everything about the game. Only this screen has all of it.
  const g = saved ?? {
    phase: 'ready', // ready -> play <-> foul -> ready ... -> over
    team: 'A', turn: 1, turns: settings.turns * 2, score: { A: 0, B: 0 },
    giver: null, gave: {}, deck: [], cardId: Math.floor(Math.random() * 1e9), card: null, // ids differ between games
    endsAt: 0, results: [], lastTeam: null, foul: null,
  };
  if (g.phase === 'foul') Object.assign(g, { phase: 'play', foul: null, endsAt: net.now() + g.left }); // saved by an older version
  let giverGoneSince = 0;
  let lastSecond = null;
  let flash = null; // which score just changed

  const name = (uid) => room.players[uid]?.name ?? 'Someone';

  function commit() {
    const { phase, team, turn, turns, score, giver, cardId, endsAt, results, foul } = g;
    const secrets = {};
    if (phase === 'play') {
      // The card goes to the clue-giver and the opposing team, never to the guessers.
      for (const p of room.list({ offline: true })) {
        if (p.uid === giver || p.team === other(team)) secrets[p.uid] = { cardId, ...g.card };
      }
    }
    room.publish({ phase, team, turn, turns, score, giver, giverName: giver && name(giver), cardId, endsAt, results, foul }, secrets).catch(console.warn);
    save(g);
    draw();
  }

  // Whoever has given the fewest clues goes next.
  function pickGiver(skipUid) {
    const team = room.list({ team: g.team });
    const pool = team.filter((p) => p.uid !== skipUid);
    const next = (pool.length ? pool : team).sort((a, b) => (g.gave[a.uid] ?? 0) - (g.gave[b.uid] ?? 0) || a.joinedAt - b.joinedAt)[0];
    g.giver = next?.uid ?? null;
    giverGoneSince = 0;
  }

  function nextCard() {
    if (!g.deck.length) g.deck = drawDeck(settings.pack);
    g.card = g.deck.pop();
    g.cardId++;
  }

  function beginTurn() {
    if (g.phase !== 'ready' || !g.giver) return;
    g.gave[g.giver] = (g.gave[g.giver] ?? 0) + 1;
    g.phase = 'play';
    g.results = [];
    g.endsAt = net.now() + settings.seconds * 1000;
    nextCard();
    sound('start');
    commit();
  }

  function settle(kind) {
    g.results.push({ word: g.card.word, kind });
    if (kind === 'right') { g.score[g.team]++; flash = g.team; }
    if (kind === 'foul') { g.score[other(g.team)]++; flash = other(g.team); }
    nextCard();
  }

  function endTurn() {
    g.results.push({ word: g.card.word, kind: 'late' });
    g.card = null;
    g.foul = null;
    g.lastTeam = g.team;
    sound('end');
    // A tie goes to one more turn each.
    if (g.turn >= g.turns && g.score.A === g.score.B) g.turns += 2;
    if (g.turn >= g.turns) {
      g.phase = 'over';
      setTimeout(() => sound('win'), 700);
    } else {
      g.phase = 'ready';
      g.turn++;
      g.team = other(g.team);
      pickGiver();
    }
    commit();
  }

  // A buzz counts at once: the point, a new card, and the clock never stops.
  function callFoul(uid) {
    g.foul = { id: g.cardId, by: uid, name: name(uid), at: net.now(), index: g.results.length };
    settle('foul');
    sound('foul');
    showFoul();
    commit();
  }

  function undoFoul() {
    if (g.phase !== 'play' || !g.foul) return;
    g.score[other(g.team)]--;
    g.results[g.foul.index].kind = 'skip';
    g.foul = null;
    burst?.remove();
    commit();
  }

  function action({ uid, type, value }) {
    const isGiver = uid === g.giver;
    if (type === 'begin' && isGiver) return beginTurn();
    if (type === 'takeback' && uid === g.foul?.by && value === g.foul.id) return undoFoul();
    if (value !== g.cardId || g.phase !== 'play') return; // about a card that is already gone
    const sinceFoul = net.now() - (g.foul?.at ?? 0);
    if (sinceFoul < 400) return; // nobody has read the new card yet
    if (type === 'right' && isGiver) { settle('right'); sound('good'); commit(); }
    if (type === 'skip' && isGiver) { settle('skip'); sound('skip'); commit(); }
    if (type === 'buzz' && sinceFoul > DEAF && room.players[uid].team === other(g.team)) callFoul(uid);
  }

  function tick() {
    const now = net.now();
    if (g.phase === 'play') {
      if (g.foul && now > g.foul.at + UNDO) { g.foul = null; commit(); }
      const left = g.endsAt - now;
      const second = Math.ceil(left / 1000);
      if (second !== lastSecond && second <= 10 && second > 0) sound('tick');
      lastSecond = second;
      if (left < -GRACE) endTurn();
    } else if (g.phase === 'ready') {
      if (room.players[g.giver]?.online) giverGoneSince = 0;
      else {
        giverGoneSince ||= now;
        if (!g.giver || now - giverGoneSince > GIVER_WAIT) {
          const before = g.giver;
          pickGiver();
          if (g.giver !== before) commit();
        }
      }
    }
  }

  // ---------- drawing ----------

  const RING = 2 * Math.PI * 46;
  let stopRing = 0;

  function ring() {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'dm-ring');
    for (const cls of ['track', 'glow', 'arc']) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('class', cls);
      c.setAttribute('cx', 50); c.setAttribute('cy', 50); c.setAttribute('r', 46);
      if (cls !== 'track') c.setAttribute('stroke-dasharray', RING);
      svg.append(c);
    }
    const number = h('span', { class: 'dm-seconds', role: 'timer' });
    const box = h('div', { class: 'dm-clock' }, svg, number);
    const arcs = svg.querySelectorAll('.glow, .arc');
    cancelAnimationFrame(stopRing);
    const paint = () => {
      const left = Math.max(0, g.phase === 'play' ? g.endsAt - net.now() : settings.seconds * 1000);
      number.textContent = Math.ceil(left / 1000);
      arcs.forEach((arc) => arc.setAttribute('stroke-dashoffset', RING * (1 - Math.min(1, left / (settings.seconds * 1000)))));
      box.classList.toggle('low', g.phase === 'play' && left <= 10_000);
      if (g.phase === 'play') stopRing = requestAnimationFrame(paint);
    };
    paint();
    return box;
  }

  const side = (team) => h('section', { class: `dm-side team-${team}${g.phase !== 'over' && g.team === team ? ' active' : ''}` },
    h('h2', {}, `Team ${team}`),
    h('p', { class: `dm-score${flash === team ? ' pop' : ''}` }, String(g.score[team])),
    h('ul', {}, room.list({ team, offline: true }).map((p) => h('li', { class: [p.online ? '' : 'away', p.uid === g.giver && g.phase !== 'over' ? 'giver' : ''].join(' ') }, p.name))));

  const MARK = { right: ['✓', 'Guessed'], skip: ['→', 'Skipped'], foul: ['✕', 'Foul'], late: ['…', 'Time ran out'] };
  const wordList = () => h('ul', { class: 'dm-words' }, g.results.map((r) => h('li', { class: r.kind }, h('span', { title: MARK[r.kind][1] }, MARK[r.kind][0]), ' ', r.word)));

  function centre() {
    if (g.phase === 'over') {
      const winner = g.score.A > g.score.B ? 'A' : 'B';
      return [
        h('h1', { class: `dm-headline team-${winner}` }, `Team ${winner} wins!`),
        wordList(),
        h('div', { class: 'row' },
          h('button', { class: 'button', 'data-key': 'again', 'data-autofocus': true, onclick: again }, 'Play again'),
          h('button', { class: 'button quiet', 'data-key': 'menu', onclick: menu }, 'Other games')),
      ];
    }
    if (g.phase === 'ready') {
      return [
        h('p', { class: 'dm-turn' }, g.turn > settings.turns * 2 ? 'It’s a tie! One more turn each' : `Turn ${g.turn} of ${g.turns}`),
        g.giver
          ? h('h1', { class: `dm-headline team-${g.team}` }, `${name(g.giver)} gives clues`)
          : h('h1', { class: 'dm-headline' }, `Waiting for Team ${g.team} to come back`),
        g.giver && h('p', { class: 'dm-sub' }, `Team ${g.team} guesses. Team ${other(g.team)} listens for fouls.`),
        g.results.length > 0 && h('div', { class: 'dm-recap' }, h('h3', {}, `Team ${g.lastTeam}’s last turn`), wordList()),
        h('div', { class: 'row' },
          h('button', { class: 'button', 'data-key': 'begin', 'data-autofocus': true, disabled: !g.giver, onclick: beginTurn }, 'Start turn'),
          h('button', { class: 'button quiet', 'data-key': 'swap', disabled: room.list({ team: g.team }).length < 2, onclick: () => { pickGiver(g.giver); commit(); } }, 'Different clue-giver')),
      ];
    }
    return [
      ring(),
      h('p', { class: 'dm-sub' }, `${name(g.giver)} is giving clues to `, h('strong', { class: `team-${g.team}` }, `Team ${g.team}`)),
      !room.players[g.giver]?.online && h('p', { class: 'dm-warning' }, `${name(g.giver)}’s phone dropped out. Waiting for it to reconnect.`),
      wordList(),
      g.foul && h('button', { class: 'button quiet dm-undo', 'data-key': 'undo', onclick: undoFoul }, 'Not a foul? Undo'),
    ];
  }

  // Slams over the page for a moment. It sits outside the page, so redrawing
  // does not cut it short, and clicks go straight through it.
  let burst = null;
  function showFoul() {
    burst?.remove();
    const mine = burst = h('div', { class: 'dm-foul', role: 'alert' },
      h('p', { class: 'dm-foul-word' }, 'Foul!'),
      h('p', { class: 'dm-foul-by' }, `${g.foul.name} buzzed. 1 point to Team ${other(g.team)}`));
    document.body.append(mine);
    setTimeout(() => mine.remove(), 1000);
  }

  function draw() {
    render(app, h('div', { class: `dm dm-${g.phase}` },
      side('A'), h('section', { class: 'dm-centre' }, centre()), side('B')));
    flash = null;
  }

  if (!g.giver) pickGiver();
  commit();
  const timer = setInterval(tick, 100);

  return {
    action,
    playersChanged: commit,
    replaced(from, to) {
      if (g.giver === from) g.giver = to;
      if (g.foul?.by === from) g.foul.by = to;
      g.gave[to] = g.gave[from] ?? 0;
      commit();
    },
    destroy() { clearInterval(timer); cancelAnimationFrame(stopRing); burst?.remove(); },
  };
}
