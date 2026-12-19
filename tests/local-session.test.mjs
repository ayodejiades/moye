import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { task } from "../lib/first-pack.ts";

// M02/performance: the pilot keeps one database connection per page. These tests use an
// in-memory stand-in for IndexedDB (no fake-indexeddb package is installed).

function makeFactory() {
  const databases = new Map(); // name -> { version, stores: Map<store, Map<key, value>> }
  const state = { opens: 0, failNextOpen: false, lastDb: null };
  const factory = {
    state,
    open(name, version) {
      state.opens++;
      const request = { result: undefined, error: null, onsuccess: null, onerror: null, onblocked: null, onupgradeneeded: null };
      setTimeout(() => {
        if (state.failNextOpen) {
          state.failNextOpen = false;
          request.error = Error("open failed");
          request.onerror?.();
          return;
        }
        let entry = databases.get(name);
        if (!entry) {
          entry = { version: 0, stores: new Map() };
          databases.set(name, entry);
        }
        const upgrading = entry.version < version;
        const db = makeDatabase(entry);
        request.result = db;
        state.lastDb = db;
        if (upgrading) {
          entry.version = version;
          request.onupgradeneeded?.();
        }
        request.onsuccess?.();
      }, 0);
      return request;
    },
  };
  return factory;
}

function makeDatabase(entry) {
  return {
    closed: false,
    onversionchange: null,
    createObjectStore(name) {
      if (!entry.stores.has(name)) entry.stores.set(name, new Map());
      return {};
    },
    close() {
      this.closed = true;
    },
    transaction(names, mode) {
      if (this.closed) throw Error("InvalidStateError: connection is closed");
      return makeTransaction(entry, names, mode);
    },
  };
}

function makeTransaction(entry, names, mode) {
  const tx = { mode, error: null, oncomplete: null, onabort: null, aborted: false, finished: false, pending: 0 };
  const request = (work) => {
    const r = { result: undefined, onsuccess: null, onerror: null };
    tx.pending++;
    setTimeout(() => {
      tx.pending--;
      if (tx.aborted) return check();
      r.result = work();
      r.onsuccess?.();
      check();
    }, 0);
    return r;
  };
  const check = () => {
    if (!tx.aborted && tx.pending === 0 && !tx.finished) {
      tx.finished = true;
      setTimeout(() => tx.oncomplete?.(), 0);
    }
  };
  tx.objectStore = (name) => {
    const data = entry.stores.get(name);
    return {
      get: (key) => request(() => data.get(JSON.stringify(key))),
      put: (value, key) => request(() => data.set(JSON.stringify(key), structuredClone(value))),
    };
  };
  tx.abort = () => {
    tx.aborted = true;
    setTimeout(() => tx.onabort?.(), 0);
  };
  setTimeout(check, 0);
  return tx;
}

const { localSessionWith, openPilotDatabase, forgetPilotConnection } = await import("../lib/local-session.ts");

beforeEach(() => forgetPilotConnection());

async function answerCorrectly(factory, slot, expected) {
  const current = await localSessionWith(factory, slot);
  return localSessionWith(factory, slot, { expected, choice: task(current).correct, day: "2026-12-19" });
}

test("[perf] six answers on one page open the database once", async () => {
  const factory = makeFactory();
  let snapshot = await localSessionWith(factory, "Football");
  for (let i = 0; i < 6; i++) {
    snapshot = await answerCorrectly(factory, "Football", snapshot.sequence);
  }
  assert.equal(snapshot.sequence, 6);
  assert.equal(factory.state.opens, 1, "one connection is reused for every read and write");
});

test("[perf] answers are persisted and read back from the same connection", async () => {
  const factory = makeFactory();
  const first = await answerCorrectly(factory, "Rocket", 0);
  const again = await localSessionWith(factory, "Rocket");
  assert.deepEqual(again, first);
  assert.equal(factory.state.opens, 1);
});

test("[M02] a stale answer is refused and the saved progress is unchanged", async () => {
  const factory = makeFactory();
  const saved = await answerCorrectly(factory, "Bee", 0);
  await assert.rejects(
    localSessionWith(factory, "Bee", { expected: 0, choice: task(saved).correct, day: "2026-12-19" }),
    /Progress changed in another tab/,
  );
  assert.deepEqual(await localSessionWith(factory, "Bee"), saved);
});

test("[M02] a closed connection is dropped and the next call opens again", async () => {
  const factory = makeFactory();
  await localSessionWith(factory, "Dinosaur");
  assert.equal(factory.state.opens, 1);
  factory.state.lastDb.onversionchange?.();
  assert.equal(factory.state.lastDb.closed, true);
  await localSessionWith(factory, "Dinosaur");
  assert.equal(factory.state.opens, 2);
});

test("[M02] a failed open is not remembered, so a later call can succeed", async () => {
  const factory = makeFactory();
  factory.state.failNextOpen = true;
  await assert.rejects(localSessionWith(factory, "Football"), /open failed/);
  const snapshot = await localSessionWith(factory, "Football");
  assert.equal(snapshot.sequence, 0);
  assert.equal(factory.state.opens, 2);
});

test("[perf] concurrent first calls share one open", async () => {
  const factory = makeFactory();
  const dbs = await Promise.all([openPilotDatabase(factory), openPilotDatabase(factory)]);
  assert.equal(dbs[0], dbs[1]);
});
