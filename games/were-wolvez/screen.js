import { h, render } from '../../js/dom.js';
import { clock } from '../../js/clock.js';
import { shuffle } from '../../js/deck.js';
import { swapId } from '../../js/screen/room.js';
import { ROLES } from './roles.js';

const wolfCount = (n) => (n <= 6 ? 1 : n <= 11 ? 2 : n <= 15 ? 3 : 4);
const NIGHT_MIN = 8000;   // so a quick night doesn't give anyone away
const NIGHT_MAX = 60000;
const VOTE_MAX = 45000;
const READ = 14000;       // how long news stays up before moving on by itself

export function start({ room, net, app, settings, saved, save, sound, again, menu }) {
  const g = saved ?? deal();
  let nightBegan = net.now();

  function deal() {
    const people = room.list();
    const roles = [...Array(wolfCount(people.length)).fill('wolf'), 'seer', 'doctor'];
    while (roles.length < people.length) roles.push('villager');
    shuffle(roles);
    return {
      phase: 'roles', // roles -> night -> dawn -> day -> vote (-> runoff vote) -> verdict -> night ... -> over
      night: 0, round: 0, players: people.map((p, i) => ({ uid: p.uid, name: p.name, role: roles[i], alive: true })),
      seenRole: {}, picks: {}, visions: [], lastSaved: null, votes: {}, runoff: null, dead: null, tally: null, endsAt: 0, winner: null,
    };
  }

  const find = (uid) => g.players.find((p) => p.uid === uid);
  const living = () => g.players.filter((p) => p.alive);
  const here = (p) => room.players[p.uid]?.online;
  const wolves = () => living().filter((p) => p.role === 'wolf');

  function commit() {
    const open = g.phase === 'over';
    const { night, phase, endsAt, winner, dead, tally, round } = g;
    const state = {
      phase, night, round, endsAt, winner, dead, tally, runoff: g.runoff,
      players: g.players.map(({ uid, name, alive, role }) => ({ uid, name, alive, role: open || !alive ? role : '' })),
      chosen: living().filter((p) => (phase === 'night' ? g.picks : phase === 'roles' ? g.seenRole : g.votes)[p.uid]).length,
    };
    const secrets = {};
    for (const p of g.players) {
      secrets[p.uid] = {
        role: p.role, pick: phase === 'night' ? g.picks[p.uid] : phase === 'vote' ? g.votes[p.uid] : null,
        ...(p.role === 'wolf' && { mates: g.players.filter((q) => q.role === 'wolf' && q !== p).map((q) => ({ uid: q.uid, name: q.name, pick: phase === 'night' && q.alive ? g.picks[q.uid] : null })) }),
        ...(p.role === 'seer' && { visions: g.visions }),
        ...(p.role === 'doctor' && { lastSaved: g.lastSaved }),
      };
    }
    room.publish(state, secrets).catch(console.warn);
    save(g);
    draw();
  }

  function enter(phase, ms) { g.phase = phase; g.endsAt = net.now() + ms; commit(); }

  function toNight() {
    g.night++; g.picks = {}; g.dead = null; g.tally = null; g.runoff = null;
    nightBegan = net.now();
    sound('skip');
    enter('night', NIGHT_MAX);
  }

  function endNight() {
    // Wolves should agree. If time ran out first, their most common choice counts.
    const bites = shuffle(wolves().map((p) => g.picks[p.uid]).filter(Boolean));
    const count = (uid) => bites.filter((b) => b === uid).length;
    const victim = bites.sort((a, b) => count(b) - count(a))[0] ?? null;
    const doctor = living().find((p) => p.role === 'doctor');
    const saved = doctor ? g.picks[doctor.uid] ?? null : null;
    g.lastSaved = saved;
    g.dead = victim && victim !== saved ? victim : null;
    if (g.dead) find(g.dead).alive = false;
    sound(g.dead ? 'foul' : 'good');
    if (!finished()) enter('dawn', READ);
  }

  function toVote(runoff = null) {
    g.votes = {}; g.runoff = runoff; g.round++;
    sound('start');
    enter('vote', VOTE_MAX);
  }

  function endVote() {
    const counts = {};
    for (const p of living()) { const v = g.votes[p.uid]; if (v) counts[v] = (counts[v] ?? 0) + 1; }
    const nobody = counts.none ?? 0;
    const ranked = Object.entries(counts).filter(([uid]) => uid !== 'none').sort((a, b) => b[1] - a[1]);
    g.tally = living().map((p) => ({ from: p.name, to: !g.votes[p.uid] ? 'no vote' : g.votes[p.uid] === 'none' ? 'nobody' : find(g.votes[p.uid]).name }));
    const [top, second] = ranked;
    let out = null;
    if (g.runoff) { // the runoff only needs the most votes
      if (top && top[1] > nobody && top[1] !== second?.[1]) out = top[0];
    } else if (top && top[1] > living().length / 2) out = top[0];
    else if (ranked.length > 1 && nobody <= living().length / 2) {
      // Nobody has more than half: vote again between the leaders.
      const bar = top[1] === second[1] ? top[1] : second[1];
      return toVote(ranked.filter(([, n]) => n >= bar).map(([uid]) => uid));
    }
    g.dead = out;
    if (out) find(out).alive = false;
    sound(out ? 'end' : 'skip');
    if (!finished()) enter('verdict', READ);
  }

  function finished() {
    const w = wolves().length;
    const winner = !w ? 'village' : w >= living().length - w ? 'wolves' : null;
    if (!winner) return false;
    g.winner = winner;
    g.phase = 'over';
    sound('win');
    commit();
    return true;
  }

  function next() {
    if (g.phase === 'roles') toNight();
    else if (g.phase === 'night') endNight();
    else if (g.phase === 'dawn') enter('day', settings.minutes * 60000);
    else if (g.phase === 'day') toVote();
    else if (g.phase === 'vote') endVote();
    else if (g.phase === 'verdict') toNight();
  }

  function action({ uid, type, value }) {
    const p = find(uid);
    if (!p?.alive) return;
    const [when, target] = String(value).split('|');
    if (type === 'seen' && g.phase === 'roles') {
      g.seenRole[uid] = true;
      if (living().filter(here).every((q) => g.seenRole[q.uid])) toNight(); else commit();
    }
    if (type === 'pick' && g.phase === 'night' && Number(when) === g.night) {
      const t = find(target);
      if (!t?.alive) return;
      if (p.role === 'wolf' && t.role === 'wolf') return;
      if (p.role === 'doctor' && target === g.lastSaved) return;
      if (p.role === 'seer') {
        if (g.picks[uid] || target === uid) return; // one look a night
        g.visions.push({ uid: target, name: t.name, wolf: t.role === 'wolf' });
      }
      g.picks[uid] = target;
      commit();
    }
    if (type === 'vote' && g.phase === 'vote' && Number(when) === g.round) {
      if (target !== 'none' && (!find(target)?.alive || (g.runoff && !g.runoff.includes(target)))) return;
      g.votes[uid] = target;
      commit();
    }
  }

  function tick() {
    const now = net.now();
    if (g.phase === 'night') {
      const all = living().filter(here).every((p) => g.picks[p.uid]);
      const bites = new Set(wolves().filter(here).map((p) => g.picks[p.uid]));
      if ((all && bites.size === 1 && now - nightBegan > NIGHT_MIN) || now > g.endsAt) endNight();
    } else if (g.phase === 'vote') {
      if (now > g.endsAt || living().filter(here).every((p) => g.votes[p.uid])) endVote();
    } else if (['dawn', 'day', 'verdict'].includes(g.phase) && now > g.endsAt) next();
  }

  // ---------- drawing ----------

  const button = (text) => h('button', { class: 'button', 'data-key': 'next', 'data-autofocus': true, onclick: next }, text);
  const village = () => h('ul', { class: 'ww-village' }, g.players.map((p) => h('li', { class: `${p.alive ? '' : 'dead'} ${p.uid === g.dead ? 'fresh' : ''} ${here(p) ? '' : 'away'} ${g.phase === 'over' ? `role-${p.role}` : ''}` },
    h('strong', {}, p.name), (!p.alive || g.phase === 'over') && h('span', {}, ROLES[p.role].name))));

  function scene() {
    const total = living().length;
    const dead = g.dead && find(g.dead);
    switch (g.phase) {
      case 'roles': {
        const w = wolves().length;
        return [h('h1', {}, 'Check your role'), h('p', { class: 'lead' }, `Your phone shows who you are. Keep it secret. ${w === 1 ? 'One wolf hides' : `${w} wolves hide`} among you, with one seer and one doctor.`), h('p', {}, `${Object.keys(g.seenRole).length} of ${total} are ready`), button('Begin the night')];
      }
      case 'night': return [h('h1', {}, `Night ${g.night} falls`), h('p', { class: 'lead' }, 'Everyone is quiet and looks at their own phone. The wolves choose a victim, the seer looks into one heart, the doctor guards one bed.'),
        h('p', {}, `${living().filter((p) => g.picks[p.uid]).length} of ${total} have chosen`), clock(g.endsAt, net.now), h('button', { class: 'button quiet', 'data-key': 'next', onclick: next }, 'End the night')];
      case 'dawn': return [h('h1', {}, dead ? `${dead.name} did not survive the night` : 'Everyone wakes up alive'), h('p', { class: 'lead' }, dead ? `${dead.name} was ${ROLES[dead.role].a}.` : 'Either the wolves went hungry or the doctor chose well.'), button('Start the discussion')];
      case 'day': return [h('h1', {}, 'Who is the wolf?'), h('p', { class: 'lead' }, 'Talk it over. Accuse, defend, bluff.'), clock(g.endsAt, net.now), button('Vote now')];
      case 'vote': return [h('h1', {}, g.runoff ? 'No majority: vote again' : 'Vote on your phones'), h('p', { class: 'lead' }, g.runoff ? `Between ${g.runoff.map((uid) => find(uid).name).join(' and ')}. Most votes is out.` : 'More than half the village must agree.'),
        h('p', {}, `${living().filter((p) => g.votes[p.uid]).length} of ${total} have voted`), clock(g.endsAt, net.now), h('button', { class: 'button quiet', 'data-key': 'next', onclick: next }, 'Close the vote')];
      case 'verdict': return [h('h1', {}, dead ? `${dead.name} is voted out` : 'Nobody is voted out'), dead && h('p', { class: 'lead' }, `${dead.name} was ${ROLES[dead.role].a}.`), votes(), button('Night falls')];
      default: return [h('h1', {}, g.winner === 'wolves' ? 'The wolves win!' : 'The village wins!'), h('p', { class: 'lead' }, g.winner === 'wolves' ? 'There are no longer enough villagers to stop them.' : 'Every wolf has been found.'), g.tally && votes(),
        h('div', { class: 'row' }, h('button', { class: 'button', 'data-key': 'again', 'data-autofocus': true, onclick: again }, 'Play again'), h('button', { class: 'button quiet', 'data-key': 'menu', onclick: menu }, 'Other games'))];
    }
  }
  const votes = () => h('ul', { class: 'ww-votes' }, g.tally.map((v) => h('li', {}, v.from, ' → ', h('strong', {}, v.to))));

  function draw() {
    const dark = ['roles', 'night'].includes(g.phase) || (g.phase === 'over' && g.winner === 'wolves');
    render(app, h('div', { class: `ww ${dark ? 'ww-dark' : 'ww-light'}` }, h('div', { class: 'ww-orb', 'aria-hidden': 'true' }),
      h('section', { class: 'stage' }, scene()), village()));
  }

  commit();
  const timer = setInterval(tick, 200);
  return {
    action,
    playersChanged: () => draw(),
    replaced(from, to) { swapId(g, from, to); commit(); },
    destroy: () => clearInterval(timer),
  };
}
