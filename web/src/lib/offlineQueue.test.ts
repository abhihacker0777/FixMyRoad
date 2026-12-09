import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { countQueuedComplaints, flushComplaintQueue, queueComplaint } from './offlineQueue';

const store = new Map<number, unknown>();
let nextId = 1;

vi.mock('idb', () => ({
  openDB: vi.fn(async () => ({
    add: async (_store: string, val: unknown) => {
      const id = nextId++;
      store.set(id, val);
      return id;
    },
    count: async () => store.size,
    delete: async (_store: string, key: number) => {
      store.delete(key);
    },
    close: vi.fn(),
    transaction: () => ({
      store: {
        getAllKeys: async () => Array.from(store.keys()),
        getAll: async () => Array.from(store.values())
      },
      done: Promise.resolve()
    })
  }))
}));

describe('offlineQueue (idb)', () => {
  beforeEach(() => {
    store.clear();
    nextId = 1;
    vi.stubGlobal('indexedDB', {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('queues offline drafts and flushes them when online', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 201 }))
    );

    await queueComplaint({
      category: 'POTHOLE',
      severity: 'HIGH',
      address: 'Offline Street 12',
      description: 'Deep pothole saved while offline.',
      latitude: 28.61,
      longitude: 77.2,
      photoPath: ''
    });

    expect(await countQueuedComplaints()).toBe(1);
    const flushed = await flushComplaintQueue();
    expect(flushed).toBe(1);
    expect(await countQueuedComplaints()).toBe(0);
  });
});
