/* Sync with the Google Sheet (through the Google Apps Script web app in backend/Code.gs).
   No DOM code here: the service worker also uses this file for background sync. */

const DEFAULT_SETTINGS = {
  syncUrl: (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.syncUrl) || '',
  token: '',          // login session from the server
  username: '',
  user: '',           // display name, e.g. "Amina Hassan"
  role: '',           // 'intern' | 'supervisor'
  main: false,        // main supervisor: the only one who manages logins
  expires: '',        // last day this login works (YYYY-MM-DD); '' = no end
  leader: false,      // intern leader: may plan and assign tasks like a supervisor
  photo: '',          // own profile photo (small data URL)
  // Farm settings: set by the supervisor, sent to every phone with each sync.
  greenhouses: ['Greenhouse A', 'Greenhouse B'],
  emitters: 864,      // emitters per greenhouse (6 rows × 2 drip lines × 72)
  flow: 1.56,         // mean measured emitter discharge, L/h (SNU drip paper, 2026)
  remindMin: 10,
  lat: 2.0387, lon: 45.2906, place: 'SNU greenhouses, Mogadishu',   // where the weather comes from (set by the supervisor)
  kcStages: { sowing: 0.4, veg: 0.6, flower: 0.85, fruit: 1.0 },   // Kc per crop stage (days 0–9, 10–29, 30–44, 45+)
  ghLoc: { 'Greenhouse A': { lat: 2.038694, lon: 45.290583 }, 'Greenhouse B': { lat: 2.038639, lon: 45.290667 } },  // entrance GPS
  // Crop water need = ET₀ (outside) × Kc (cucumber, by days after sowing) × inside/outside factor × area.
  area: 240,          // planted floor area per greenhouse, m² (30 m × 8 m as built)
  ghFactor: 0.7,      // greenhouse ET₀ ÷ outside ET₀ (shade, less wind) — adjust with experience
  sowing: {},         // { 'Greenhouse A': 'YYYY-MM-DD' } sowing / transplanting date of the current crop
  notify: false
};

async function getSettings() {
  const s = Object.assign({}, DEFAULT_SETTINGS, await DB.metaGet('settings', null) || {});
  // The server link built into the app (js/config.js) always wins, so phones follow it if it changes.
  if (typeof APP_CONFIG !== 'undefined' && APP_CONFIG.syncUrl) s.syncUrl = APP_CONFIG.syncUrl;
  return s;
}
async function saveSettings(s) { await DB.metaSet('settings', s); }

function applyConfig(settings, config) {
  if (!config) return settings;
  ['greenhouses', 'emitters', 'flow', 'remindMin', 'lat', 'lon', 'place', 'area', 'ghFactor', 'sowing', 'ghLoc', 'kcStages'].forEach(k => { if (config[k] !== undefined) settings[k] = config[k]; });
  return settings;
}

class SyncError extends Error {
  constructor(msg, code) { super(msg); this.code = code || ''; }
}

const Sync = {
  running: false,
  BATCH: 20,

  async post(url, payload) {
    // text/plain avoids the CORS pre-flight that Apps Script cannot answer.
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });
    if (!res.ok) throw new SyncError('Server answered ' + res.status);
    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { throw new SyncError('The sync link did not return data. Check the link.'); }
    if (!data.ok) throw new SyncError(data.error || 'Refused by the server', data.code);
    return data;
  },

  /* Any logged-in action: users, saveUser, saveConfig, password, photo, logout … */
  async api(action, payload, settings) {
    const s = settings || await getSettings();
    if (!s.syncUrl) throw new SyncError('No sync link');
    return this.post(s.syncUrl, Object.assign({ action, token: s.token }, payload || {}));
  },

  async login(syncUrl, username, password) {
    return this.post(syncUrl, { action: 'login', username, password });
  },

  /* Returns {pushed, pulled} or throws (err.code 'auth' / 'disabled' = must log in again). */
  async run() {
    if (this.running) return { skipped: true };
    let settings = await getSettings();
    if (!settings.syncUrl || !settings.token) return { skipped: true, reason: 'not-logged-in' };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { skipped: true, reason: 'offline' };
    this.running = true;
    let pushed = 0, pulled = 0;
    try {
      // 1. PUSH everything not yet on the server, in small batches.
      const pending = await DB.unsynced();
      for (let i = 0; i < pending.length; i += this.BATCH) {
        const batch = pending.slice(i, i + this.BATCH);
        const data = await this.api('push', { items: batch.map(stripLocal) }, settings);
        const photoRefs = data.photos || {};
        for (const sent of batch) {
          if ((data.rejected || []).includes(sent.id)) {
            // Not allowed for this login: put back the server's version (or drop a new item).
            const srv = (data.serverItems || []).find(x => x.id === sent.id);
            if (srv) { srv.synced = 1; await DB.put(srv); } else await DB.del(sent.id);
            continue;
          }
          if (!(data.saved || []).includes(sent.id)) continue;
          const current = await DB.get(sent.id);
          if (!current) continue;
          if (photoRefs[sent.id]) current.data.photo = photoRefs[sent.id];
          // Only mark synced if nobody edited it while we were sending.
          if (current.updatedAt === sent.updatedAt) current.synced = 1;
          await DB.put(current);
          pushed++;
        }
      }
      // 2. PULL what other phones sent since our last pull (also brings the supervisor's farm settings).
      const since = await DB.metaGet('lastPull', 0);
      const data = await this.api('pull', { since }, settings);
      const toSave = [];
      for (const item of data.items || []) {
        const local = await DB.get(item.id);
        const newer = !local || Number(item.updatedAt) > Number(local.updatedAt) ||
          (local.synced === 1 && Number(item.updatedAt) >= Number(local.updatedAt)) ||
          (local.synced === 1 && (item.by !== local.by || item.owner !== local.owner));
        if (newer) { item.synced = 1; toSave.push(item); }
      }
      if (toSave.length) await DB.putMany(toSave);
      pulled = toSave.length;
      if (data.config || data.me) {
        settings = applyConfig(await getSettings(), data.config);
        if (data.me) { settings.role = data.me.role; settings.main = !!data.me.main; settings.leader = !!data.me.leader; settings.expires = data.me.expires || ''; settings.user = data.me.name || settings.user; }
        await saveSettings(settings);
      }
      if (Array.isArray(data.team)) await DB.metaSet('team', data.team);   // names for assigning tasks
      if (data.secLast !== undefined) await DB.metaSet('secLast', data.secLast);   // main supervisor: newest security event
      await DB.metaSet('lastPull', data.serverTime || Date.now());
      await DB.metaSet('lastSync', Date.now());
      await DB.metaSet('lastSyncError', '');
      return { pushed, pulled };
    } catch (e) {
      await DB.metaSet('lastSyncError', String(e.message || e));
      throw e;
    } finally {
      this.running = false;
    }
  }
};

function stripLocal(item) {
  const copy = Object.assign({}, item);
  delete copy.synced;
  // Column names for the readable tabs in the Google Sheet (not stored in the record itself).
  const t = typeof TYPE_BY_KEY !== 'undefined' && item.kind === 'record' ? TYPE_BY_KEY[item.type] : null;
  if (t) copy.meta = { typeLabel: t.label, labels: Object.fromEntries(t.fields.map(f => [f.k, f.l])) };
  return copy;
}
