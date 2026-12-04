import { syncEventEmitter } from '@/lib/eventEmitter';

const globalForCache = globalThis;

if (!globalForCache.__cantinaServerCache) {
  globalForCache.__cantinaServerCache = {
    winesActive: null,    // { data, jsonString, timestamp }
    winesArchived: null,  // { data, jsonString, timestamp }
    metadata: null,       // { jsonString, timestamp }
    listenerAttached: false,
  };
}

const store = globalForCache.__cantinaServerCache;
const DEFAULT_TTL_MS = 60 * 1000; // 60s safety TTL (invalidated immediately on writes)

export function invalidateAllCaches() {
  store.winesActive = null;
  store.winesArchived = null;
  store.metadata = null;
}

if (!store.listenerAttached) {
  syncEventEmitter.on('db_update', () => {
    invalidateAllCaches();
  });
  store.listenerAttached = true;
}

export function getWinesCache(archived) {
  const entry = archived ? store.winesArchived : store.winesActive;
  if (!entry) return null;
  if (Date.now() - entry.timestamp > DEFAULT_TTL_MS) {
    if (archived) store.winesArchived = null;
    else store.winesActive = null;
    return null;
  }
  return entry;
}

export function setWinesCache(archived, data) {
  const entry = {
    data,
    jsonString: JSON.stringify(data),
    timestamp: Date.now(),
  };
  if (archived) store.winesArchived = entry;
  else store.winesActive = entry;
  return entry;
}

export function getMetadataCache() {
  const entry = store.metadata;
  if (!entry) return null;
  if (Date.now() - entry.timestamp > DEFAULT_TTL_MS) {
    store.metadata = null;
    return null;
  }
  return entry;
}

export function setMetadataCache(data) {
  const entry = {
    jsonString: JSON.stringify(data),
    timestamp: Date.now(),
  };
  store.metadata = entry;
  return entry;
}
