interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

type CacheStore = Map<string, CacheEntry<unknown>>;

function getStore(): CacheStore {
  const globalWithCache = globalThis as typeof globalThis & {
    __goldDashboardCache?: CacheStore;
  };

  if (!globalWithCache.__goldDashboardCache) {
    globalWithCache.__goldDashboardCache = new Map<string, CacheEntry<unknown>>();
  }

  return globalWithCache.__goldDashboardCache;
}

export async function getOrSetCache<T>(
  key: string,
  ttlMs: number,
  loader: () => Promise<T>
): Promise<T> {
  const store = getStore();
  const cached = store.get(key) as CacheEntry<T> | undefined;

  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const value = await loader();
  store.set(key, {
    expiresAt: Date.now() + ttlMs,
    value
  });

  return value;
}
