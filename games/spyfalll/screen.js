import { h, render } from '../../js/dom.js';
import { clock, showTime } from '../../js/clock.js';
import { drawFresh, shuffle } from '../../js/deck.js';
import { swapId } from '../../js/screen/room.js';
import { places } from './places.js';

const VOTE_MAX = 30000;

export function start({ room, net, app, settings, saved, save, sound, again, menu }) {
  const g = saved ?? { round: 0, score: {}, names: {}, spy: null };
  const name = (uid) => room.players[uid]?.name ?? g.names[uid] ?? 'Someone';
  const here = (uid) => room.players[uid]?.online;

  function newRound() {
    const order = room.list().map((p) => p.uid);
    const [place] = drawFresh('spyfalll', places, 1, (p) => p.name);
    const spy = order[Math.floor(Math.random() * order.length)];
    const dealer = order.includes(g.spy) ? g.spy : order[Math.floor(Math.random() * order.length)]; // last round's spy starts
    const jobs = [...shuffle([...place.jobs]), ...shuffle([...place.jobs])]; // repeats only once all are used
    Object.assign(g, {
      phase: 'play', // play <-> vote; when time is up: final <-> vote; then reveal, and at the end over
      round: g.round + 1, order, place: place.name, spy, dealer, jobs: Object.fromEntries(order.map((uid, i) => [uid, jobs[i]])),
      asker: dealer, askedBy: null, endsAt: net.now() + settings.minutes * 60000, left: 0, used: {}, final: -1, trial: null, result: null,
    });
    for (const uid of order) { g.names[uid] = name(uid); g.score[uid] ??= 0; }
    sound('start');
    commit();
  }

  function commit() {
    const { phase, round, order, asker, askedBy, endsAt, left, used, trial, result, score, names } = g;
    const open = phase === 'reveal' || phase === 'over';
    const state = { phase, round, rounds: settings.rounds, order, asker, askedBy, endsAt, left, used, trial, result, score, names, accuser: phase === 'final' ? accuser() : null, ...(open && { place: g.place, spy: g.spy }) };
    const secrets = open ? {} : Object.fromEntries(order.map((uid) => [uid, uid === g.spy ? { spy: true } : { place: g.place, job: g.jobs[uid] }]));
    room.publish(state, secrets).catch(console.warn);
    save(g);
    draw();
  }

  // When time is up everyone accuses once, starting with the dealer.
  const accuser = () => g.order[(g.order.indexOf(g.dealer) + g.final) % g.order.length];
  function nextAccuser() {
    g.final++;
    while (g.final < g.order.length && !here(accuser())) g.final++;
    if (g.final >= g.order.length) return reveal({ winner: 'spy', why: 'time' });
    g.phase = 'final';
    commit();
  }

  function accuse(by, suspect) {
    if (by === suspect || !g.order.includes(suspect)) return;
    if (g.phase === 'play') {
      if (g.used[by]) return;
      g.used[by] = true;
      g.left = Math.max(1000, g.endsAt - net.now());
    } else if (g.phase !== 'final' || by !== accuser()) return;
    g.trial = { by, suspect, votes: { [by]: 'yes' }, until: net.now() + VOTE_MAX, final: g.phase === 'final' };
    g.phase = 'vote';
    sound('foul');
    if (!judge()) commit();
  }

  // Everyone except the suspect must agree.
  function judge(timeUp = false) {
    const { suspect, votes, by, final } = g.trial;
    const jury = g.order.filter((uid) => uid !== suspect && (here(uid) || votes[uid]));
    const failed = timeUp || jury.some((uid) => votes[uid] === 'no');
    if (!failed && jury.some((uid) => !votes[uid])) return false;
    g.trial = null;
    if (!failed) reveal(suspect === g.spy ? { winner: 'others', why: 'caught', by, suspect } : { winner: 'spy', why: 'wrong', by, suspect });
    else if (final) { sound('skip'); nextAccuser(); }
    else { sound('skip'); g.phase = 'play'; g.endsAt = net.now() + g.left; commit(); }
    return true;
  }

  function reveal(result) {
    const others = g.order.filter((uid) => uid !== g.spy);
    if (result.winner === 'spy') g.score[g.spy] += result.why === 'time' ? 2 : 4;
    else for (const uid of others) g.score[uid] += uid === result.by ? 2 : 1;
    g.result = result;
    g.phase = 'reveal';
    sound('win');
    commit();
  }

  function next() {
    if (g.phase !== 'reveal') return;
    if (g.round >= settings.rounds) { g.phase = 'over'; commit(); } else newRound();
  }

  function skip() {
    if (g.phase === 'final') return nextAccuser();
    const i = g.order.indexOf(g.asker);
    const turn = [...g.order.slice(i + 1), ...g.order.slice(0, i)].find(here);
    if (g.phase !== 'play' || !turn) return;
    g.askedBy = null;
    g.asker = turn;
    commit();
  }

  function action({ uid, type, value }) {
    if (!g.order.includes(uid)) return;
    if (type === 'ask' && g.phase === 'play' && uid === g.asker && value !== uid && value !== g.askedBy && g.order.includes(value)) {
      g.askedBy = uid; g.asker = value; commit();
    }
    if (type === 'accuse') accuse(uid, value);
    if (type === 'vote' && g.phase === 'vote' && uid !== g.trial.suspect && uid !== g.trial.by && ['yes', 'no'].includes(value)) {
      g.trial.votes[uid] = value;
      if (!judge()) commit();
    }
    if (type === 'guess' && g.phase === 'play' && uid === g.spy) reveal({ winner: value === g.place ? 'spy' : 'others', why: 'guess', guess: String(value).slice(0, 40) });
  }

  function tick() {
    const now = net.now();
    if (g.phase === 'play' && now > g.endsAt) { sound('end'); g.final = -1; nextAccuser(); }
    if (g.phase === 'vote' && now > g.trial.until) judge(true);
  }

  // ---------- drawing ----------

  function story() {
    const { why, winner, by, suspect, guess } = g.result;
    if (why === 'time') return `Time ran out and nobody caught ${name(g.spy)}.`;
    if (why === 'caught') return `${name(by)} led the vote against ${name(suspect)}, and was right.`;
    if (why === 'wrong') return `You voted out ${name(suspect)}, who was innocent.`;
    return `${name(g.spy)} guessed “${guess}”${winner === 'spy' ? ', and that was it.' : '. Wrong place!'}`;
  }
  const board = () => h('ol', { class: 'sf-score' }, Object.entries(g.score).sort((a, b) => b[1] - a[1]).map(([uid, n]) => h('li', { class: g.phase === 'reveal' && uid === g.spy ? 'spy' : '' }, h('strong', {}, String(n)), ' ', name(uid))));

  function scene() {
    const skipButton = (text) => h('button', { class: 'button quiet', 'data-key': 'skip', onclick: skip }, text);
    switch (g.phase) {
      case 'play': return [h('p', {}, `Round ${g.round} of ${settings.rounds}`), clock(g.endsAt, net.now), h('h1', {}, `${name(g.asker)} asks a question`),
        h('p', { class: 'lead' }, g.askedBy ? `Anyone except ${name(g.askedBy)}. ` : 'Pick who to ask on your phone. ', 'Whoever answers asks next.'), !here(g.asker) && skipButton('Skip them')];
      case 'vote': return [h('p', {}, g.trial.final ? 'Time is up' : `Clock stopped at ${showTime(g.left)}`), h('h1', {}, `${name(g.trial.by)} accuses ${name(g.trial.suspect)}`), h('p', { class: 'lead' }, 'Everyone else must agree, or the game goes on.'),
        h('p', {}, `${Object.keys(g.trial.votes).length} of ${g.order.filter((uid) => uid !== g.trial.suspect).length} have voted`), clock(g.trial.until, net.now)];
      case 'final': return [h('p', {}, 'Time is up'), h('h1', {}, `${name(accuser())} must accuse someone`), h('p', { class: 'lead' }, 'Everyone gets one accusation. If no vote is unanimous, the spy escapes.'), skipButton('Skip them')];
      case 'reveal': return [h('h1', {}, g.result.winner === 'spy' ? `${name(g.spy)} the spy wins!` : `${name(g.spy)} was the spy!`), h('p', { class: 'lead' }, story(), ' The place was ', h('strong', {}, g.place), '.'), board(),
        h('button', { class: 'button', 'data-key': 'next', 'data-autofocus': true, onclick: next }, g.round >= settings.rounds ? 'Final scores' : 'Next round')];
      default: {
        const best = Math.max(...Object.values(g.score));
        const top = Object.keys(g.score).filter((uid) => g.score[uid] === best).map(name);
        return [h('h1', {}, top.length === 1 ? `${top[0]} wins!` : `${top.slice(0, -1).join(', ')} and ${top.at(-1)} share the win!`), board(),
          h('div', { class: 'row' }, h('button', { class: 'button', 'data-key': 'again', 'data-autofocus': true, onclick: again }, 'Play again'), h('button', { class: 'button quiet', 'data-key': 'menu', onclick: menu }, 'Other games'))];
      }
    }
  }

  function draw() {
    const asking = ['play', 'vote', 'final'].includes(g.phase);
    render(app, h('div', { class: 'sf' }, h('section', { class: 'stage' }, scene()),
      asking && h('ul', { class: 'sf-places', 'aria-label': 'Possible places' }, places.map((p) => h('li', {}, p.name)))));
  }

  if (!saved) newRound(); else commit();
  const timer = setInterval(tick, 200);
  return {
    action,
    playersChanged() { if (g.phase === 'vote' && judge()) return; draw(); },
    replaced(from, to) { swapId(g, from, to); commit(); },
    destroy: () => clearInterval(timer),
  };
}
