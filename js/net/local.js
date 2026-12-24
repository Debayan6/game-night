// Practice mode: the "database" is one localStorage entry shared by the tabs of
// this browser. It copies Firebase's habits (null deletes, empties vanish).

const KEY = 'gamenight.practice-db';
const STAMP = { '.sv': 'timestamp' };

const read = () => JSON.parse(localStorage.getItem(KEY) ?? '{}');
const parts = (path) => path.split('/').filter(Boolean);
const at = (tree, path) => parts(path).reduce((node, key) => node?.[key], tree) ?? null;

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

export function connectLocal(profile) {
  const channel = new BroadcastChannel(KEY);
  const watchers = new Set();
  const refresh = () => { const tree = read(); for (const w of [...watchers]) w(tree); };
  channel.onmessage = refresh;

  let counter = 0;
  const update = async (changes) => {
    const tree = read();
    for (const [path, value] of Object.entries(changes)) put(tree, parts(path), clean(value));
    localStorage.setItem(KEY, JSON.stringify(tree));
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
        const json = JSON.stringify(value);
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
