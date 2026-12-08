export function createQueryCache(ttlMs = 2 * 60 * 1000) {
  const store = new Map();

  return {
    get(key) {
      const entry = store.get(key);
      if (!entry) return null;

      // Expire old entries automatically
      if (Date.now() - entry.timestamp > ttlMs) {
        store.delete(key);
        return null;
      }

      return entry.value;
    },

    set(key, value) {
      store.set(key, {
        value,
        timestamp: Date.now(),
      });
    },

    clear() {
      store.clear();
    },
  };
}