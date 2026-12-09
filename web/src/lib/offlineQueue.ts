import { openDB, type IDBPDatabase } from 'idb';
import type { ComplaintInput } from './complaints';

const DB_NAME = 'fixmyroad-offline';
const STORE = 'complaints';

function openQueue(): Promise<IDBPDatabase> {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { autoIncrement: true });
      }
    }
  });
}

export async function queueComplaint(input: ComplaintInput): Promise<void> {
  const db = await openQueue();
  await db.add(STORE, { input, queuedAt: new Date().toISOString() });
  db.close();
}

export async function countQueuedComplaints(): Promise<number> {
  if (typeof indexedDB === 'undefined') return 0;
  const db = await openQueue();
  const count = await db.count(STORE);
  db.close();
  return count;
}

export async function flushComplaintQueue(): Promise<number> {
  if (!navigator.onLine || typeof indexedDB === 'undefined') return 0;
  const db = await openQueue();
  const tx = db.transaction(STORE, 'readonly');
  const keys = await tx.store.getAllKeys();
  const values = (await tx.store.getAll()) as Array<{ input: ComplaintInput }>;
  await tx.done;

  let flushed = 0;
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]!;
    const entry = values[i];
    if (!entry) continue;
    const response = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(entry.input)
    });
    if (response.ok) {
      await db.delete(STORE, key);
      flushed += 1;
    }
  }
  db.close();
  return flushed;
}
