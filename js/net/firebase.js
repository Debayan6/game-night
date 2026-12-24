const CDN = 'https://www.gstatic.com/firebasejs/13.5.1';

export async function connectFirebase(config, profile, emulator) {
  const [{ initializeApp }, auth, db] = await Promise.all([
    import(`${CDN}/firebase-app.js`),
    import(`${CDN}/firebase-auth.js`),
    import(`${CDN}/firebase-database.js`),
  ]);

  const app = initializeApp(
    emulator
      ? { apiKey: 'demo', projectId: 'demo-gamenight', databaseURL: 'https://demo-gamenight-default-rtdb.firebaseio.com' }
      : config,
    profile, // sign-ins are stored per app name
  );
  const authn = auth.getAuth(app);
  const database = db.getDatabase(app);
  if (emulator) {
    auth.connectAuthEmulator(authn, 'http://127.0.0.1:9099', { disableWarnings: true });
    db.connectDatabaseEmulator(database, '127.0.0.1', 9000);
  }

  // Anonymous sign-in gives each device a stable id without any account.
  await authn.authStateReady();
  const user = authn.currentUser ?? (await auth.signInAnonymously(authn)).user;

  let offset = 0;
  db.onValue(db.ref(database, '.info/serverTimeOffset'), (s) => { offset = s.val() ?? 0; });

  const ref = (path) => db.ref(database, path);
  const warn = (path) => (error) => console.warn(`Lost access to ${path}:`, error.message);
  // Firebase rejects undefined, so drop those keys.
  const clean = (value) => (value === undefined ? null : JSON.parse(JSON.stringify(value)));

  return {
    uid: user.uid,
    STAMP: db.serverTimestamp(),
    now: () => Date.now() + offset,
    get: async (path) => (await db.get(ref(path))).val(),
    on: (path, cb) => db.onValue(ref(path), (s) => cb(s.val()), warn(path)),
    onAdd: (path, cb) => db.onChildAdded(ref(path), (s) => cb(s.key, s.val()), warn(path)),
    update: (changes) => db.update(ref('/'), Object.fromEntries(
      Object.entries(changes).map(([path, value]) => [path, clean(value)]),
    )),
    push: (path, value) => db.set(db.push(ref(path)), clean(value)),
    onConnection: (cb) => db.onValue(ref('.info/connected'), (s) => cb(!!s.val())),
    presence(path) {
      const target = ref(path);
      const off = db.onValue(ref('.info/connected'), async (s) => {
        if (!s.val()) return;
        try {
          await db.onDisconnect(target).set(false);
          await db.set(target, true);
        } catch { /* the room closed or we were removed */ }
      });
      return () => { off(); db.onDisconnect(target).cancel().catch(() => {}); };
    },
    async oldestRoom() {
      const snap = await db.get(db.query(ref('roomIndex'), db.orderByValue(), db.limitToFirst(1)));
      const [entry] = Object.entries(snap.val() ?? {});
      return entry ? { code: entry[0], createdAt: entry[1] } : null;
    },
  };
}
