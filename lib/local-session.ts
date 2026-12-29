import { answer, initial, revive, type Picture, type Snapshot } from "./first-pack";

// First steps is a separate local pilot data set. It never consumes a legacy
// profile by name. One transaction writes an answer and its resume position.
//
// One database connection is opened per page and reused. Opening a new connection
// for every answer waited on the previous write in the browser (measured tail up to 358 ms).
const DB_NAME = "moye-first-steps";

type Factory = Pick<IDBFactory, "open">;
let connection: Promise<IDBDatabase> | null = null;

/** The shared connection. A blocked, failed or closed connection is dropped so the next call opens again. */
export function openPilotDatabase(factory: Factory): Promise<IDBDatabase> {
  if (connection) return connection;
  const pending = new Promise<IDBDatabase>((resolve, reject) => {
    let blocked = false;
    const open = factory.open(DB_NAME, 1);
    open.onblocked = () => {
      blocked = true;
      connection = null;
      reject(Error("Close the other tab and try again."));
    };
    open.onerror = () => {
      connection = null;
      reject(open.error);
    };
    open.onupgradeneeded = () => {
      open.result.createObjectStore("progress");
      open.result.createObjectStore("recent");
    };
    open.onsuccess = () => {
      const db = open.result;
      if (blocked) {
        db.close();
        return;
      }
      db.onversionchange = () => {
        db.close();
        connection = null;
      };
      resolve(db);
    };
  });
  connection = pending;
  return pending;
}

/** Closes and forgets the shared connection. Used by tests and when a page must release the database. */
export function forgetPilotConnection(): void {
  connection?.then((db) => db.close()).catch(() => undefined);
  connection = null;
}

/** Reads the picture's progress, or writes one answer with its history in one transaction. */
export async function localSessionWith(factory: Factory, slot: Picture, input?: { expected: number; choice: string; day: string }): Promise<Snapshot> {
  const db = await openPilotDatabase(factory);
  return new Promise<Snapshot>((resolve, reject) => {
    let value: Snapshot;
    let reason: unknown;
    let tx: IDBTransaction;
    try {
      tx = db.transaction(["progress", "recent"], input ? "readwrite" : "readonly");
    } catch (error) {
      connection = null;
      reject(error);
      return;
    }
    tx.oncomplete = () => resolve(value);
    tx.onabort = () => reject(reason ?? tx.error ?? Error("Save interrupted"));
    const store = tx.objectStore("progress");
    const read = store.get(slot);
    read.onsuccess = () => {
      try {
        value = read.result === undefined ? initial(slot) : revive(read.result);
        if (value.slot !== slot) throw Error("Wrong profile");
        if (!input) return;
        if (value.sequence !== input.expected) throw Error("Progress changed in another tab. Reopen this picture.");
        const previous = value;
        value = answer(previous, input.choice, input.day);
        store.put(value, slot);
        // Bounded history for this demonstration only. No outbox and no cloud copy.
        tx.objectStore("recent").put(
          {
            v: value.version,
            sequence: value.sequence,
            day: input.day,
            item: previous.index,
            skill: previous.at.skill,
            choice: input.choice,
            assisted: previous.needsHelp,
            correct: !value.needsHelp,
          },
          [slot, value.sequence % 256],
        );
      } catch (error) {
        reason = error;
        tx.abort();
      }
    };
  });
}

export function localSession(slot: Picture, input?: { expected: number; choice: string; day: string }): Promise<Snapshot> {
  return localSessionWith(indexedDB, slot, input);
}
