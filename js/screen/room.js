// The big screen's side of a room. The screen is the referee: phones only send
// button presses, and everything they show is written by this class.
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so no accidental words
const LIFETIME = 12 * 60 * 60 * 1000;

const randomCode = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => LETTERS[n % LETTERS.length]).join('');

async function sweepExpired(net) {
  try {
    for (let i = 0; i < 20; i++) {
      const oldest = await net.oldestRoom();
      if (!oldest || oldest.createdAt > net.now() - LIFETIME - 60_000) return;
      await net.update({ [`rooms/${oldest.code}`]: null, [`roomIndex/${oldest.code}`]: null });
    }
  } catch (error) { console.warn('Could not tidy old rooms:', error.message); }
}

// The same person came back on another browser: move everything a game knows
// about the old id to the new one, in place.
export function swapId(game, from, to) {
  Object.assign(game, JSON.parse(JSON.stringify(game).replaceAll(JSON.stringify(from), JSON.stringify(to))));
}

export class HostRoom {
  static async create(net) {
    sweepExpired(net);
    let lastError;
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = randomCode();
      try {
        if (await net.get(`rooms/${code}/meta`)) continue;
        await net.update({
          [`rooms/${code}/meta`]: { host: net.uid, createdAt: net.STAMP, status: 'menu', online: true },
          [`roomIndex/${code}`]: net.STAMP,
        });
        return new HostRoom(net, code);
      } catch (error) { lastError = error; }
    }
    throw lastError ?? new Error('No free room code found');
  }

  // After a reload of the big screen. Returns null if the room is gone.
  static async resume(net, code) {
    const meta = await net.get(`rooms/${code}/meta`);
    if (meta?.host !== net.uid || meta.createdAt < net.now() - LIFETIME) return null;
    return new HostRoom(net, code);
  }

  players = {};
  onPlayers = () => {};   // (players, joinedIds)
  onAction = () => {};    // ({ uid, type, value })
  onReplaced = () => {};  // (oldUid, newUid): same person, new browser

  constructor(net, code) {
    this.net = net;
    this.code = code;
    this.path = `rooms/${code}`;
    let known = null;
    this.stops = [
      net.presence(`${this.path}/meta/online`),
      net.on(`${this.path}/players`, (value) => {
        const players = value ?? {};
        const joined = known ? Object.keys(players).filter((uid) => !known.has(uid)) : [];
        known = new Set(Object.keys(players));
        this.players = players;
        joined.forEach((uid) => this.#settleName(uid));
        this.onPlayers(players, joined);
      }),
      net.onAdd(`${this.path}/actions`, (id, action) => {
        net.update({ [`${this.path}/actions/${id}`]: null });
        if (this.players[action.uid]) this.onAction(action);
      }),
    ];
  }

  // Two people called Sam: the second becomes "Sam 2". If the first Sam is
  // offline it is the same person on a new browser, who takes over their place.
  #settleName(uid) {
    const me = this.players[uid];
    const same = (name) => Object.keys(this.players)
      .find((other) => other !== uid && this.players[other].name.toLowerCase() === name.toLowerCase());
    const twin = same(me.name);
    if (!twin) return;
    if (!this.players[twin].online) {
      const team = me.team ?? this.players[twin].team ?? null;
      this.net.update({ [`${this.path}/players/${twin}`]: null, [`${this.path}/players/${uid}/team`]: team });
      this.onReplaced(twin, uid);
      return;
    }
    let n = 2;
    while (same(`${me.name.slice(0, 13)} ${n}`)) n++;
    this.net.update({ [`${this.path}/players/${uid}/name`]: `${me.name.slice(0, 13)} ${n}` });
  }

  // Players in joining order, optionally only one team, online only by default.
  list({ team, offline = false } = {}) {
    return Object.entries(this.players)
      .map(([uid, p]) => ({ uid, ...p }))
      .filter((p) => (offline || p.online) && (!team || p.team === team))
      .sort((a, b) => a.joinedAt - b.joinedAt);
  }

  setStage(status, game = null) {
    return this.net.update({
      [`${this.path}/meta/status`]: status,
      [`${this.path}/meta/game`]: game,
      ...(status === 'playing' ? {} : { [`${this.path}/state`]: null, [`${this.path}/private`]: null }),
    });
  }

  // Public state and everyone's secrets change together, in one write.
  publish(state, secrets = {}) {
    return this.net.update({ [`${this.path}/state`]: state, [`${this.path}/private`]: secrets });
  }

  remove(uid) { return this.net.update({ [`${this.path}/players/${uid}`]: null }); }

  async close() {
    this.stops.forEach((stop) => stop());
    await this.net.update({ [this.path]: null, [`roomIndex/${this.code}`]: null });
  }
}
