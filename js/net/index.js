// One small interface over the live database, with two implementations:
// Firebase (real phones) and local (tabs in one browser, for practice mode).
//
//   net.uid                      this device's id
//   net.now()                    shared clock in ms, the same on every device
//   net.get(path)                read once
//   net.on(path, cb)             live value; returns an unsubscribe function
//   net.onAdd(path, cb)          each existing and new child as cb(key, value)
//   net.update({path: value})    atomic multi-path write; null deletes
//   net.push(path, value)        append with a time-ordered key
//   net.presence(path)           true while connected, false after a drop
//   net.onConnection(cb)         cb(true | false)
//   net.oldestRoom()             { code, createdAt } or null
//   net.STAMP                    placeholder for the server's time

import { firebaseConfig } from '../config.js';

const isLocalhost = ['localhost', '127.0.0.1'].includes(location.hostname);
const useEmulator = isLocalhost && new URLSearchParams(location.search).has('emu');

export const isPractice = !firebaseConfig.apiKey && !useEmulator;

// `profile` keeps identities apart, so several "phones" can run in one browser.
export async function connect(profile) {
  if (isPractice) {
    const { connectLocal } = await import('./local.js');
    return connectLocal(profile);
  }
  const { connectFirebase } = await import('./firebase.js');
  return connectFirebase(firebaseConfig, profile, useEmulator);
}
