/* Local storage on the phone (IndexedDB). Everything is saved here first, so the app
   works with no internet. Items not yet sent to Google Sheets have synced = 0. */

const DB_NAME = 'snu-farm-records';
const DB_VERSION = 1;
let _db = null;

function dbOpen() {
  if (_db) return Promise.resolve(_db);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('items')) {
        const s = db.createObjectStore('items', { keyPath: 'id' });
        s.createIndex('kind', 'kind');
        s.createIndex('synced', 'synced');
      }
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
    };
    req.onsuccess = () => { _db = req.result; resolve(_db); };
    req.onerror = () => reject(req.error);
  });
}

function _tx(store, mode, fn) {
  return dbOpen().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    let result;
    Promise.resolve(fn(s, r => { result = r; })).catch(reject);
    t.oncomplete = () => resolve(result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  }));
}

function _reqAll(source, query) {
  return new Promise((resolve, reject) => {
    const r = source.getAll(query);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

const DB = {
  all(kind) {
    return _tx('items', 'readonly', (s, set) => _reqAll(s.index('kind'), kind).then(set));
  },
  get(id) {
    return _tx('items', 'readonly', (s, set) => { const r = s.get(id); r.onsuccess = () => set(r.result); });
  },
  put(item) {
    return _tx('items', 'readwrite', s => { s.put(item); });
  },
  putMany(items) {
    return _tx('items', 'readwrite', s => { items.forEach(i => s.put(i)); });
  },
  del(id) {
    return _tx('items', 'readwrite', s => { s.delete(id); });
  },
  unsynced() {
    return _tx('items', 'readonly', (s, set) => _reqAll(s.index('synced'), 0).then(set));
  },
  everything() {
    return _tx('items', 'readonly', (s, set) => _reqAll(s).then(set));
  },
  clearAll() {
    return _tx('items', 'readwrite', s => { s.clear(); }).then(() => _tx('meta', 'readwrite', s => { s.clear(); }));
  },
  metaGet(key, fallback) {
    return _tx('meta', 'readonly', (s, set) => {
      const r = s.get(key);
      r.onsuccess = () => set(r.result ? r.result.value : fallback);
    });
  },
  metaSet(key, value) {
    return _tx('meta', 'readwrite', s => { s.put({ key, value }); });
  }
};

function uid(prefix) {
  const rnd = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  return (prefix || 'r') + '_' + rnd.replace(/-/g, '').slice(0, 16);
}
