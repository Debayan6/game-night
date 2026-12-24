// Practice mode: the "database" lives in localStorage, shared by the tabs of
// this browser. It copies Firebase's habits (null deletes, empties vanish).
//
// Each write is one entry, `path -> value`, so another tab sees all of it or
// none, and tabs saving at once can't undo each other. Reading lays the entries
// over each other, parents first, so a later write to a child wins.

const PREFIX = 'gamenight.practice/';
const STAMP = { '.sv': 'timestamp' };

const parts = (path) => path.split('/').filter(Boolean);
const at = (tree, path) => parts(path).reduce((node, key) => node?.[key], tree) ?? null;
const paths = () => Object.keys(localStorage).filter((key) => key.startsWith(PREFIX)).map((key) => key.slice(PREFIX.length));

function clean(value) {
  if (value?.['.sv'] === 'timestamp') return Date.now();
  if (value === undefined || value === null) return null;
  if (typeof value !== 'object') return value;
  const entries = Object.entries(value).map(([k, v]) => [k, clean(v)]).filter(([, v]) => v !== null);
  if (!entries.length) return null;
  return Array.isArray(value) ? entries.map(([, v]) => v) : Object.fromEntries(entries);
}

function put(node, keys, value) {
  const [key, ...rest] = keys;
  const next = rest.length ? put(node[key] ?? {}, rest, value) : value;
  if (next === null || (typeof next === 'object' && !Object.keys(next).length)) delete node[key];
  else node[key] = next;
  return node;
}

function read() {
  const tree = {};
  for (const path of paths().sort((a, b) => parts(a).length - parts(b).length)) {
    put(tree, parts(path), JSON.parse(localStorage.getItem(PREFIX + path) ?? 'null'));
  }
  return tree;
}

function write(path, value) {
  const all = paths();
  // Deleting part of something saved as a whole needs a note that it is gone.
  const covered = all.some((other) => path.startsWith(`${other}/`));
  if (value === null && !covered) localStorage.removeItem(PREFIX + path);
  else localStorage.setItem(PREFIX + path, JSON.stringify(value));
  for (const other of all) if (other.startsWith(`${path}/`)) localStorage.removeItem(PREFIX + other);
}

export function connectLocal(profile) {
  const channel = new BroadcastChannel(PREFIX);
  const watchers = new Set();
  const refresh = () => { const tree = read(); for (const w of [...watchers]) w(tree); };
  channel.onmessage = refresh;
  // The message can overtake the data it announces; this event comes with the data.
  addEventListener('storage', (event) => { if (event.key?.startsWith(PREFIX)) refresh(); });

  let counter = 0;
  const update = async (changes) => {
    for (const [path, value] of Object.entries(changes)) write(path, clean(value));
    channel.postMessage('changed');
    queueMicrotask(refresh);
  };
  const watch = (fn) => {
    watchers.add(fn);
    queueMicrotask(() => watchers.has(fn) && fn(read()));
    return () => watchers.delete(fn);
  };

  return {
    uid: `practice-${profile}`,
    STAMP,
    now: () => Date.now(),
    get: async (path) => at(read(), path),
    on(path, cb) {
      let last;
      return watch((tree) => {
        const value = at(tree, path);
        const json = JSON.stringify(value, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
        if (json !== last) { last = json; cb(value); }
      });
    },
    onAdd(path, cb) {
      const seen = new Set();
      return watch((tree) => {
        for (const [key, value] of Object.entries(at(tree, path) ?? {}).sort(([a], [b]) => (a < b ? -1 : 1))) {
          if (!seen.has(key)) { seen.add(key); cb(key, value); }
        }
      });
    },
    update,
    push: (path, value) => update({
      [`${path}/${Date.now().toString(36)}-${String(counter++).padStart(4, '0')}-${profile}`]: value,
    }),
    onConnection: (cb) => { cb(true); return () => {}; },
    presence(path) {
      const parent = path.split('/').slice(0, -1).join('/');
      const mark = (value) => { if (at(read(), parent)) update({ [path]: value }); };
      const show = () => mark(true);
      const hide = () => mark(false);
      mark(true);
      addEventListener('pageshow', show);
      addEventListener('pagehide', hide);
      return () => { removeEventListener('pageshow', show); removeEventListener('pagehide', hide); };
    },
    async oldestRoom() {
      const [entry] = Object.entries(at(read(), 'roomIndex') ?? {}).sort((a, b) => a[1] - b[1]);
      return entry ? { code: entry[0], createdAt: entry[1] } : null;
    },
  };
}
