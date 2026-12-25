/* SNU Greenhouse Farm Records — user interface.
   Screens: Today · Records · New record · Tasks (schedule) · Reports · Settings. */

const APP_VERSION = '1.9.0';
// Who to contact for help: shown on the login screen, in the Guide, in Settings and in login messages.
const HELP_CONTACT = { name: 'Ibrahim Jamal', role: 'Main supervisor', email: 'ibrahimjamal@snu.edu.so', phone: '+252616770844' };
const S = { settings: null, items: [], reg: null, recFilter: { type: 'all', gh: 'all', q: '' }, schedDay: null, repPeriod: 'week', repGh: 'all' };

/* ---------- small helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => ymd(new Date());
const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const num = v => (v === '' || v == null || isNaN(Number(v))) ? null : Number(v);
const fmt = (n, d = 1) => n == null ? '–' : Number(n).toLocaleString(I18N.locale, { maximumFractionDigits: d });
function niceDate(s) {
  if (!s) return '';
  const d = parseYmd(s);
  const t = today();
  if (s === t) return 'Today';
  if (s === addDays(t, -1)) return 'Yesterday';
  if (s === addDays(t, 1)) return 'Tomorrow';
  return d.toLocaleDateString(I18N.locale, { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined });
}
function toast(msg, ms = 2600) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), ms);
}
const records = () => S.items.filter(i => i.kind === 'record' && !i.deleted);
const tasks = () => S.items.filter(i => i.kind === 'task' && !i.deleted);
const dones = () => S.items.filter(i => i.kind === 'done' && !i.deleted);
const isDone = (taskId, day) => S.items.some(i => i.id === doneId(taskId, day) && !i.deleted);
const ghMatch = (itemGh, filter) => filter === 'all' || !itemGh || itemGh === 'All' || itemGh === filter;
const isSup = () => S.settings && S.settings.role === 'supervisor';
const isMain = () => isSup() && !!S.settings.main;
/* The intern leader plans and assigns tasks too (and may change only the tasks they made). */
const isLeader = () => !isSup() && !!(S.settings && S.settings.leader);
const canPlan = () => isSup() || isLeader();
const canEditTask = t => isSup() || (isLeader() && (!t || !t.owner || t.owner === S.settings.username));
const isMine = t => taskIsFor(t, S.settings.username);
const roleLabel = () => isMain() ? '⭐ Main supervisor' : isSup() ? '🔑 Supervisor' : isLeader() ? '🎖️ Intern leader' : '🧑‍🌾 Intern';
const teamName = u => ((S.team || []).find(x => x.username === u) || {}).name || u;
/* Who a task is for, in words. */
function assigneeText(t) {
  const a = t.data.assignees;
  if (!Array.isArray(a) || !a.length) return t.data.assignee || 'Everyone';
  if (a.includes('*')) return 'Everyone';
  return a.map(u => u === S.settings.username ? 'you' : teamName(u)).join(', ');
}
function avatarHtml(name, photo, cls = '') {
  if (photo) return `<img class="avatar ${cls}" src="${esc(photo)}" alt="">`;
  const ini = String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  return `<span class="avatar ${cls}" aria-hidden="true">${esc(ini || '?')}</span>`;
}
function agoText(ms) {
  if (!ms) return 'never';
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60);
  if (h < 24) return h + ' hour' + (h > 1 ? 's' : '') + ' ago';
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : d + ' days ago';
}
function activityHtml(u) {
  if (!u.lastSeen) return '<span class="act off">⚪ never used the app</span>';
  const fresh = Date.now() - u.lastSeen < (u.activeMinutes || 6) * 60000;
  return fresh ? '<span class="act on">🟢 active now</span>' : `<span class="act">⚪ last active ${esc(agoText(u.lastSeen))} <small>(${esc(new Date(u.lastSeen).toLocaleString(I18N.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))})</small></span>`;
}

/* ---------- crop water need (FAO-56 style) and VPD ---------- */
// SNU cucumber crop stages (set by the supervisor, 2026-12-22), by days after sowing.
// Each stage has its own crop coefficient Kc: sowing smallest, vegetative small, flowering medium, fruiting highest.
// Default Kc values follow FAO-56 cucumber (0.6 initial → 1.0 mid-season); the supervisor can change them in Farm settings.
const CROP_STAGES = [
  { key: 'sowing', icon: '🌱', label: 'Sowing & germination', from: 0, to: 9, kc: 0.4, water: 'smallest',
    tip: 'Keep the soil just moist: short, light watering. Too much water rots seeds and seedlings.' },
  { key: 'veg', icon: '🌿', label: 'Vegetative', from: 10, to: 29, kc: 0.6, water: 'small',
    tip: 'Roots and leaves are growing: small amounts, keep the root zone moist but not wet.' },
  { key: 'flower', icon: '🌼', label: 'Flowering', from: 30, to: 44, kc: 0.85, water: 'medium',
    tip: 'Even watering every day — dry spells now drop flowers.' },
  { key: 'fruit', icon: '🥒', label: 'Flowering & fruiting', from: 45, to: Infinity, kc: 1.0, water: 'highest',
    tip: 'Highest water need: never let the soil dry out, or fruits become bitter and bent.' }
];
const STAGE_BY_KEY = Object.fromEntries(CROP_STAGES.map(s => [s.key, s]));
function stageKc(key) { const v = Number((S.settings.kcStages || {})[key]); return v > 0 ? v : STAGE_BY_KEY[key].kc; }
function cropStage(gh, day) {
  const sow = (S.settings.sowing || {})[gh];
  if (!sow) return null;
  const das = daysBetween(sow, day);
  if (das < 0) return { das, stage: null };
  return { das, stage: CROP_STAGES.find(s => das >= s.from && das <= s.to) };
}
function cropKc(gh, day) {
  const c = cropStage(gh, day);
  if (!c) return { kc: stageKc('fruit'), stage: 'fruiting assumed (sowing date not set)', das: null, st: null };
  if (!c.stage) return { kc: 0, stage: 'not sown yet', das: c.das, st: null };
  return { kc: stageKc(c.stage.key), stage: c.stage.label.toLowerCase(), das: c.das, st: c.stage };
}
/* Fertilizer need per stage — Haifa Group crop guide, greenhouse cucumber in soil (kg/ha/day of N, P2O5, K2O; CaO, MgO).
   Their stages: establishment · vegetative→flowering · flowering→fruit set · fruit set→harvest, matched to the SNU stages. */
const FERT_STAGE = {
  sowing: { n: 1.0, p: 1.0, k: 1.0, note: 'Base fertilizer in the soil before sowing feeds the seedlings. Start light feeding after the first true leaves. Low strength only — young roots burn easily.' },
  veg:    { n: 2.0, p: 1.0, k: 2.0, note: 'Nitrogen and potassium equal (1 : 1) for leaves and roots; phosphorus for root growth.' },
  flower: { n: 2.5, p: 1.0, k: 3.5, note: 'More potassium than nitrogen (about 1 : 1.4). Magnesium all season.' },
  fruit:  { n: 3.5, p: 0, k: 4.5, ca: [2, 4], mg: [0.4, 0.6], note: 'Highest feeding: more potassium than nitrogen (about 1 : 1.3), little or no phosphorus, add calcium from fruit set to the end of harvest, magnesium all season.' }
};
const gPerGh = kgHa => Math.round(kgHa * (Number(S.settings.area) || 240) / 10);   // kg/ha → g per greenhouse
function fertNowHtml(gh, day) {
  const c = cropStage(gh, day || today());
  if (!c || !c.stage) return '';
  const f = FERT_STAGE[c.stage.key];
  return `🧪 ${c.stage.icon} ${esc(c.stage.label)} (day ${c.das}): guide ≈ N ${gPerGh(f.n)} g · P₂O₅ ${f.p ? gPerGh(f.p) + ' g' : 'little or none'} · K₂O ${gPerGh(f.k)} g${f.ca ? ` · CaO ${gPerGh(f.ca[0])}–${gPerGh(f.ca[1])} g` : ''} per greenhouse per day.`;
}
const stageHtml = k => k.st ? `${k.st.icon} <b>${esc(k.st.label)}</b> (day ${k.das}) — ${k.st.water} watering` : '';
const DRIP_EFF = 0.9;   // drip application efficiency
function waterNeed(gh, day, et0) {
  const k = cropKc(gh, day);
  const s = S.settings;
  const net = et0 * k.kc * (Number(s.ghFactor) || 0.7) * (Number(s.area) || 240);   // mm × m² = litres
  const gross = net / DRIP_EFF;
  const lph = (Number(s.emitters) || 864) * (Number(s.flow) || 1.56);
  return { k, net, gross, minutes: gross / lph * 60, lph };
}
const litresOf = r => num(r.data.litres) ?? (num(r.data.minutes) != null ? S.settings.emitters * S.settings.flow * r.data.minutes / 60 : 0);
function appliedOn(gh, day) {
  const l = records().filter(r => r.type === 'irrigation' && r.date === day && r.gh === gh);
  return { litres: l.reduce((a, r) => a + litresOf(r), 0), n: l.length };
}
function plannedMinutes(gh, day) {
  return occurrencesOn(tasks(), day).filter(t => t.data.cat === 'irrigation' && (!t.gh || t.gh === 'All' || t.gh === gh))
    .reduce((a, t) => a + (Number((t.data.prefill || {}).minutes) || 0), 0);
}
function et0For(day) {
  const r = S.items.find(i => i.id === 'wx_' + day && !i.deleted);
  return r && num(r.data.et0) != null ? num(r.data.et0) : null;
}
const svp = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3));    // kPa
const vpdKpa = (T, rh) => Math.max(0, svp(T) * (1 - rh / 100));
// Daytime guide for greenhouse cucumber (about 0.75–1.35 kPa good). A guideline: adjust with experience.
function vpdBand(v) {
  if (v < 0.4) return { icon: '🔴', word: 'very humid', cls: 'bad', tip: 'Very humid air: high risk of mildew and other leaf diseases. Open vents and side nets, do not wet the leaves, scout under the leaves.' };
  if (v < 0.75) return { icon: '🟡', word: 'humid', cls: 'warn', tip: 'Humid air: plants take up less water and nutrients; disease risk rises. Ventilate and keep air moving.' };
  if (v <= 1.35) return { icon: '🟢', word: 'good', cls: '', tip: '' };
  if (v <= 2.0) return { icon: '🟡', word: 'dry', cls: 'warn', tip: 'Dry air: plants lose water fast. Make sure irrigation runs on time; shade and ventilate at noon.' };
  return { icon: '🔴', word: 'very dry / hot', cls: 'bad', tip: 'Very dry, hot air: heat and water stress. Shade, open all vents, do not skip the noon irrigation, check for wilting.' };
}
/* Interns may change only their own records; supervisors may change everything. */
const isAuto = r => !!(TYPE_BY_KEY[r.type] || {}).auto;   // e.g. automatic weather: nobody edits it
const canEdit = r => !isAuto(r) && (isSup() || (r.owner ? r.owner === S.settings.username : r.by === S.settings.user));
const supOnly = what => `<div class="card"><h2>🔒 Supervisor only</h2><p class="muted">${esc(what)} is done by the supervisor. Ask your supervisor if something needs changing.</p><a class="btn" href="#/today">Back to Today</a></div>`;

async function reload() { S.items = await DB.everything(); S.team = await DB.metaGet('team', []); S.secLast = await DB.metaGet('secLast', 0); updateSyncPill(); updateGearBadge(); }

async function saveItem(item) {
  item.updatedAt = Date.now();
  item.synced = 0;
  if (!item.createdAt) item.createdAt = item.updatedAt;
  if (!item.by) item.by = S.settings.user;
  if (!item.owner) item.owner = S.settings.username;
  await DB.put(item);
  const i = S.items.findIndex(x => x.id === item.id);
  if (i >= 0) S.items[i] = item; else S.items.push(item);
  updateSyncPill();
  scheduleSync();
  return item;
}

/* ---------- sync ---------- */
let _syncTimer = null;
function scheduleSync(delay = 1500) {
  clearTimeout(_syncTimer);
  _syncTimer = setTimeout(() => doSync(false), delay);
}
async function doSync(manual) {
  if (!S.settings.token) return;
  if (!navigator.onLine) { if (manual) toast('No internet. Records are safe on this phone and will sync later.'); updateSyncPill(); return; }
  const pill = $('#syncPill');
  pill.textContent = '⟳ Syncing…';
  try {
    const before = JSON.stringify([S.settings.greenhouses, S.settings.emitters, S.settings.flow]);
    const r = await Sync.run();
    S.settings = await getSettings();
    await reload();
    if (manual && !r.skipped) toast(`Synced ✔  sent ${r.pushed}, received ${r.pulled}`);
    const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('form');
    if ((r.pulled || before !== JSON.stringify([S.settings.greenhouses, S.settings.emitters, S.settings.flow])) && !typing) route();
  } catch (e) {
    if (e.code === 'auth' || e.code === 'disabled') { await loginLost(e); return; }
    if ('serviceWorker' in navigator && S.reg && S.reg.sync) { try { await S.reg.sync.register('push-records'); } catch (_) {} }
    if (manual) toast(/fetch|network|load failed/i.test(e.message) ? 'No connection to the sync server. Your records are safe on this phone; they will sync later.' : 'Sync failed: ' + e.message, 5000);
  }
  updateSyncPill();
}
async function updateSyncPill() {
  const pill = $('#syncPill');
  if (!pill) return;
  const pending = S.items.filter(i => i.synced === 0).length;
  const err = await DB.metaGet('lastSyncError', '');
  pill.className = 'pill';
  if (!S.settings || !S.settings.token) { pill.textContent = pending ? `🔒 ${pending} waiting · log in` : '🔒 Not logged in'; pill.classList.add(pending ? 'pending' : 'offline'); return; }
  if (!navigator.onLine) { pill.textContent = pending ? `Offline · ${pending} waiting` : 'Offline'; pill.classList.add('offline'); return; }
  if (err && pending && /fetch|network|load failed/i.test(err)) { pill.textContent = `📶 No signal · ${pending} waiting`; pill.classList.add('offline'); return; }
  if (err && pending) { pill.textContent = `⚠ ${pending} not synced`; pill.classList.add('error'); pill.title = err; return; }
  if (pending) { pill.textContent = `⟳ ${pending} to sync`; pill.classList.add('pending'); return; }
  pill.textContent = '✔ Synced'; pill.classList.add('ok');
}

/* ---------- back / forward (installed app has no browser buttons) ---------- */
// Track our place in the app's own history to know when back/forward can go anywhere.
let _navPos = -1, _navMax = 0;
function trackNav() {
  const st = history.state;
  if (st && typeof st.pos === 'number') _navPos = st.pos;               // back / forward / re-render
  else { _navPos += 1; _navMax = _navPos; history.replaceState({ pos: _navPos }, ''); } // a new page
  if (_navPos > _navMax) _navMax = _navPos;
  const b = $('[data-action="nav-back"]'), f = $('[data-action="nav-fwd"]');
  if (b) b.disabled = _navPos === 0 && (!location.hash || location.hash === '#/today');
  if (f) f.disabled = _navPos >= _navMax;
}

/* ---------- router ---------- */
function route() {
  trackNav();
  const hash = location.hash || '#/today';
  const [path, query] = hash.slice(2).split('?');
  const parts = path.split('/');
  const params = Object.fromEntries(new URLSearchParams(query || ''));
  // Navigation depends on the role: supervisors get Reports, interns get the Guide.
  const last = $('.bottomnav a:last-child');
  if (isSup()) { last.href = '#/reports'; last.dataset.nav = 'reports'; last.innerHTML = '<span>📊</span>Reports'; }
  else { last.href = '#/help'; last.dataset.nav = 'help'; last.innerHTML = '<span>❓</span>Guide'; }
  $('.bottomnav').style.display = S.settings.token ? '' : 'none';
  $$('.bottomnav a').forEach(a => a.classList.toggle('active', a.dataset.nav === parts[0] || (parts[0] === 'budget' && a.dataset.nav === 'reports') || (parts[0] === '' && a.dataset.nav === 'today')));
  updateGearBadge();
  applyTheme();
  document.body.dataset.sec = SECTION_OF[parts[0]] || 'farm';
  const view = $('#view');
  if (!S.settings.token && !['help', 'install', 'forgot', 'learn', 'pests', 'resources'].includes(parts[0])) { document.body.dataset.sec = 'farm'; view.innerHTML = renderLogin() + footerHtml(); window.scrollTo(0, 0); return; }
  let html;
  switch (parts[0]) {
    case 'records': html = renderRecords(); break;
    case 'new': html = parts[1] ? renderForm(parts[1], null, params) : renderPicker(); break;
    case 'edit': html = renderForm(null, parts[1], params); break;
    case 'view': html = renderView(parts[1]); break;
    case 'schedule': html = renderSchedule(); break;
    case 'task': {
      const t = parts[1] && parts[1] !== 'new' ? S.items.find(i => i.id === parts[1]) : null;
      html = !canPlan() ? supOnly('Planning and changing tasks') : t && !canEditTask(t) ? supOnly('Changing a task the supervisor planned') : renderTaskForm(parts[1], params);
      break;
    }
    case 'team': html = renderTeam(); break;
    case 'template': html = isSup() ? renderTemplate() : supOnly('Loading the season plan'); break;
    case 'reports': html = isSup() ? renderReports() : supOnly('Reports and data downloads'); break;
    case 'budget': html = isSup() ? renderBudget() : supOnly('The budget'); break;
    case 'settings': html = isSup() ? renderAdmin() : renderAccount(); break;
    case 'help': html = renderHelp(); break;
    case 'install': html = renderInstall(); break;
    case 'forgot': html = renderForgot(params.k); break;
    case 'photos': html = renderPhotos(); break;
    case 'pests': html = renderPests(); break;
    case 'learn': html = renderLearn(parts[1]); break;
    case 'companies': html = renderCompanies(); break;
    case 'resources': html = renderResources(); break;
    case 'market': html = renderMarket(); break;
    default: html = renderToday();
  }
  view.innerHTML = html + footerHtml();
  if (parts[0] === 'new' && parts[1] || parts[0] === 'edit') afterFormRender();
  if (parts[0] === 'task' && $('form[data-form="task"]')) syncRepeatFields($('form[data-form="task"]'));
  if (parts[0] === 'settings' && isMain()) { loadUsers(); loadSecurity(); loadAiStatus(); }
  if (parts[0] === 'team') loadTeam();
  if ($('#wxBox')) fillWeather();
  loadPhotos();
  window.scrollTo(0, 0);
}

/* ---------- login ---------- */
function renderLogin() {
  const hasUrl = !!S.settings.syncUrl;
  const role = localStorage.getItem('loginRole') || 'intern';
  const opt = (v, icon, label) => `<label class="roleopt"><input type="radio" name="role" value="${v}" ${role === v ? 'checked' : ''}><span>${icon}<b>${label}</b></span></label>`;
  return `
  ${langSwitch()}
  <div class="welcome"><img src="icons/icon.svg" alt=""><h1>SNU Greenhouse Records</h1>
  <p class="muted">You need internet to log in the first time; after that the app works offline.</p></div>
  ${installBanner('login')}
  <form class="card" data-form="login" autocomplete="on">
    <div class="field"><label>Log in as</label><div class="roles">${opt('intern', '🧑‍🌾', 'Intern')}${opt('supervisor', '🔑', 'Supervisor')}</div></div>
    <div class="field"><label class="req" for="l_user">Username</label><input id="l_user" name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
    <div class="field"><label class="req" for="l_pw">Password</label><input id="l_pw" name="password" type="password" autocomplete="current-password" required></div>
    <button class="btn primary block" type="submit">Log in</button>
    <p style="text-align:center;margin:.6rem 0 0"><a class="btn small" href="#/forgot?k=password">Forgot password?</a> <a class="btn small" href="#/forgot?k=username">Forgot username?</a></p>
    ${hasUrl ? '' : `<div class="alert warn" style="margin-top:.6rem">This copy of the app is not connected to the team server yet. Contact the main supervisor.</div>`}
  </form>
  <p style="text-align:center"><a href="#/help">❓ How to use the app</a></p>
  ${contactHtml(true)}`;
}
async function submitLogin(form) {
  const username = form.elements.username.value.trim().toLowerCase();
  const password = form.elements.password.value;
  const chosenRole = (form.querySelector('input[name=role]:checked') || {}).value || 'intern';
  localStorage.setItem('loginRole', chosenRole);
  // The server link is built into the app (js/config.js) or comes from a setup link.
  const url = (S.settings.syncUrl || '').trim();
  if (!url) { toast(`This app is not connected to the team server yet. Contact ${HELP_CONTACT.name}, ${phoneNice(HELP_CONTACT.phone)}.`, 6000); return; }
  if (!navigator.onLine) { toast('You need internet to log in the first time.'); return; }
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'Logging in…';
  try {
    const r = await Sync.login(url, username, password);
    if (r.user.role !== chosenRole) {
      // Wrong choice: close the new session at once and say which one to pick.
      Sync.post(url, { action: 'logout', token: r.token }).catch(() => {});
      const other = r.user.role === 'supervisor' ? 'Supervisor' : 'Intern';
      toast(`This is ${r.user.role === 'supervisor' ? 'a supervisor' : 'an intern'} login. Choose "${other}" and log in again.`, 6000);
      return;
    }
    const pending = S.items.filter(i => i.synced === 0);
    if (pending.length && S.settings.username && S.settings.username !== r.user.username) {
      toast(`${pending.length} unsent record(s) from ${S.settings.user} are on this phone; they will be sent under their name.`, 5000);
    }
    if (S.settings.username !== r.user.username) await DB.metaSet('lastPull', 0);
    Object.assign(S.settings, { syncUrl: url, token: r.token, username: r.user.username, user: r.user.name, role: r.user.role, main: !!r.user.main, leader: !!r.user.leader, photo: r.user.photo || '', expires: r.user.expires || '' });
    applyConfig(S.settings, r.config);
    await saveSettings(S.settings);
    toast(`Welcome, ${r.user.name} (${r.user.main ? 'main supervisor' : r.user.leader ? 'intern leader' : r.user.role})`);
    location.hash = '#/today';
    route();
    doSync(false);
  } catch (e) {
    toast(/fetch|network|load failed/i.test(e.message) ? 'Cannot reach the server. Check the internet and the sync link.' : e.message, 5000);
  } finally {
    btn.disabled = false; btn.textContent = 'Log in';
  }
}
/* The server refused our session (logged out elsewhere, new password, or blocked). */
async function loginLost(e) {
  if (e.code === 'disabled') {
    // Blocked: remove the team's records from this phone, keep only what was not sent yet.
    for (const it of S.items) if (it.synced !== 0) await DB.del(it.id);
    await DB.metaSet('lastPull', 0);
  }
  S.settings.token = '';
  await saveSettings(S.settings);
  await reload();
  toast(e.message + (S.items.some(i => i.synced === 0) ? ' Unsent records are kept on this phone.' : ''), 6000);
  route();
}
async function logout() {
  let pending = S.items.filter(i => i.synced === 0).length;
  if (pending && navigator.onLine) { await doSync(false); pending = S.items.filter(i => i.synced === 0).length; }
  if (pending) { toast(`${pending} record(s) are not sent yet. Connect to the internet and sync before logging out, or they would be lost.`, 6000); return; }
  if (!confirm('Log out? The team records are removed from this phone (they stay safe in the Google Sheet).')) return;
  try { await Sync.api('logout', { token: S.settings.token }); } catch (_) { /* offline: the session expires by itself */ }
  const keep = { syncUrl: S.settings.syncUrl };
  await DB.clearAll();
  Object.keys(localStorage).filter(k => k.startsWith('notif_')).forEach(k => localStorage.removeItem(k));
  await saveSettings(Object.assign({}, DEFAULT_SETTINGS, keep));
  location.hash = '#/today';
  location.reload();
}

/* ---------- forgot username / password ---------- */
function renderForgot(kind) {
  const pw = kind !== 'username';
  return `
  <h1>${pw ? 'Forgot password?' : 'Forgot username?'}</h1>
  ${pw ? `
  <div class="card">
    <p><b>Interns and other supervisors:</b> only the main supervisor gives new passwords. Type your username below — the main supervisor is told at once and will send you a new password (WhatsApp or e-mail).</p>
    <p><b>Main supervisor:</b> type your username (your e-mail). A <b>6-digit code</b> is sent to that e-mail; use it below under "I have a code".</p>
    <form data-form="forgot" data-kind="password">
      <div class="field"><label class="req" for="fg_who">Username</label><input id="fg_who" name="who" type="text" autocapitalize="none" spellcheck="false" autocomplete="username" required></div>
      <button class="btn primary" type="submit">Send</button>
    </form>
    <div id="fgMsg"></div>
  </div>
  <details class="card" id="codeBox"><summary><b>🔑 I have a code (main supervisor)</b></summary>
    <form data-form="resetcode" style="margin-top:.6rem">
      <div class="field"><label class="req" for="rc_user">Username (e-mail)</label><input id="rc_user" name="username" type="text" autocapitalize="none" spellcheck="false" autocomplete="username" required></div>
      <div class="field"><label class="req" for="rc_code">6-digit code from the e-mail</label><input id="rc_code" name="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></div>
      <div class="field"><label class="req" for="rc_pw">New password (at least 8 characters)</label><input id="rc_pw" name="newPassword" type="password" autocomplete="new-password" required></div>
      <div class="field"><label class="req" for="rc_pw2">New password again</label><input id="rc_pw2" name="newPassword2" type="password" autocomplete="new-password" required></div>
      <button class="btn primary" type="submit">Save new password</button>
    </form></details>` : `
  <div class="card">
    <p><b>Usernames look like this:</b> first name + dot + the last digits of your student ID, for example <b>amina.123</b>. The main supervisor's username is their <b>e-mail address</b>. The username is also in the WhatsApp message you got with your login.</p>
    <p>Still not sure? Type your <b>student ID, phone number or e-mail</b>. If an e-mail is saved for your login, the username is sent there, and the main supervisor is told.</p>
    <form data-form="forgot" data-kind="username">
      <div class="field"><label class="req" for="fg_who">Student ID, phone or e-mail</label><input id="fg_who" name="who" type="text" autocapitalize="none" spellcheck="false" required></div>
      <button class="btn primary" type="submit">Send</button>
    </form>
    <div id="fgMsg"></div>
  </div>`}
  <p class="muted">For your safety the answer is always the same, whether the login exists or not. After ${TRIES_INFO}.</p>
  <p><a href="#/today">← Back to log in</a></p>
  ${contactHtml(true)}`;
}
const TRIES_INFO = '5 wrong passwords the login waits 5 minutes; after 5 such waits in a row it is blocked until the main supervisor unblocks it';
async function submitForgot(form) {
  const who = form.elements.who.value.trim();
  if (!who) return;
  if (!S.settings.syncUrl) { toast('This app is not connected to the team server yet.'); return; }
  if (!navigator.onLine) { toast('You need internet for this.'); return; }
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  try {
    const r = await Sync.post(S.settings.syncUrl, { action: 'forgot', kind: form.dataset.kind, who });
    $('#fgMsg').innerHTML = `<div class="alert ok" style="margin-top:.6rem">✔ ${esc(r.message)}</div>`;
    if (form.dataset.kind === 'password' && who.includes('@')) { const box = $('#codeBox'); if (box) { box.open = true; $('#rc_user').value = who; } }
  } catch (e) { toast(/fetch|network|load failed/i.test(e.message) ? 'Cannot reach the server. Check the internet.' : e.message, 5000); }
  finally { btn.disabled = false; }
}
async function submitResetCode(form) {
  const el = form.elements;
  if (el.newPassword.value !== el.newPassword2.value) { toast('The two new passwords are not the same.'); return; }
  if (el.newPassword.value.length < 8) { toast('New password: at least 8 characters.'); return; }
  try {
    await Sync.post(S.settings.syncUrl, { action: 'resetWithCode', username: el.username.value.trim().toLowerCase(), code: el.code.value.trim(), newPassword: el.newPassword.value });
    toast('New password saved ✔ — log in with it now.', 5000);
    localStorage.setItem('loginRole', 'supervisor');
    location.hash = '#/today';
  } catch (e) { toast(/fetch|network|load failed/i.test(e.message) ? 'Cannot reach the server. Check the internet.' : e.message, 5000); }
}

/* ---------- security log & AI key (main supervisor) ---------- */
async function loadSecurity() {
  const box = $('#secBox');
  if (!box) return;
  if (!navigator.onLine) { box.innerHTML = '<p class="muted">Connect to the internet to see the security log.</p>'; return; }
  try {
    const r = await Sync.api('security');
    box.innerHTML = r.log.length ? `<ul class="list seclog">${r.log.slice(0, 40).map(x => `<li class="item"><span class="ico">${secIcon(x.event)}</span>
      <div class="main"><b>${esc(x.event)}</b><small>${esc(x.name || x.username || '')}${x.username ? ' · ' + esc(x.username) : ''} · ${esc(x.time)}</small>${x.details ? `<small>${esc(x.details)}</small>` : ''}</div></li>`).join('')}</ul>
      <p class="hint">Newest first. The full list is in the "Security log" tab of the Google Sheet. You also get an e-mail for password changes by interns, requests for a new password, and blocked logins.</p>`
      : '<p class="muted">Nothing yet. Password changes, wrong-password locks and forgot-password requests will show here.</p>';
    localStorage.setItem('secSeen', String(Math.max(r.secLast || 0, Date.now())));
    S.secLast = r.secLast || 0;
    updateGearBadge();
  } catch (e) {
    if (e.code === 'auth' || e.code === 'disabled') return loginLost(e);
    box.innerHTML = `<p class="muted">Could not load: ${esc(e.message)} ${/Unknown action/.test(e.message) ? '— the Google script needs the latest version (see the update guide).' : ''}</p>`;
  }
}
function secIcon(ev) {
  return /blocked|locked/i.test(ev) ? '⛔' : /new password|reset/i.test(ev) ? '🔑' : /changed/i.test(ev) ? '🔐' : /username/i.test(ev) ? '👤' : /unblocked/i.test(ev) ? '✅' : '🛡️';
}
function updateGearBadge() {
  const gear = $('.topbar a[href="#/settings"]');
  if (!gear) return;
  const on = isMain() && Number(S.secLast || 0) > Number(localStorage.getItem('secSeen') || 0);
  gear.classList.toggle('badge', on);
  gear.title = on ? 'New security events — open ⚙️' : 'Settings';
}
async function loadAiStatus() {
  const box = $('#aiBox');
  if (!box) return;
  if (!navigator.onLine) { box.innerHTML = '<p class="muted">Connect to the internet to set up the AI helper.</p>'; return; }
  try {
    const r = await Sync.api('aiStatus');
    box.innerHTML = r.set ? `<p>✔ <b>The AI helper is on</b>${r.model ? ' (' + esc(r.model) + ')' : ''}. Used today: ${r.usedToday} of ${r.perDay}.</p>
      <div class="actions"><button class="btn small danger" data-action="ai-key-remove">Remove the key</button></div>`
      : `<p class="muted">Not set up yet.</p>`;
  } catch (e) { box.innerHTML = `<p class="muted">Could not check: ${esc(e.message)}</p>`; }
}
async function submitAiKey(form) {
  const key = form.elements.key.value.trim();
  if (!key) return;
  try { await Sync.api('aiKey', { key }); form.reset(); toast('AI helper key saved ✔'); loadAiStatus(); }
  catch (e) { toast(e.message, 6000); }
}

/* ---------- private photos (fetched from the server after login) ---------- */
const _photoCache = {};
async function loadPhotos() {
  for (const img of $$('img[data-drive]')) {
    const ref = img.dataset.drive;
    if (_photoCache[ref]) { img.src = _photoCache[ref]; continue; }
    if (!navigator.onLine) { img.alt = 'Photo — visible when online'; continue; }
    try { const r = await Sync.api('photo', { ref }); _photoCache[ref] = r.dataUrl; img.src = r.dataUrl; }
    catch (e) { img.alt = 'Photo could not be loaded'; }
  }
}
const photoTag = v => String(v).startsWith('drive:') ? `<img class="photo-prev" data-drive="${esc(v)}" alt="Loading photo…">` : `<img class="photo-prev" src="${esc(v)}" alt="Photo">`;

/* ---------- TODAY ---------- */
function activePhi(gh, day = today()) {
  return records().filter(r => r.type === 'spray' && ghMatch(r.gh, gh) && r.date <= day && r.data.phi != null && r.data.phi !== '' && addDays(r.date, Number(r.data.phi)) > day);
}
function renderToday() {
  const day = today();
  const gh = S.recFilter.gh;
  const scope = S.taskScope || (isSup() ? 'all' : 'mine');
  const allToday = occurrencesOn(tasks(), day).filter(t => ghMatch(t.gh, gh));
  const myToday = allToday.filter(isMine);
  const todays = scope === 'mine' ? myToday : allToday;
  const yday = addDays(day, -1);
  const missed = occurrencesOn(tasks(), yday).filter(t => ghMatch(t.gh, gh) && !isDone(t.id, yday) && (scope === 'all' || isMine(t)));
  const doneCount = todays.filter(t => isDone(t.id, day)).length;
  const phi = activePhi(gh);
  const openIssues = records().filter(r => r.type === 'issue' && r.data.status !== 'Fixed' && ghMatch(r.gh, gh));
  const todayRecs = records().filter(r => r.date === day && ghMatch(r.gh, gh));
  const pending = S.items.filter(i => i.synced === 0).length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  let alerts = '';
  phi.forEach(r => {
    const until = addDays(r.date, Number(r.data.phi));
    alerts += `<div class="alert bad">🛡️ <b>Do not harvest ${esc(r.gh)} before ${esc(niceDate(until))}</b> — ${esc(productName(r))} sprayed ${esc(niceDate(r.date))} (PHI ${esc(r.data.phi)} days).</div>`;
  });
  if (openIssues.length) alerts += `<a class="alert warn" style="display:block;text-decoration:none;color:inherit" href="#/records?type=issue">🔧 ${openIssues.length} open problem${openIssues.length > 1 ? 's' : ''} to fix — tap to see.</a>`;
  if (pending && !navigator.onLine) alerts += `<div class="alert info">📶 Offline: ${pending} record(s) are safe on this phone and will sync when internet returns.</div>`;
  if (S.settings.expires) {
    const left = daysBetween(day, S.settings.expires);
    if (left <= 14) alerts += `<div class="alert warn">🔑 Your app access ends ${left <= 0 ? '<b>today</b>' : `in <b>${left} day${left > 1 ? 's' : ''}</b>`} (${esc(niceDate(S.settings.expires))}). ${isMain() ? '' : `Ask the main supervisor to renew it if you still need it: ${esc(HELP_CONTACT.name)}, <a href="https://wa.me/${HELP_CONTACT.phone.replace(/\D/g, '')}" target="_blank" rel="noopener">${esc(phoneNice(HELP_CONTACT.phone))}</a>.`}</div>`;
  }
  if (!S.settings.notify && 'Notification' in window && tasks().length) alerts += `<div class="alert info row">🔔 Turn on reminders for your tasks. <span class="spacer"></span><button class="btn small" data-action="enable-notify">Turn on</button></div>`;

  const pct = todays.length ? Math.round(doneCount / todays.length * 100) : 0;
  const tool = (href, icon, label, sub) => `<a class="tool" href="${href}"><span>${icon}</span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</a>`;
  return `
  <div class="hero">
    <a href="#/settings" title="My profile">${avatarHtml(S.settings.user, S.settings.photo, 'big')}</a>
    <div class="hero-t"><h1>${greet}, ${esc((S.settings.user || '').split(' ')[0])}</h1>
    <small>${esc(new Date().toLocaleDateString(I18N.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))} · ${roleLabel()}</small></div>
    ${isSup() || isLeader() ? '<a class="btn small" href="#/team">👥 Team</a>' : ''}
  </div>
  ${ghFilter(gh, 'today')}
  <div class="glance">
    <a class="gl ${todays.length && doneCount === todays.length ? 'ok' : ''}" href="#/schedule"><span class="gi">✅</span><b>${doneCount}/${todays.length}</b><small>tasks done</small></a>
    <a class="gl" href="#/records"><span class="gi">📒</span><b>${todayRecs.length}</b><small>recorded today</small></a>
    <a class="gl ${openIssues.length ? 'bad' : 'ok'}" href="#/records?type=issue"><span class="gi">🔧</span><b>${openIssues.length}</b><small>open problems</small></a>
    <a class="gl ${phi.length ? 'bad' : 'ok'}" href="#/records?type=spray"><span class="gi">🛡️</span><b>${phi.length ? esc(niceDate(phi.map(r => addDays(r.date, Number(r.data.phi))).sort().pop()).replace(/,? \d{4}$/, '')) : 'Safe'}</b><small>${phi.length ? 'harvest from' : 'to harvest'}</small></a>
  </div>
  ${installBanner('today')}
  ${alerts}

  <section class="block" data-b="farm">
    <div class="bhead"><span>🌤️</span><h2>Today at the farm</h2></div>
    <div id="wxBox"><p class="muted">Loading the weather…</p></div>
    <div id="waterBox"></div>
  </section>

  <section class="block" data-b="tasks">
    <div class="bhead"><span>✅</span><h2>Today's tasks</h2><small class="bcount">${doneCount}/${todays.length} done</small>
      ${canPlan() ? '<a class="btn small primary" href="#/task/new">＋ Assign</a>' : ''}</div>
    ${todays.length ? `<div class="meter"><span style="width:${pct}%"></span></div>` : ''}
    <div class="filters">
      <button class="chip ${scope === 'mine' ? 'on' : ''}" data-action="task-scope" data-s="mine">👤 My tasks (${myToday.length})</button>
      <button class="chip ${scope === 'all' ? 'on' : ''}" data-action="task-scope" data-s="all">👥 Whole team (${allToday.length})</button>
    </div>
    ${todays.length ? sessionGroups(todays, day) :
      (isSup() ? `<p class="muted">No tasks today. <a href="#/task/new">Plan a task</a> or <a href="#/template">load the season plan</a>.</p>`
        : `<p class="muted">No tasks ${scope === 'mine' ? 'for you ' : ''}today. ${canPlan() ? 'Tap ＋ Assign a task to plan the team\'s work.' : 'The supervisor and the intern leader plan the tasks'} — you can still record any work with ＋.</p>`)}
    ${missed.length ? `<details class="more"><summary>⏰ Not done yesterday (${missed.length})</summary><ul class="list">${missed.map(t => taskRow(t, yday)).join('')}</ul></details>` : ''}
  </section>

  <section class="block" data-b="record">
    <div class="bhead"><span>✍️</span><h2>Record work</h2><small class="bcount">${todayRecs.length} today</small></div>
    ${tilesHtml(true)}
    <details class="more"><summary>📒 Recorded today (${todayRecs.length})</summary>
      ${todayRecs.length ? `<ul class="list">${todayRecs.sort((a, b) => b.createdAt - a.createdAt).map(recordRow).join('')}</ul>` : '<p class="muted">Nothing recorded yet today.</p>'}</details>
  </section>

  <section class="block" data-b="tools">
    <div class="bhead"><span>🧰</span><h2>Tools & learning</h2></div>
    <div class="tools">
      ${tool('#/photos', '📷', 'Photo report', 'Photos & notes')}
      ${tool('#/pests', '🐛', 'Pest & disease helper', '16 problems')}
      ${tool('#/learn', '📚', 'Reading corner', 'Short lessons')}
      ${tool('#/resources', '🎓', 'Resources', 'Training & our papers')}
    </div>
  </section>

  <section class="block" data-b="market">
    <div class="bhead"><span>🏪</span><h2>Market & partners</h2></div>
    <div class="tools">
      ${tool('#/market', '📈', 'Market prices', 'Mogadishu')}
      ${tool('#/companies', '🏢', 'Agri companies', COMPANIES.length + ' in Mogadishu')}
      ${isSup() ? tool('#/budget', '💵', 'Budget', 'Costs & income') : tool('#/new/mprice', '🏷️', 'Log a price', 'From the market')}
    </div>
  </section>`;
}
/* ---------- WEATHER (Open-Meteo, free, no key) ---------- */
const WMO_TEXT = { 0: ['☀️', 'Clear'], 1: ['🌤️', 'Mostly clear'], 2: ['⛅', 'Partly cloudy'], 3: ['☁️', 'Cloudy'], 45: ['🌫️', 'Fog'], 48: ['🌫️', 'Fog'],
  51: ['🌦️', 'Light drizzle'], 53: ['🌦️', 'Drizzle'], 55: ['🌧️', 'Heavy drizzle'], 61: ['🌦️', 'Light rain'], 63: ['🌧️', 'Rain'], 65: ['🌧️', 'Heavy rain'],
  80: ['🌦️', 'Rain showers'], 81: ['🌧️', 'Rain showers'], 82: ['⛈️', 'Heavy showers'], 95: ['⛈️', 'Thunderstorm'], 96: ['⛈️', 'Thunderstorm'], 99: ['⛈️', 'Thunderstorm'] };
async function loadWeather() {
  const s = S.settings;
  const cached = await DB.metaGet('wx', null);
  const sameplace = cached && cached.lat === s.lat && cached.lon === s.lon;
  if (sameplace && Date.now() - cached.at < 3600000) return cached;   // at most one call per hour per phone
  if (!navigator.onLine) return sameplace ? cached : null;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${s.lat}&longitude=${s.lon}&timezone=Africa%2FMogadishu&forecast_days=2&daily=` +
      'temperature_2m_max,temperature_2m_min,relative_humidity_2m_max,relative_humidity_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,et0_fao_evapotranspiration,uv_index_max,weather_code';
    const d = (await (await fetch(url)).json()).daily;
    const wx = { at: Date.now(), lat: s.lat, lon: s.lon, days: d.time.map((day, i) => ({
      day, tMax: d.temperature_2m_max[i], tMin: d.temperature_2m_min[i], rhMax: d.relative_humidity_2m_max[i], rhMin: d.relative_humidity_2m_min[i],
      rain: d.precipitation_sum[i], rainProb: d.precipitation_probability_max[i], wind: d.wind_speed_10m_max[i],
      et0: d.et0_fao_evapotranspiration[i] == null ? null : Math.round(d.et0_fao_evapotranspiration[i] * 10) / 10,
      uv: d.uv_index_max[i], code: d.weather_code[i] })) };
    await DB.metaSet('wx', wx);
    return wx;
  } catch (e) { return sameplace ? cached : null; }
}
/* Simple farm guidance from the day's weather (outside); the greenhouse is usually hotter. */
function wxAdvice(w) {
  const a = [];
  if (w.tMax >= 35) a.push('🔥 <b>Very hot</b>: open side nets and vents early, check plants at noon for wilting, do not skip the noon irrigation.');
  else if (w.tMax >= 32) a.push('🌡️ Hot day: check for wilting at noon; the greenhouse will be several degrees hotter than outside.');
  if (w.et0 >= 6) a.push(`💧 High water demand (ET₀ ${w.et0} mm): make sure every irrigation session runs fully and tanks are refilled.`);
  else if (w.et0 !== null && w.et0 < 3.5) a.push(`💧 Low water demand (ET₀ ${w.et0} mm): feel the soil before the afternoon irrigation — avoid over-watering.`);
  if (w.rhMax >= 85) a.push('🍄 Humid: higher risk of downy mildew and other leaf diseases — scout under the leaves and keep air moving.');
  if (w.rainProb >= 60 || w.rain >= 5) a.push('🌧️ Rain likely: spray or fertilize early in the morning, check drainage and the shade net.');
  if (w.wind >= 30) a.push('💨 Strong wind: check the net, doors and plastic; avoid spraying near open sides.');
  if (w.uv >= 10) a.push('🧢 Extreme UV: hats, long sleeves and water breaks for the team.');
  return a;
}
function wxCardHtml(wx) {
  const t = today();
  const d0 = wx.days.find(d => d.day === t) || wx.days[0];
  const d1 = wx.days.find(d => d.day > d0.day);
  const [ico, sky] = WMO_TEXT[d0.code] || ['🌡️', ''];
  const fmt = n => n == null ? '–' : Math.round(n);
  const adv = wxAdvice(d0);
  return `<div class="wxsum">
    <span class="wxico">${ico}</span>
    <div class="wxmain"><b class="wxtemp">${fmt(d0.tMin)}–${fmt(d0.tMax)} °C</b> <span>${esc(sky)}</span>
      <div class="wxchips"><span class="mini">💧 ET₀ ${d0.et0 ?? '–'} mm</span><span class="mini">🌧️ ${fmt(d0.rainProb)}%</span><span class="mini">💨 ${fmt(d0.wind)} km/h</span></div></div>
  </div>
  ${adv.length ? `<p class="wxtip">${adv[0]}</p>` : '<p class="wxtip ok">✔ Normal day — follow the usual schedule.</p>'}
  <details class="more"><summary>Read more</summary>
    <p class="muted" style="margin:.3rem 0">Humidity ${fmt(d0.rhMin)}–${fmt(d0.rhMax)}% · rain ${d0.rain ?? '–'} mm · UV ${fmt(d0.uv)}</p>
    ${adv.length > 1 ? `<ul class="wxadv">${adv.slice(1).map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    ${d1 ? `<p class="muted" style="margin:.3rem 0">Tomorrow: ${(WMO_TEXT[d1.code] || [''])[0]} ${fmt(d1.tMin)}–${fmt(d1.tMax)} °C, rain ${d1.rain ?? '–'} mm (${fmt(d1.rainProb)}%)</p>` : ''}
    <p class="wxcredit">Outside weather for ${esc(S.settings.place || 'the farm')} · <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a>${Date.now() - wx.at > 3 * 3600000 ? ' · from ' + new Date(wx.at).toLocaleString() : ''}</p>
  </details>`;
}
async function fillWeather() {
  const box = $('#wxBox');
  if (!box) return;
  let wx = await loadWeather();
  if (!wx) {
    // Offline and nothing cached: use the automatic weather record from the Sheet, if any.
    const r = S.items.find(i => i.id === 'wx_' + today() && !i.deleted);
    if (r) wx = { at: r.updatedAt, days: [{ day: r.date, tMax: r.data.tMax, tMin: r.data.tMin, rhMax: r.data.rhMax, rhMin: r.data.rhMin, rain: r.data.rain, rainProb: r.data.rainProb, wind: r.data.wind, et0: r.data.et0, uv: r.data.uv,
      code: Number(Object.keys(WMO_TEXT).find(k => WMO_TEXT[k][1] === r.data.sky)) }] };
  }
  if ($('#wxBox')) $('#wxBox').innerHTML = wx ? wxCardHtml(wx) : '<p class="muted">🌤️ Weather not available right now (no internet).</p>';
  const d0 = wx && (wx.days.find(d => d.day === today()) || null);
  const et0 = d0 && d0.et0 != null ? d0.et0 : et0For(today());
  if ($('#waterBox')) $('#waterBox').innerHTML = waterCardHtml(today(), et0);
}

/* Today's crop water need per greenhouse, against what is planned and what was recorded. */
function waterCardHtml(day, et0) {
  const ghs = S.settings.greenhouses.filter(g => ghMatch(g, S.recFilter.gh));
  const climate = records().filter(r => r.type === 'climate' && r.date === day && ghMatch(r.gh, S.recFilter.gh) && r.data.vpd);
  const vpdLines = climate.map(r => `<li>🌡️ Inside ${esc(r.gh)}: ${esc(r.data.vpd)}</li>`).join('');
  if (et0 == null) return vpdLines ? `<div class="water"><b>Inside the greenhouse today</b><ul class="wxadv">${vpdLines}</ul></div>` : '';
  const short = ghs.map(g => {
    const n = waterNeed(g, day, et0);
    if (!n.k.kc) return `<li><b>${esc(g)}</b> · <span class="muted">no crop yet</span></li>`;
    const plan = plannedMinutes(g, day), done = appliedOn(g, day);
    const need = Math.round(n.gross / 10) * 10, mins = Math.round(n.minutes);
    const flag = !plan ? '' : plan / n.minutes > 1.25 ? ' 🟠' : plan / n.minutes < 0.8 ? ' 🔴' : ' 🟢';
    return `<li><b>${esc(g)}</b> · ${esc(n.k.stage)} · <b>${need.toLocaleString()} L</b> ≈ <b>${mins} min</b>${flag}<br><small>Recorded so far: ${Math.round(done.litres).toLocaleString()} L</small></li>`;
  }).join('');
  const rows = ghs.map(g => {
    const n = waterNeed(g, day, et0);
    if (!n.k.kc) return `<li><b>${esc(g)}</b>: no crop (sowing date is later).</li>`;
    const plan = plannedMinutes(g, day);
    const done = appliedOn(g, day);
    const need = Math.round(n.gross / 10) * 10, mins = Math.round(n.minutes);
    const split = [0.4, 0.2, 0.4].map(x => Math.max(1, Math.round(mins * x)));
    let verdict = '';
    if (plan) {
      const ratio = plan / n.minutes;
      if (ratio > 1.25) verdict = `<span class="warn-t">The planned ${plan} min gives about ${Math.round((ratio - 1) * 100)}% more water than the crop needs — feel the soil before the afternoon session; avoid run-off.</span>`;
      else if (ratio < 0.8) verdict = `<span class="bad-t">The planned ${plan} min gives about ${Math.round((1 - ratio) * 100)}% less than the crop needs — check for wilting; the supervisor may add time.</span>`;
      else verdict = `<span class="ok-t">The planned ${plan} min matches the need. ✔</span>`;
    }
    return `<li><b>${esc(g)}</b>${n.k.st ? ` · ${stageHtml(n.k)}<br><small>${esc(n.k.st.tip)}</small><br>` : ': '}needs about <b>${need.toLocaleString()} L</b> today ≈ <b>${mins} min</b> of drip in total (e.g. ${split.join(' + ')} min).
      Recorded so far: ${Math.round(done.litres).toLocaleString()} L${done.n ? ` (${done.n} session${done.n > 1 ? 's' : ''})` : ''}.<br>${verdict}
      ${fertNowHtml(g, day) ? `<br><small>${fertNowHtml(g, day)} <a href="#/help?s=fert">Fertilizer guide</a></small>` : ''}
      <small class="muted">ET₀ ${et0} mm × Kc ${n.k.kc.toFixed(2)} (${esc(n.k.stage)}${n.k.das != null && n.k.das >= 0 ? ', day ' + n.k.das : ''}) × ${S.settings.ghFactor} inside × ${S.settings.area} m² ÷ ${DRIP_EFF} drip efficiency</small></li>`;
  }).join('');
  return `<div class="water"><h3 class="bsub">💧 Water today</h3>
    <ul class="wshort">${short}</ul>
    <details class="more"><summary>Read more</summary>
      <ul class="wxadv">${rows}${vpdLines}</ul>
      <p class="wxcredit">An estimate to guide the team, not a rule — the supervisor decides. 🟢 plan matches · 🟠 more than needed · 🔴 less than needed. <a href="#/help?s=water">How is this worked out?</a></p>
    </details></div>`;
}

function ghFilter(current, scope) {
  const ghs = ['all', ...S.settings.greenhouses];
  return `<div class="filters noprint">${ghs.map(g => `<button class="chip ${current === g ? 'on' : ''}" data-action="gh-filter" data-scope="${scope}" data-gh="${esc(g)}">${g === 'all' ? 'All greenhouses' : esc(g)}</button>`).join('')}</div>`;
}
/* The ✍️ Record block groups the forms by what they are about. Forms not listed fall into the last group. */
const TILE_GROUPS = [
  ['🌱', 'Crop & water', ['sowing', 'germination', 'irrigation', 'fertilizer', 'emitter', 'climate', 'cropwork']],
  ['🛡️', 'Plant health', ['health', 'spray', 'photo', 'issue']],
  ['🥒', 'Harvest & money', ['harvest', 'sale', 'mprice', 'input', 'expense']],
  ['👥', 'People & notes', ['attendance', 'visitor', 'note']]
];
function tilesHtml(grouped) {
  const types = RECORD_TYPES.filter(t => !t.auto && !t.supOnly);
  const tile = t => `<a class="tile" style="--c:${t.color}" href="#/new/${t.key}"><span class="ico">${t.icon}</span>${esc(t.label)}</a>`;
  if (!grouped) return `<div class="tiles">${types.map(tile).join('')}</div>`;
  const used = new Set(TILE_GROUPS.flatMap(g => g[2]));
  return TILE_GROUPS.map((g, i) => {
    const list = types.filter(t => g[2].includes(t.key) || (i === TILE_GROUPS.length - 1 && !used.has(t.key)));
    return list.length ? `<h3 class="bsub">${g[0]} ${g[1]}</h3><div class="tiles small">${list.map(tile).join('')}</div>` : '';
  }).join('');
}
/* Tasks of one day under Morning / Noon / Afternoon headings; the session going on now is marked. */
function sessionGroups(list, day) {
  const now = nowHM();
  return FARM_SESSIONS.map(s => {
    const l = list.filter(t => sessionOf(t) === s.key);
    if (!l.length) return '';
    const live = day === today() && now >= s.from && now < s.to;
    return `<h3 class="sess ${live ? 'live' : ''}">${s.icon} ${s.label} <small>${s.hours}${live ? ' · now' : ''}</small></h3>
      <ul class="list">${l.map(t => taskRow(t, day)).join('')}</ul>`;
  }).join('');
}
// "✓ Done by Amina at 07:42" (with the date if it was done on another day), linked to the record when there is one.
function doneByHtml(taskId, day) {
  const d = S.items.find(i => i.id === doneId(taskId, day) && !i.deleted);
  if (!d) return '';
  const at = new Date(Number(d.updatedAt || d.createdAt) || Date.now());
  const dDay = `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
  const time = at.toTimeString().slice(0, 5) + (dDay !== day ? ' on ' + niceDate(dDay) : '');
  const who = d.owner === S.settings.username ? 'you' : (d.by || teamName(d.owner) || 'someone');
  const rec = d.data && d.data.recordId && S.items.some(i => i.id === d.data.recordId && !i.deleted);
  const txt = `✓ Done by <b>${esc(who)}</b> at ${esc(time)}`;
  return `<small class="doneby">${rec ? `<a href="#/view/${encodeURIComponent(d.data.recordId)}">${txt} · see record</a>` : txt}</small>`;
}
function taskRow(t, day) {
  const done = isDone(t.id, day);
  const cat = TASK_CAT_BY_KEY[t.data.cat] || TASK_CAT_BY_KEY.other;
  const rt = TYPE_BY_KEY[cat.record];
  const assignee = ' · 👤 ' + esc(assigneeText(t));
  return `<li class="item task ${done ? 'done' : ''} ${isMine(t) ? '' : 'notmine'}" style="border-left-color:${rt ? rt.color : '#2e7d32'}">
    <span class="time">${esc(t.data.time || '')}</span>
    <div class="main"><b>${esc(t.data.title)}</b>${done ? doneByHtml(t.id, day) : ''}<small>${esc(t.gh || 'All')}${assignee}${t.data.instructions && !done ? ' · ' + esc(t.data.instructions) : ''}</small></div>
    ${done ? '' : `<a class="btn small" href="#/new/${cat.record}?task=${encodeURIComponent(t.id)}&day=${day}" title="Fill the record for this task">Record</a>`}
    <button class="check ${done ? 'on' : ''}" data-action="toggle-done" data-task="${esc(t.id)}" data-day="${day}" aria-label="${done ? 'Mark not done' : 'Mark done'}">${done ? '✓' : ''}</button>
  </li>`;
}
function recordRow(r) {
  const t = TYPE_BY_KEY[r.type] || { icon: '📄', label: r.type, summary: () => '' };
  let sum = '';
  try { sum = t.summary(r.data || {}); } catch (e) { sum = ''; }
  return `<li><a class="item" href="#/view/${encodeURIComponent(r.id)}">
    <span class="ico">${t.icon}</span>
    <div class="main"><b>${esc(t.label)}</b><small>${esc(sum)}</small><small>${esc(r.gh || '')} · ${esc(r.by || '')}</small></div>
    <span class="dot ${r.synced === 0 ? 'pending' : ''}" title="${r.synced === 0 ? 'Waiting to sync' : 'Synced'}"></span></a></li>`;
}
function productName(r) { return r.data.product === 'Other' ? (r.data.productOther || 'Other product') : (r.data.product || ''); }

/* ---------- RECORDS LIST ---------- */
function renderRecords() {
  const qp = new URLSearchParams((location.hash.split('?')[1]) || '');
  if (qp.get('type')) S.recFilter.type = qp.get('type');
  const f = S.recFilter;
  const q = f.q.toLowerCase();
  const seen = t => !t || !t.supOnly || isSup();   // the season budget plan is for supervisors
  const list = records().filter(r => seen(TYPE_BY_KEY[r.type]) && (f.type === 'all' || r.type === f.type) && ghMatch(r.gh, f.gh) &&
    (!q || JSON.stringify(r.data).toLowerCase().includes(q) || (r.by || '').toLowerCase().includes(q)))
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
  const groups = {};
  list.slice(0, 400).forEach(r => { (groups[r.date] = groups[r.date] || []).push(r); });
  const typeChips = [{ key: 'all', label: 'All', icon: '' }, ...RECORD_TYPES.filter(seen)].map(t =>
    `<button class="chip ${f.type === t.key ? 'on' : ''}" data-action="type-filter" data-type="${t.key}">${t.icon} ${esc(t.label)}</button>`).join('');
  return `
  <h1>Records <small>${list.length}</small></h1>
  <div class="toolbar"><input type="search" placeholder="Search records…" value="${esc(f.q)}" data-action="search"><a class="btn primary" href="#/new">＋ New</a></div>
  ${ghFilter(f.gh, 'records')}
  <div class="filters">${typeChips}</div>
  ${list.length ? Object.keys(groups).map(d => `<div class="datehead">${esc(niceDate(d))}</div><ul class="list">${groups[d].map(recordRow).join('')}</ul>`).join('') :
    '<div class="card muted">No records found.</div>'}
  ${list.length > 400 ? '<p class="muted">Showing the latest 400. Use the filters or Reports → export to see all.</p>' : ''}`;
}

/* ---------- PICKER ---------- */
function renderPicker() {
  return `<h1>What do you want to record?</h1>${tilesHtml(true)}`;
}

/* ---------- FORMS ---------- */
let F = null; // current form context
function renderForm(typeKey, editId, params) {
  let rec = editId ? S.items.find(i => i.id === editId) : null;
  if (editId && !rec) return '<div class="card">Record not found.</div>';
  if (rec && !canEdit(rec)) return supOnly(`Changing ${rec.by}'s record`);
  const type = TYPE_BY_KEY[rec ? rec.type : typeKey];
  if (!type) return '<div class="card">Unknown record type.</div>';
  if (type.supOnly && !isSup()) return supOnly('Planning the season budget');
  if (type.auto) return `<div class="card">${type.icon} <b>${esc(type.label)}</b> is saved automatically every morning — nothing to type. <a href="#/records?type=${type.key}">See the weather records</a></div>`;
  let data = rec ? JSON.parse(JSON.stringify(rec.data || {})) : {};
  let task = null;
  if (!rec) {
    if (params.task) {
      task = S.items.find(i => i.id === params.task);
      const cat = task && TASK_CAT_BY_KEY[task.data.cat];
      data = Object.assign({}, cat && cat.prefill, task && task.data.prefill);
    }
    if (params.prefill) {   // from the pest helper or the AI answer (photo too large for the address)
      try { Object.assign(data, JSON.parse(sessionStorage.getItem('formPrefill') || '{}')); } catch (e) { /* ignore */ }
    }
    if (params.copy) {
      const src = S.items.find(i => i.id === params.copy);
      if (src) data = JSON.parse(JSON.stringify(src.data));
      delete data.photo;
    }
    type.fields.forEach(f => {
      if (data[f.k] !== undefined) return;
      if (f.def === 'user') data[f.k] = S.settings.user;
      else if (f.def === 'now') data[f.k] = nowHM();
      else if (f.def !== undefined) data[f.k] = Array.isArray(f.def) ? f.def.slice() : f.def;
    });
  }
  const lastGh = localStorage.getItem('lastGh') || S.settings.greenhouses[0];
  const gh = rec ? rec.gh : (task && task.gh && task.gh !== 'All' ? task.gh : (S.recFilter.gh !== 'all' ? S.recFilter.gh : lastGh));
  const date = rec ? rec.date : (params.day || today());
  // Crop stage fills itself in from the greenhouse's sowing date (until someone picks one by hand).
  let autoStageOn = false;
  type.fields.forEach(f => { if (data[f.k] === 'auto') { data[f.k] = autoStage(gh, date); autoStageOn = true; } });
  F = { type, rec, data, task, day: params.day, autoStage: autoStageOn };
  return `
  <form data-form="record" novalidate>
    <div class="formhead"><span class="ico">${type.icon}</span><div><h1>${rec ? 'Edit: ' : ''}${esc(type.label)}</h1>${task ? `<small>For task: ${esc(task.data.title)}</small>` : ''}</div></div>
    <p class="formhelp">${esc(type.help || '')}${type.key === 'fertilizer' ? ` <a href="#/help?s=fert">🧪 Fertilizer guide</a>${fertNowHtml(gh, date) ? `<br>${fertNowHtml(gh, date)}` : ''}` : ''}</p>
    ${task && task.data.instructions ? `<div class="alert info">📋 ${esc(task.data.instructions)}</div>` : ''}
    <div class="grid2">
      <div class="field"><label class="req" for="f__gh">Greenhouse</label>
        <select id="f__gh" name="__gh">${S.settings.greenhouses.concat(type.shared && S.settings.greenhouses.length > 1 ? ['All'] : []).map(g => `<option value="${esc(g)}" ${g === gh ? 'selected' : ''}>${g === 'All' ? 'Both greenhouses (shared)' : esc(g)}</option>`).join('')}</select></div>
      <div class="field"><label class="req" for="f__date">Date</label><input id="f__date" name="__date" type="date" value="${esc(date)}" max="${addDays(today(), 1)}"></div>
    </div>
    ${type.fields.map(f => fieldHtml(f, data)).join('')}
    <div class="sticky-actions">
      <button type="button" class="btn" data-action="cancel-form">Cancel</button>
      <button type="submit" class="btn primary">💾 Save</button>
    </div>
  </form>`;
}

function fieldHtml(f, data) {
  const v = data[f.k];
  const id = 'f_' + f.k;
  const req = f.req ? 'req' : '';
  const show = f.showIf ? (f.showIf(data) ? '' : 'style="display:none"') : '';
  const wrap = (inner, labelFor = true) => `<div class="field" data-field="${f.k}" ${show}>${labelFor ? `<label class="${req}" for="${id}">${esc(f.l)}</label>` : `<span class="lbl ${req}">${esc(f.l)}</span>`}${inner}</div>`;
  switch (f.t) {
    case 'text': return wrap(`<input id="${id}" name="${f.k}" type="text" value="${esc(v)}" placeholder="${esc(f.ph || '')}">`);
    case 'number': return wrap(`<input id="${id}" name="${f.k}" type="number" inputmode="decimal" step="any" value="${esc(v)}" placeholder="${esc(f.ph || '')}">${f.hint ? `<div class="hint" data-hint="${f.hint}"></div>` : ''}`);
    case 'date': return wrap(`<input id="${id}" name="${f.k}" type="date" value="${esc(v)}">`);
    case 'time': return wrap(`<input id="${id}" name="${f.k}" type="time" value="${esc(v)}">`);
    case 'textarea': return wrap(`<textarea id="${id}" name="${f.k}" placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`);
    case 'select': return wrap(`<select id="${id}" name="${f.k}"><option value="">— choose —</option>${(v && !f.o.includes(v) ? [v, ...f.o] : f.o).map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${f.hint ? `<div class="hint" data-hint="${f.hint}"></div>` : ''}`);
    case 'chips': case 'chips1': {
      const sel = f.t === 'chips' ? (Array.isArray(v) ? v : []) : [v];
      return wrap(`<div class="chips" data-chips="${f.k}" data-multi="${f.t === 'chips' ? 1 : 0}">${f.o.map(o => `<button type="button" class="chip ${sel.includes(o) ? 'on' : ''}" data-val="${esc(o)}">${esc(o)}</button>`).join('')}</div>`, false);
    }
    case 'yesno': return wrap(`<div class="chips" data-chips="${f.k}" data-multi="0">${['Yes', 'No'].map(o => `<button type="button" class="chip ${v === o ? 'on' : ''}" data-val="${o}">${o}</button>`).join('')}</div>`, false);
    case 'photo': return wrap(`<input id="${id}" type="file" accept="image/*" data-photo="${f.k}">
      <input type="hidden" name="${f.k}" value="${esc(v || '')}">
      ${v ? photoTag(v) : '<img class="photo-prev" alt="" hidden>'}`);
    case 'computed': return wrap(`<div class="computed" data-computed="${f.calc}">–</div>`, false);
    case 'germgrid': return wrap(germGridHtml(f, v || {}), false);
    case 'emittergrid': return wrap(emitterGridHtml(f, v || {}), false);
    default: return '';
  }
}

function germGridHtml(f, v) {
  const cells = v.cells || {};
  let h = `<div class="scrollx"><table class="gridtable"><tr><th>Row</th>`;
  for (let l = 1; l <= f.lines; l++) h += `<th>Drip line ${l}<br><small>of ${f.holes}</small></th>`;
  h += '</tr>';
  for (let r = 1; r <= f.rows; r++) {
    h += `<tr><th>${r}</th>`;
    for (let l = 1; l <= f.lines; l++) h += `<td><input type="number" inputmode="numeric" min="0" max="${f.holes}" data-germ="${r}_${l}" value="${esc(cells[r + '_' + l] ?? '')}"></td>`;
    h += '</tr>';
  }
  return h + `</table></div><div class="computed" data-germtotal>–</div><div class="hint">Leave a cell empty if that line was not counted.</div>`;
}
function emitterGridHtml(f, v) {
  const cells = v.cells || {};
  let h = `<div class="scrollx"><table class="gridtable"><tr><th>Lateral</th>${f.positions.map(p => `<th>${esc(p)}</th>`).join('')}</tr>`;
  for (let l = 1; l <= f.laterals; l++) {
    h += `<tr><th>${l}</th>${f.positions.map((p, i) => `<td><input type="number" inputmode="decimal" min="0" data-emit="${l}_${i}" value="${esc(cells[l + '_' + i] ?? '')}"></td>`).join('')}</tr>`;
  }
  return h + `</table></div><div class="computed" data-emitstats>–</div><div class="hint">Enter millilitres collected in the collection time. Discharge (L/h) = ml ÷ 1000 × 3600 ÷ seconds. EU = mean of the lowest quarter ÷ overall mean.</div>`;
}

function readForm(form) {
  const data = {};
  F.type.fields.forEach(f => {
    if (['text', 'number', 'date', 'time', 'textarea', 'select', 'photo'].includes(f.t)) {
      const el = form.elements[f.k];
      if (!el) return;
      let val = el.value.trim();
      if (f.t === 'number') val = val === '' ? '' : Number(val);
      data[f.k] = val;
    } else if (f.t === 'chips' || f.t === 'chips1' || f.t === 'yesno') {
      const on = $$(`[data-chips="${f.k}"] .chip.on`, form).map(b => b.dataset.val);
      data[f.k] = f.t === 'chips' ? on : (on[0] || '');
    } else if (f.t === 'germgrid') {
      data[f.k] = calcGerm(form, f);
    } else if (f.t === 'emittergrid') {
      data[f.k] = calcEmit(form, f, data);
    } else if (f.t === 'computed') {
      data[f.k] = computeValue(f.calc, form, data).text;
    }
  });
  return data;
}

function calcGerm(form, f) {
  const cells = {};
  let germinated = 0, planted = 0;
  $$('[data-germ]', form).forEach(i => {
    if (i.value === '') return;
    const n = Math.min(Number(i.value), f.holes);
    cells[i.dataset.germ] = n;
    germinated += n; planted += f.holes;
  });
  return { cells, germinated, planted, rate: planted ? Math.round(germinated / planted * 1000) / 10 : null };
}
function calcEmit(form, f, data) {
  const secs = Number((form.elements.seconds || {}).value) || 0;
  const nominal = Number((form.elements.nominal || {}).value) || 0;
  const cells = {}; const q = []; const byPos = f.positions.map(() => []);
  $$('[data-emit]', form).forEach(i => {
    if (i.value === '') return;
    cells[i.dataset.emit] = Number(i.value);
    if (secs > 0) {
      const lh = Number(i.value) / 1000 * 3600 / secs;
      q.push(lh);
      byPos[Number(i.dataset.emit.split('_')[1])].push(lh);
    }
  });
  if (!q.length) return { cells };
  const mean = q.reduce((a, b) => a + b, 0) / q.length;
  const sd = Math.sqrt(q.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, q.length - 1));
  const sorted = q.slice().sort((a, b) => a - b);
  const lq = sorted.slice(0, Math.max(1, Math.round(q.length / 4)));
  const lqMean = lq.reduce((a, b) => a + b, 0) / lq.length;
  const within = nominal ? q.filter(x => Math.abs(x - nominal) / nominal <= 0.1).length : null;
  const r2 = x => Math.round(x * 100) / 100;
  return {
    cells, n: q.length, mean: r2(mean), cv: Math.round(sd / mean * 1000) / 10, eu: Math.round(lqMean / mean * 1000) / 10,
    posMeans: f.positions.map((p, i) => byPos[i].length ? r2(byPos[i].reduce((a, b) => a + b, 0) / byPos[i].length) : null),
    withinPct: within == null ? null : Math.round(within / q.length * 100)
  };
}

function computeValue(calc, form, partial) {
  const val = k => form.elements[k] ? form.elements[k].value : '';
  const date = val('__date');
  const gh = val('__gh');
  if (calc === 'safeHarvest') {
    const phi = num(val('phi'));
    if (phi == null || !date) return { text: 'Enter the PHI from the product label', cls: 'warn' };
    return { text: niceDate(addDays(date, phi)) + ' (' + addDays(date, phi) + ')', cls: phi > 0 ? 'warn' : '' };
  }
  if (calc === 'saleAmount') {
    const kg = num(val('kg')), p = num(val('price'));
    return { text: kg == null || p == null ? '–' : 'US$ ' + (kg * p).toFixed(2), cls: '' };
  }
  if (calc === 'planTotal') {
    const t = BUDGET_LINES.reduce((a, b) => a + (num(val(b.plan)) || 0), 0);
    return { text: t ? money(t) : '–', cls: '', html: t ? `<b class="bigsum">${money(t)}</b>` : '–' };
  }
  if (calc === 'planScenarios') {
    const cost = BUDGET_LINES.reduce((a, b) => a + (num(val(b.plan)) || 0), 0);
    const kg = num(val('expKg'));
    if (!kg) return { text: 'Enter the expected harvest (kg) to see the forecast', cls: '' };
    const rows = PRICE_SCENARIOS.map(s => ({ ...s, price: num(val(s.key)) ?? s.def })).map(s => ({ ...s, income: kg * s.price, profit: kg * s.price - cost }));
    const text = rows.map(s => `${s.label}: ${money(s.price)}/kg → income ${money(s.income)}, ${s.profit < 0 ? 'loss' : 'profit'} ${money(s.profit)}`).join(' · ') + (cost ? ` · break-even ${money(cost / kg)}/kg` : '');
    const html = scenarioTable(rows.map(s => ({ ...s, kg, cost }))) +
      (cost ? `<small>⚖️ Break-even price: <b>${money(cost / kg)}</b> per kg (below this price the season loses money).</small>` : '<small>Enter the planned costs above to see the profit.</small>');
    return { text, cls: rows[0].profit < 0 ? 'warn' : '', html };
  }
  if (calc === 'vpd') {
    const parts = []; let worst = null;
    [['Morning', 'tMorning', 'rhMorning', 'tMin', 'min'], ['Noon', 'tNoon', 'rhNoon', 'tMax', 'max'], ['Afternoon', 'tAfternoon', 'rhAfternoon', null]].forEach(([lab, tk, hk, fb, fbw]) => {
      const rh = num(val(hk));
      let T = num(val(tk)), est = false;
      if (T == null && fb) { T = num(val(fb)); est = T != null; }
      if (rh == null || T == null || rh < 0 || rh > 100) return;
      const v = vpdKpa(T, rh), b = vpdBand(v);
      if (b.cls && (!worst || worst.cls !== 'bad')) worst = b;
      parts.push(`${lab} ${b.icon} ${v.toFixed(2)} kPa ${b.word}${est ? ` (≈ from ${fbw} temp)` : ''}`);
    });
    if (!parts.length) return { text: 'Enter temperature and humidity of a session to see the VPD', cls: '' };
    const text = parts.join(' · ');
    return { text, cls: worst ? worst.cls : '', html: esc(text) + (worst ? `<br><small>${esc(worst.tip)}</small>` : '<br><small>Good for the plants (guide: about 0.75–1.35 kPa in the day).</small>') };
  }
  if (calc === 'phiCheck') {
    const blocking = activePhi(gh, date).filter(r => !(F.rec && r.id === F.rec.id));
    if (!blocking.length) return { text: '✔ No spray waiting period. Safe to harvest.', cls: '' };
    const r = blocking.sort((a, b) => addDays(b.date, b.data.phi).localeCompare(addDays(a.date, a.data.phi)))[0];
    return { text: `⚠ NOT SAFE: ${productName(r)} sprayed ${r.date}, PHI ${r.data.phi} days → safe from ${addDays(r.date, Number(r.data.phi))}`, cls: 'bad' };
  }
  return { text: '–', cls: '' };
}

function refreshComputed() {
  const form = $('form[data-form="record"]');
  if (!form || !F) return;
  const partial = {};
  $$('[data-computed]', form).forEach(el => {
    const r = computeValue(el.dataset.computed, form, partial);
    if (r.html) el.innerHTML = r.html; else el.textContent = r.text;
    el.className = 'computed ' + (r.cls || '');
  });
  const germ = F.type.fields.find(f => f.t === 'germgrid');
  if (germ) {
    const g = calcGerm(form, germ);
    $('[data-germtotal]', form).textContent = g.rate == null ? 'Enter counts to see the germination rate' : `Germinated ${g.germinated} of ${g.planted} holes counted → ${g.rate}%`;
  }
  const em = F.type.fields.find(f => f.t === 'emittergrid');
  if (em) {
    const e = calcEmit(form, em, {});
    $('[data-emitstats]', form).innerHTML = !e.mean ? 'Enter collection time and volumes to see the results' :
      `${e.n} emitters · mean <b>${e.mean} L/h</b> · CV ${e.cv}% · EU ${e.eu}%${e.withinPct != null ? ` · ${e.withinPct}% within ±10% of nominal` : ''}<br>` +
      em.positions.map((p, i) => `${esc(p)}: ${e.posMeans[i] ?? '–'}`).join(' · ') +
      (e.eu < 80 ? '<br>⚠ EU below 80%: flush the laterals and check the distal emitters.' : '');
  }
  $$('[data-hint="estimateLitres"]', form).forEach(el => {
    const mins = num(form.elements.minutes && form.elements.minutes.value);
    if (mins == null) { el.textContent = ''; return; }
    const est = Math.round(S.settings.emitters * S.settings.flow * mins / 60);
    el.innerHTML = `Estimate: about ${est.toLocaleString()} L (${S.settings.emitters} emitters × ${S.settings.flow} L/h × ${mins} min). Measure if you can. <button type="button" class="btn small" data-action="use-estimate" data-val="${est}">Use</button>`;
  });
  $$('[data-hint="stageWater"]', form).forEach(el => {
    const st = CROP_STAGES.find(s => s.label === (form.elements.stage && form.elements.stage.value));
    const gh = form.elements.__gh.value, c = cropStage(gh, form.elements.__date.value);
    const where = c && c.das >= 0 ? `${esc(gh)} is on day ${c.das} after sowing.` : c ? `${esc(gh)} is not sown yet on this date.` : `The sowing date of ${esc(gh)} is not set — the supervisor sets it in ⚙️ Farm settings.`;
    if (!st) { el.innerHTML = where; return; }
    const ses = ($('[data-chips="session"] .chip.on', form) || {}).dataset?.val || '';
    const mins = ['Morning', 'Noon', 'Afternoon'].map(s => stageMinutes(SESSION_PEAK[s], st.key));
    const mine = ses ? stageMinutes(SESSION_PEAK[ses], st.key) : null;
    el.innerHTML = `${st.icon} <b>${esc(st.label)}</b> — ${st.water} watering: about <b>${mins.join(' / ')} min</b> (morning / noon / afternoon). ${esc(st.tip)}<br><small>${where}</small>` +
      (mine ? ` <button type="button" class="btn small" data-action="use-minutes" data-val="${mine}">Use ${mine} min for ${esc(ses.toLowerCase())}</button>` : '');
  });
  // conditional fields
  const data = {};
  F.type.fields.forEach(f => {
    if (f.t === 'select' || f.t === 'text') data[f.k] = form.elements[f.k] ? form.elements[f.k].value : '';
    if (f.t === 'chips1') data[f.k] = ($(`[data-chips="${f.k}"] .chip.on`, form) || {}).dataset?.val || '';
  });
  F.type.fields.filter(f => f.showIf).forEach(f => {
    const el = $(`[data-field="${f.k}"]`, form);
    if (el) el.style.display = f.showIf(data) ? '' : 'none';
  });
}
function afterFormRender() { refreshComputed(); }

async function submitRecord(form) {
  const data = readForm(form);
  const missing = F.type.fields.filter(f => f.req && (data[f.k] === '' || data[f.k] == null || (Array.isArray(data[f.k]) && !data[f.k].length)) && !(f.showIf && !f.showIf(data)));
  if (missing.length) { toast('Please fill: ' + missing.map(f => f.l).join(', '), 4000); return; }
  const gh = form.elements.__gh.value;
  const date = form.elements.__date.value || today();
  localStorage.setItem('lastGh', gh);
  if (F.type.key === 'harvest' && activePhi(gh, date).length && !confirm('A spray waiting period (PHI) is still running in ' + gh + '. Harvesting now breaks GAP rules. Save anyway?')) return;
  const item = F.rec ? Object.assign({}, F.rec) : { id: uid(F.type.key.slice(0, 3)), kind: 'record', type: F.type.key, createdAt: Date.now(), by: S.settings.user };
  item.gh = gh; item.date = date; item.data = data;
  if (F.task && !F.rec) item.data.taskId = F.task.id;
  await saveItem(item);
  if (F.task && !F.rec) {
    const day = F.day || date;
    await saveItem({ id: doneId(F.task.id, day), kind: 'done', type: 'done', gh: F.task.gh, date: day, data: { taskId: F.task.id, recordId: item.id, title: F.task.data.title } });
  }
  toast('Saved ✔' + (navigator.onLine && S.settings.syncUrl ? '' : ' (on this phone)'));
  location.hash = F.task ? '#/today' : '#/view/' + encodeURIComponent(item.id);
}

/* ---------- VIEW RECORD ---------- */
function displayValue(f, v) {
  if (v == null || v === '' || (Array.isArray(v) && !v.length)) return null;
  if (f.t === 'photo') return photoTag(v);
  if (Array.isArray(v)) return esc(v.join(', '));
  if (f.t === 'germgrid') return v.rate == null ? null : `${v.germinated} / ${v.planted} → <b>${v.rate}%</b>`;
  if (f.t === 'emittergrid') return !v.mean ? null : `${v.n} emitters · mean <b>${v.mean} L/h</b> · CV ${v.cv}% · EU ${v.eu}%<br><small>${(f.positions || []).map((p, i) => esc(p) + ': ' + (v.posMeans[i] ?? '–')).join(' · ')}</small>`;
  return esc(v);
}
function renderView(id) {
  const r = S.items.find(i => i.id === id);
  if (!r || r.deleted) return '<div class="card">Record not found (it may have been deleted). <a href="#/records">Back to records</a></div>';
  const t = TYPE_BY_KEY[r.type];
  const rows = t.fields.map(f => { const dv = displayValue(f, r.data[f.k]); return dv == null ? '' : `<dt>${esc(f.l)}</dt><dd>${dv}</dd>`; }).join('');
  return `
  <div class="formhead"><span class="ico">${t.icon}</span><div><h1>${esc(t.label)}</h1><small>${esc(niceDate(r.date))} · ${esc(r.gh)}</small></div></div>
  <div class="card"><dl class="kv">${rows}
    <dt>Recorded by</dt><dd>${esc(r.by)}</dd>
    ${r.editedBy ? `<dt>Changed by</dt><dd>${esc(r.editedBy)}</dd>` : ''}
    <dt>Saved</dt><dd>${esc(new Date(r.updatedAt).toLocaleString())}</dd>
    <dt>Sync</dt><dd>${r.synced === 0 ? '🟠 Waiting to sync' : '🟢 In Google Sheet'}</dd></dl>
    ${r.data && r.data.photo ? `<div class="pc-notes-box"><b>💬 Notes on this photo</b>${photoNotes(r.id).length ? `<ul class="pc-notes">${photoNotes(r.id).map(n => `<li><b>${esc(n.by || '')}</b> <small>${esc(niceDate(n.date))}</small>: ${esc(n.data.text)}</li>`).join('')}</ul>` : ' <small class="muted">none yet</small>'}
      <div class="actions"><button class="btn small" data-action="add-pnote" data-id="${esc(r.id)}">💬 Add a note</button><a class="btn small" href="#/photos">📷 Photo report</a></div></div>` : ''}</div>
  <div class="actions">
    ${canEdit(r) ? `<a class="btn primary" href="#/edit/${encodeURIComponent(r.id)}">✏️ Edit</a>` : ''}
    ${isAuto(r) ? '' : `<a class="btn" href="#/new/${r.type}?copy=${encodeURIComponent(r.id)}">⧉ Same again</a>`}
    ${canEdit(r) ? `<button class="btn danger" data-action="delete-record" data-id="${esc(r.id)}">🗑 Delete</button>` : ''}
  </div>
  ${isAuto(r) ? '<p class="muted">Saved automatically. Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (model data for the farm area, not measured at the farm).</p>'
    : canEdit(r) ? '' : `<p class="muted">Only ${esc(r.by)} or the supervisor can change this record.</p>`}`;
}

/* ---------- PHOTO REPORT ---------- */
// Every record with a photo (📷 Photo report records and the photos in Plant health, Problem and Note),
// with its section, who added it, its note and the notes others added later (kind 'pnote').
const photoNotes = recId => S.items.filter(i => i.kind === 'pnote' && !i.deleted && i.data && i.data.recordId === recId).sort((a, b) => a.createdAt - b.createdAt);
function photoSection(r) { return r.type === 'photo' ? (r.data.section || 'Other') : (TYPE_BY_KEY[r.type] || {}).label || r.type; }
function photoNote(r) {
  const d = r.data || {};
  if (r.type === 'photo') return d.note || '';
  if (r.type === 'health') return [(d.issues || []).join(', '), d.issueOther, d.action].filter(Boolean).join(' — ');
  if (r.type === 'issue') return [d.area, d.problem, d.fix].filter(Boolean).join(' — ');
  if (r.type === 'note') return [d.title, d.text].filter(Boolean).join(' — ');
  try { return TYPE_BY_KEY[r.type].summary(d); } catch (e) { return ''; }
}
function photoRecords() {
  const f = S.photoFilter || (S.photoFilter = { sec: 'all', days: '30' });
  const from = f.days === 'all' ? '' : addDays(today(), -Number(f.days));
  return records().filter(r => r.data && r.data.photo && !r.deleted && ghMatch(r.gh, S.recFilter.gh) && (!from || r.date >= from) && (f.sec === 'all' || photoSection(r) === f.sec))
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
}
function renderPhotos() {
  const f = S.photoFilter || (S.photoFilter = { sec: 'all', days: '30' });
  const all = records().filter(r => r.data && r.data.photo);
  const secs = [...new Set(all.map(photoSection))].sort();
  const list = photoRecords();
  const chip = (act, key, val, label, on) => `<button class="chip ${on ? 'on' : ''}" data-action="${act}" data-${key}="${esc(val)}">${esc(label)}</button>`;
  return `
  <div class="row noprint"><h1 style="margin-right:auto">📷 Photo report <small>${list.length}</small></h1>
    <a class="btn small primary" href="#/new/photo">＋ Add photo</a></div>
  <div class="printonly"><h1>SNU Greenhouse — photo report</h1><p>${esc(S.recFilter.gh === 'all' ? 'All greenhouses' : S.recFilter.gh)} · ${f.days === 'all' ? 'all dates' : 'last ' + f.days + ' days'} · printed ${esc(niceDate(today()))}</p></div>
  ${ghFilter(S.recFilter.gh, 'photos')}
  <div class="filters noprint">${[['7', '7 days'], ['30', '30 days'], ['120', '120 days'], ['all', 'All time']].map(([v, l]) => chip('ph-days', 'v', v, l, f.days === v)).join('')}</div>
  <div class="filters noprint">${chip('ph-sec', 'v', 'all', 'All sections', f.sec === 'all')}${secs.map(x => chip('ph-sec', 'v', x, x, f.sec === x)).join('')}</div>
  ${isSup() ? `<div class="actions noprint"><button class="btn small" data-action="print">🖨 Print / PDF</button><button class="btn small" data-action="export-photos">⬇ Excel (CSV)</button></div>
    <p class="hint noprint">For the PDF, wait until all photos have loaded (internet needed), then Print → Save as PDF.</p>` : ''}
  ${list.length ? `<div class="photogrid">${list.slice(0, 120).map(r => {
    const notes = photoNotes(r.id);
    return `<article class="card photocard">
      <a href="#/view/${encodeURIComponent(r.id)}">${photoTag(r.data.photo)}</a>
      <div class="pc-head"><b>${esc(photoSection(r))}</b><small>${esc(niceDate(r.date))} · ${esc(r.gh === 'All' ? 'Both greenhouses' : r.gh)} · 📷 ${esc(r.by || '')}</small></div>
      ${photoNote(r) ? `<p class="pc-note">${esc(photoNote(r))}</p>` : ''}
      ${notes.length ? `<ul class="pc-notes">${notes.map(n => `<li><b>${esc(n.by || '')}</b> <small>${esc(niceDate(n.date))}</small>: ${esc(n.data.text)}
        ${n.owner === S.settings.username || isSup() ? `<button class="linkbtn noprint" data-action="del-pnote" data-id="${esc(n.id)}" title="Delete this note">✕</button>` : ''}</li>`).join('')}</ul>` : ''}
      <button class="btn small noprint" data-action="add-pnote" data-id="${esc(r.id)}">💬 Add a note</button>
    </article>`; }).join('')}</div>
    ${list.length > 120 ? '<p class="muted">Showing the latest 120 photos. Narrow the dates or sections to see others.</p>' : ''}`
    : `<div class="card muted">No photos for this choice yet. Add one with <b>＋ Add photo</b>, or add a photo in 🔍 Plant health, 🔧 Problem or 📝 Note.</div>`}`;
}
function exportPhotos() {
  const link = v => String(v).startsWith('drive:') ? 'https://drive.google.com/file/d/' + String(v).slice(6) + '/view' : '(not synced yet)';
  const rows = [['Date', 'Greenhouse', 'Section', 'Added by', 'Note', 'Later notes', 'Photo link (Google Drive)', 'Record id']].concat(photoRecords().map(r =>
    [r.date, r.gh, photoSection(r), r.by || '', photoNote(r), photoNotes(r.id).map(n => `${n.by} (${n.date}): ${n.data.text}`).join(' | '), link(r.data.photo), r.id]));
  download(`snu-photo-report-${today()}.csv`, '\ufeff' + rows.map(row => row.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n'), 'text/csv');
}

/* ---------- PEST & DISEASE HELPER ---------- */
function renderPests() {
  const sel = S.pestSym || 'all';
  const list = PESTS.filter(p => sel === 'all' || p.sym.includes(sel));
  const loggedIn = !!S.settings.token;
  return `
  <h1>🐛 Pest & disease helper</h1>
  ${loggedIn ? `<div class="card aicard">
    <h3>🤖 Ask the AI about a photo <small>(online)</small></h3>
    <p class="muted">Take a close, sharp photo in daylight (one leaf or fruit, both sides if you can). The AI gives the likely cause and what to check. It can be wrong: always check with the guide below and the supervisor, and never spray because of the AI alone.</p>
    <form data-form="aiask">
      <div class="field"><label for="ai_photo">Photo</label><input id="ai_photo" type="file" accept="image/*" data-aiphoto>
        <input type="hidden" name="image"><img class="photo-prev" id="aiPrev" alt="" hidden></div>
      <div class="field"><label for="ai_q">What do you see? <small>(optional)</small></label><textarea id="ai_q" name="question" placeholder="e.g. yellow spots on older leaves in Greenhouse B, started 3 days ago"></textarea></div>
      <button class="btn primary" type="submit">🤖 Ask the AI</button>
    </form>
    <div id="aiAnswer"></div>
  </div>` : ''}
  <h2>Guide: what do you see?</h2>
  <div class="filters"><button class="chip ${sel === 'all' ? 'on' : ''}" data-action="pest-sym" data-v="all">All (${PESTS.length})</button>${SYMPTOMS.map(s => `<button class="chip ${sel === s.key ? 'on' : ''}" data-action="pest-sym" data-v="${s.key}">${esc(s.label)}</button>`).join('')}</div>
  ${list.map(p => `<details class="card help pest" id="p-${p.key}"><summary><b>${p.icon} ${esc(p.name)}</b> <small>${esc(p.kind)}</small></summary><div class="helpbody">
    <p><b>👀 What you see:</b> ${esc(p.look)}</p>
    <p><b>❓ Why it happens:</b> ${esc(p.why)}</p>
    <p><b>🛡️ Prevent:</b> ${esc(p.prevent)}</p>
    <p><b>✅ What to do:</b> ${esc(p.act)}</p>
    ${loggedIn ? `<div class="actions"><button class="btn small primary" data-action="pest-record" data-k="${p.key}">📝 Record this (Plant health)</button></div>` : ''}
  </div></details>`).join('')}
  <p class="hint">Summaries for training. Sprays: only products approved by the supervisor, at the label dose, with protective clothing, and respecting the PHI. More in <a href="#/learn">📚 Reading corner</a>.</p>`;
}
// Tiny, safe formatter for the AI's answer: escapes everything, then **bold**, headings and "- " bullets.
function aiHtml(text) {
  return esc(text).split(/\n{2,}/).map(par => {
    const lines = par.split('\n');
    if (lines.every(l => /^\s*[-*•]\s+/.test(l))) return '<ul>' + lines.map(l => '<li>' + l.replace(/^\s*[-*•]\s+/, '') + '</li>').join('') + '</ul>';
    return '<p>' + lines.map(l => /^\s*[-*•]\s+/.test(l) ? '• ' + l.replace(/^\s*[-*•]\s+/, '') : l.replace(/^#+\s*/, '')).join('<br>') + '</p>';
  }).join('').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}
async function submitAiAsk(form) {
  const image = form.elements.image.value, question = form.elements.question.value.trim();
  if (!image && !question) { toast('Add a photo or describe what you see.'); return; }
  if (!navigator.onLine) { toast('The AI needs internet. Use the guide below, or record Plant health with a photo.'); return; }
  const btn = form.querySelector('button[type=submit]'), box = $('#aiAnswer');
  btn.disabled = true; btn.textContent = '⏳ Asking…';
  const gh = S.recFilter.gh !== 'all' ? S.recFilter.gh : (localStorage.getItem('lastGh') || S.settings.greenhouses[0]);
  try {
    const r = await Sync.api('ai', { image, question, lang: I18N.lang, context: `cucumber, ${gh}, ${autoStage(gh, today()) || 'stage unknown'}` });
    S.aiLast = { image, question, answer: r.answer };
    box.innerHTML = `<div class="alert info aiout" data-notr>${aiHtml(r.answer)}</div>
      <p class="hint">AI answer (Google Gemini) — a suggestion, not a diagnosis.</p>
      <div class="actions"><button class="btn small primary" data-action="ai-save">📝 Save as Plant health record</button></div>`;
  } catch (e) {
    box.innerHTML = `<div class="alert warn">${esc(/fetch|network|load failed/i.test(e.message) ? 'Cannot reach the server. Check the internet.' : e.message)}</div>`;
  } finally { btn.disabled = false; btn.textContent = '🤖 Ask the AI'; }
}

/* ---------- READING CORNER ---------- */
function renderLearn(key) {
  const own = records().filter(r => r.type === 'topic').sort((a, b) => b.createdAt - a.createdAt);
  return `
  <div class="row"><h1 style="margin-right:auto">📚 Reading corner</h1>${isSup() ? '<a class="btn small primary" href="#/new/topic">＋ Add a topic</a>' : ''}</div>
  <p class="muted">Short notes about cucumber and greenhouse work, summarised from guidelines and manuals. Read one a day! See also <a href="#/pests">🐛 Pest & disease helper</a> and <a href="#/help?s=fert">🧪 Fertilizer guide</a>.</p>
  ${own.length ? `<h2>From your supervisor</h2>${own.map(r => `<details class="card help" ${key === r.id ? 'open' : ''}><summary><b>📌 ${esc(r.data.title)}</b> <small>${esc(r.by || '')} · ${esc(niceDate(r.date))}</small></summary>
    <div class="helpbody"><p style="white-space:pre-line">${esc(r.data.text)}</p>${r.data.source ? `<p class="hint">Source: ${/^https?:\/\//.test(r.data.source) ? `<a href="${esc(r.data.source)}" target="_blank" rel="noopener">${esc(r.data.source)}</a>` : esc(r.data.source)}</p>` : ''}
    ${canEdit(r) ? `<a class="btn small" href="#/edit/${encodeURIComponent(r.id)}">✏️ Edit</a>` : ''}</div></details>`).join('')}<h2>Topics</h2>` : ''}
  ${LEARN.map(t => `<details class="card help" id="l-${t.key}" ${key === t.key ? 'open' : ''}><summary><b>${t.icon} ${esc(t.title)}</b></summary>
    <div class="helpbody" data-notr>${t.body}<p class="hint">Sources: ${esc(t.src)}</p></div></details>`).join('')}
  <p class="hint">Training summaries in our own words — always follow product labels and the supervisor. Somali versions of these notes can be added by supervisors with ＋ Add a topic.</p>`;
}

/* ---------- AGRI COMPANIES (Mogadishu) ---------- */
function companyList() {
  const catByLabel = Object.fromEntries(COMPANY_CATS.map(c => [c[2], c[0]]));
  const own = records().filter(r => r.type === 'company').map(r => ({
    rec: r, name: r.data.name, cats: [catByLabel[r.data.cat] || 'inputs'], offers: r.data.offers || '', address: r.data.address || '',
    phones: (r.data.phone || '').split(/[,;/]/).map(s => s.trim()).filter(Boolean), wa: r.data.whatsapp || '',
    email: r.data.email || '', web: /facebook\.com/i.test(r.data.website || '') ? '' : (r.data.website || ''),
    fb: /facebook\.com/i.test(r.data.website || '') ? r.data.website : '', note: r.data.note || '', by: r.by, checked: niceDate(r.date)
  }));
  return own.concat(COMPANIES);
}
function telHref(p) { return 'tel:' + String(p).replace(/[^\d+]/g, ''); }
function waHref(p) { return 'https://wa.me/' + String(p).replace(/\D/g, ''); }
function prettyPhone(p) { const d = String(p).replace(/[^\d+]/g, ''); const m = d.match(/^\+252(\d{2})(\d{3})(\d+)$/); return m ? `+252 ${m[1]} ${m[2]} ${m[3]}` : String(p); }
function linkUrl(u) { return /^https?:\/\//i.test(u) ? u : 'https://' + u; }
function renderCompanies() {
  const cat = S.coCat || 'all';
  const list = companyList().filter(c => cat === 'all' || c.cats.includes(cat));
  const counts = {}; companyList().forEach(c => c.cats.forEach(k => { counts[k] = (counts[k] || 0) + 1; }));
  const chip = (k, label) => `<button class="chip ${cat === k ? 'on' : ''}" data-action="co-cat" data-v="${k}">${label}</button>`;
  const card = c => {
    const cats = c.cats.map(k => COMPANY_CAT[k] ? `<span class="tag">${COMPANY_CAT[k][1]} <span>${esc(COMPANY_CAT[k][2])}</span></span>` : '').join(' ');
    const btns = [
      ...c.phones.map(p => `<a class="btn small" href="${telHref(p)}">📞 ${esc(prettyPhone(p))}</a>`),
      c.wa ? `<a class="btn small" href="${esc(waHref(c.wa))}" target="_blank" rel="noopener">💬 WhatsApp</a>` : '',
      c.email ? `<a class="btn small" href="mailto:${esc(c.email)}">✉️ E-mail</a>` : '',
      c.web ? `<a class="btn small" href="${esc(linkUrl(c.web))}" target="_blank" rel="noopener">🌐 Website</a>` : '',
      c.fb ? `<a class="btn small" href="${esc(linkUrl(c.fb))}" target="_blank" rel="noopener">📘 Facebook</a>` : ''
    ].join('');
    const search = [c.name, c.offers, c.address, c.note, ...c.cats.map(k => COMPANY_CAT[k] ? COMPANY_CAT[k][2] : '')].join(' ').toLowerCase();
    return `<div class="card cocard" data-s="${esc(search)}">
      <div class="row"><h3 style="margin:0;margin-right:auto" data-notr>${c.rec ? '📌 ' : ''}${esc(c.name)}</h3>${c.rec && canEdit(c.rec) ? `<a class="btn small" href="#/edit/${encodeURIComponent(c.rec.id)}">✏️</a>` : ''}</div>
      <div class="cotags">${cats}</div>
      ${c.offers ? `<p class="pc-note" data-notr>${esc(c.offers)}</p>` : ''}
      ${c.address ? `<p class="muted" style="margin:.2rem 0">📍 <span data-notr>${esc(c.address.replace(/[.\s]+$/, ''))}</span>${/mogadishu/i.test(c.address) ? '' : ', Mogadishu'}</p>` : ''}
      ${btns ? `<div class="row wrap cobtns">${btns}</div>` : '<p class="hint">No public phone or e-mail.</p>'}
      ${c.note ? `<p class="alert" style="margin:.4rem 0 0">⚠️ <span data-notr>${esc(c.note)}</span></p>` : ''}
      <p class="hint" style="margin:.35rem 0 0">${c.rec ? `Added by ${esc(c.rec.by || '')} · ${esc(c.checked || '')}` : `Checked ${esc(c.checked || '')}${c.active ? ' · ' + `<span data-notr>${esc(c.active)}</span>` : ''}${c.since ? ' · since ' + esc(c.since) : ''} · <a href="${esc(c.src)}" target="_blank" rel="noopener">source</a>`}</p>
    </div>`;
  };
  return `
  <div class="row"><h1 style="margin-right:auto">🏢 Agri companies — Mogadishu</h1>${isSup() ? '<a class="btn small primary" href="#/new/company">＋ Add a company</a>' : ''}</div>
  <p class="muted">Suppliers, buyers and services for our greenhouses, collected from public sources (company websites, the Ministry, business listings) in December 2026. Phone numbers change — call before you go. SNU does not recommend any one company.</p>
  <input type="search" data-action="co-search" placeholder="Search: seeds, drip, fertilizer, solar, Hodan…" value="" style="margin-bottom:.5rem">
  <div class="chips">${chip('all', `<span>All</span> (${companyList().length})`)}${COMPANY_CATS.filter(c => counts[c[0]]).map(c => chip(c[0], `${c[1]} <span>${esc(c[2])}</span> (${counts[c[0]]})`)).join('')}</div>
  <div class="cogrid">${list.map(card).join('')}</div>
  <p class="hint">Know a good supplier, or found a wrong number? ${isSup() ? 'Use ＋ Add a company, or ✏️ on your own entries.' : 'Tell your supervisor — they can add it here.'}</p>`;
}

/* ---------- RESOURCES (training + our papers) ---------- */
function renderResources() {
  const own = records().filter(r => r.type === 'resource').sort((a, b) => b.createdAt - a.createdAt);
  const ownPapers = own.filter(r => r.data.kind === 'Published paper');
  const ownOther = own.filter(r => r.data.kind !== 'Published paper');
  const ext = u => /^https?:/i.test(u);
  const link = (u, label) => u ? `<a class="btn small" href="${esc(u)}"${ext(u) ? ' target="_blank" rel="noopener"' : ''}>${label}</a>` : '';
  const ownCard = r => `<div class="card res"><b data-notr>🎓 ${esc(r.data.title)}</b> <span class="tag">${esc(r.data.kind || '')}</span>
    ${r.data.note ? `<p class="pc-note" data-notr>${esc(r.data.note)}</p>` : ''}
    <div class="row wrap cobtns">${link(r.data.url ? (ext(r.data.url) || r.data.url.startsWith('#') ? r.data.url : 'https://' + r.data.url) : '', '🔗 Open')}${canEdit(r) ? `<a class="btn small" href="#/edit/${encodeURIComponent(r.id)}">✏️</a>` : ''}</div>
    <p class="hint" style="margin:.3rem 0 0">Added by ${esc(r.by || '')} · ${esc(niceDate(r.date))}</p></div>`;
  return `
  <div class="row"><h1 style="margin-right:auto">🎓 Resources</h1>${isSup() ? '<a class="btn small primary" href="#/new/resource">＋ Add a resource</a>' : ''}</div>
  <p class="muted">Our own research from these greenhouses, and free training materials. The papers are open access (Creative Commons) — read them, share them, use them in training.</p>
  <h2>📄 Our published research</h2>
  ${PAPERS.map(p => `<div class="card paper">
    <div class="cotags"><span class="tag">${p.tag}</span><span class="tag">${p.year}</span><span class="tag">Open access</span></div>
    <h3 data-notr>${esc(p.title)}</h3>
    <p class="hint" data-notr style="margin:.1rem 0">${esc(p.authors)} · <i>${esc(p.journal)}</i> ${p.year}; ${esc(p.cite)}</p>
    <details class="more"><summary>What we found</summary><p data-notr>${esc(p.finding)}</p></details>
    <div class="row wrap cobtns">${link(p.pdf, '📄 Read PDF')}${link(p.page, '🌐 Journal page')}${link('https://doi.org/' + p.doi, 'DOI')}</div>
  </div>`).join('')}
  ${ownPapers.map(ownCard).join('')}
  <h2>📗 Training materials</h2>
  <div class="reslist">${TRAINING.map(t => `<a class="card res reslink" href="${esc(t.url)}"${ext(t.url) ? ' target="_blank" rel="noopener"' : ''}>
    <span class="resico">${t.icon}</span><span><b data-notr>${esc(t.title)}</b><small>${esc(t.note)}</small></span></a>`).join('')}</div>
  ${ownOther.length ? `<h2>📌 Added by the supervisors</h2>${ownOther.map(ownCard).join('')}` : ''}
  <p class="hint">PDFs open on the journal's website (internet needed). ${isSup() ? 'Add new papers, trainings or videos with ＋ Add a resource.' : 'Found a good manual or video? Tell your supervisor.'}</p>`;
}

/* ---------- MARKET PRICES ---------- */
function renderMarket() {
  const all = records().filter(r => r.type === 'mprice' && r.data.price !== '' && r.data.price != null).sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.createdAt - a.createdAt);
  const crop = S.mkCrop || 'all';
  const list = all.filter(r => crop === 'all' || r.data.crop === crop);
  const crops = [...new Set(all.map(r => r.data.crop))];
  // Latest price per crop + market + unit + currency, with the change since the one before.
  const latest = {};
  list.forEach(r => {
    const k = [r.data.crop, r.data.market, r.data.unit || 'kg', r.data.currency, r.data.pricetype || ''].join('|');
    if (!latest[k]) latest[k] = { r, prev: null }; else if (!latest[k].prev) latest[k].prev = r;
  });
  const rows = Object.values(latest).map(({ r, prev }) => {
    const p = Number(r.data.price), q = prev ? Number(prev.data.price) : null;
    const ch = q ? (p > q ? `<span class="bad-t">▲ ${Math.round((p - q) / q * 100)}%</span>` : p < q ? `<span class="ok-t">▼ ${Math.round((q - p) / q * 100)}%</span>` : '＝') : '';
    return `<tr><td>${esc(r.data.crop)}</td><td>${esc(r.data.market)}<br><small>${esc((r.data.pricetype || '').split(' (')[0])}</small></td><td><b>${esc(String(r.data.price))} ${esc(r.data.currency)}</b>/${esc(r.data.unit || 'kg')}</td><td>${ch}</td><td>${esc(niceDate(r.date))}<br><small>${esc(r.by || '')}</small></td></tr>`;
  }).join('');
  const chip = (k, label) => `<button class="chip ${crop === k ? 'on' : ''}" data-action="mk-crop" data-v="${esc(k)}">${label}</button>`;
  return `
  <div class="row"><h1 style="margin-right:auto">📈 Market prices — Mogadishu</h1><a class="btn small primary" href="#/new/mprice">🏷️ Log a price</a></div>
  <p class="muted">No free website gives daily vegetable prices for Mogadishu, so the team keeps its own: when you pass a market (or sell our cucumbers), log the price. Once a week is enough to see the trend.</p>
  ${crops.length ? `<div class="chips">${chip('all', 'All')}${crops.map(c => chip(c, esc(c))).join('')}</div>` : ''}
  ${rows ? `<div class="card" style="overflow-x:auto"><table class="data"><tr><th>Crop</th><th>Market</th><th>Latest price</th><th>Change</th><th>When</th></tr>${rows}</table>
    <p class="hint">Change = compared with the price logged before it, same crop, market and unit. ▲ dearer · ▼ cheaper.</p></div>`
    : '<div class="card muted">No prices logged yet. Tap 🏷️ Log a price — cucumber at Bakaara is a good start.</div>'}
  ${list.length > 1 ? `<details class="more"><summary>All logged prices (${list.length})</summary><ul class="list">${list.slice(0, 60).map(recordRow).join('')}</ul></details>` : ''}
  <h2>🌾 Official price data (staple foods)</h2>
  <div class="reslist">${MARKET_SOURCES.map(t => `<a class="card res reslink" href="${esc(t.url)}" target="_blank" rel="noopener"><span class="resico">${t.icon}</span><span><b data-notr>${esc(t.title)}</b><small>${esc(t.note)}</small></span></a>`).join('')}</div>
  <p class="hint">Also see <a href="#/companies">🏢 Agri companies</a> for buyers, and <a href="#/resources">🎓 Resources</a> — our study found buyers pay more for GAP tomatoes.</p>`;
}

/* ---------- SCHEDULE ---------- */
function renderSchedule() {
  const day = S.schedDay || today();
  const start = addDays(today(), -1);
  const gh = S.recFilter.gh;
  const all = tasks().filter(t => ghMatch(t.gh, gh));
  let week = '';
  for (let i = 0; i < 7; i++) {
    const d = addDays(start, i);
    const n = occurrencesOn(all, d).length;
    const dt = parseYmd(d);
    week += `<div class="day ${d === day ? 'sel' : ''}" data-action="sched-day" data-day="${d}">${dt.toLocaleDateString(I18N.locale, { weekday: 'short' })}<b>${dt.getDate()}</b><span class="n">${n} task${n === 1 ? '' : 's'}</span></div>`;
  }
  const occ = occurrencesOn(all, day);
  const sorted = all.slice().sort((a, b) => (a.data.time || '').localeCompare(b.data.time || ''));
  return `
  <div class="row"><h1>Tasks & schedule</h1><span class="spacer"></span>${canPlan() ? '<a class="btn primary small" href="#/task/new">＋ Task</a>' : ''}</div>
  ${ghFilter(gh, 'schedule')}
  <div class="week">${week}</div>
  <div class="row"><h2 style="margin:0">${esc(niceDate(day))}</h2><span class="spacer"></span>
    <input type="date" value="${day}" data-action="sched-pick" style="max-width:11rem"></div>
  <p class="muted" style="margin:.3rem 0">Farm day: 🌅 Morning 7–9 AM · ☀️ Noon 12–1 PM · 🌇 Afternoon 4–6 PM</p>
  ${occ.length ? sessionGroups(occ, day) : '<p class="muted">No tasks on this day.</p>'}
  ${canPlan() ? `<a class="btn small" href="#/task/new?day=${day}">＋ Assign a task on ${esc(niceDate(day))}</a>` : ''}
  <div class="card" style="margin-top:1rem">
    <h3>Reminders</h3>
    <p class="muted" style="margin:.2rem 0 .6rem">Best: connect your phone calendar — every morning at 6:30 it shows the day's farm plan, and it rings before each of your tasks, even with no internet.</p>
    <div class="row wrap">
      <button class="btn small primary" data-action="calendar">📅 Connect my calendar</button>
      <button class="btn small" data-action="enable-notify">🔔 ${S.settings.notify ? 'App reminders are on — test' : 'Turn on app reminders'}</button>
      ${isSup() ? '<a class="btn small" href="#/template">🌱 Load season plan</a>' : ''}
    </div>
    <div id="calBox"></div>
  </div>
  <h2>All planned tasks <small>${sorted.length}</small></h2>
  ${isLeader() ? '<p class="muted">🎖️ As intern leader you can assign tasks to the team (and yourself) and change the tasks you made. Tasks from the supervisor are shown without a link.</p>'
    : !isSup() ? '<p class="muted">The supervisor and the intern leader plan the tasks. Tick a task when you finish it, or tap Record.</p>' : ''}
  ${sorted.length ? `<ul class="list">${sorted.map(t => {
    const cat = TASK_CAT_BY_KEY[t.data.cat] || TASK_CAT_BY_KEY.other;
    const rt = TYPE_BY_KEY[cat.record];
    const ses = SESSION_BY_KEY[sessionOf(t)];
    const inner = `<span class="ico">${rt ? rt.icon : '📋'}</span>
      <div class="main"><b>${esc(t.data.title)}</b><small>${ses.icon} ${ses.label} ${esc(t.data.time || '')} · ${esc(repeatLabel(t))} · from ${esc(t.date)}</small><small>${esc(t.gh || 'All')} · 👤 ${esc(assigneeText(t))}${t.data.paused ? ' · ⏸ paused' : ''}${t.by ? ' · planned by ' + esc(t.by) : ''}</small>${!canEditTask(t) && t.data.instructions ? `<small>${esc(t.data.instructions)}</small>` : ''}</div>
      <span class="dot ${t.synced === 0 ? 'pending' : ''}"></span>`;
    return canEditTask(t) ? `<li><a class="item" href="#/task/${encodeURIComponent(t.id)}">${inner}</a></li>` : `<li class="item">${inner}</li>`;
  }).join('')}</ul>` : `<div class="card muted">${isSup() ? 'No tasks yet. Add one, or load the season plan built from the Spring 2026 activity plans.' : 'No tasks planned yet.'}</div>`}`;
}

function renderTaskForm(id, params) {
  const t = id && id !== 'new' ? S.items.find(i => i.id === id) : null;
  const d = t ? t.data : { repeat: 'none', time: '07:00', session: 'morning', remindMin: S.settings.remindMin, cat: 'other', assignees: [] };
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const ghOpts = ['All', ...S.settings.greenhouses];
  const ses = t ? sessionOf(t) : (d.session || 'morning');
  const who = Array.isArray(d.assignees) ? d.assignees : [];
  const everyone = !who.length || who.includes('*');
  const team = (S.team || []).filter(u => u.role === 'intern' || u.leader || u.username === S.settings.username)
    .sort((a, b) => (b.leader - a.leader) || String(a.name).localeCompare(b.name));
  return `
  <form data-form="task" data-id="${t ? esc(t.id) : ''}">
    <h1>${t ? 'Edit task' : 'New task'}</h1>
    <div class="field"><label class="req" for="t_title">Task</label><input id="t_title" name="title" type="text" value="${esc(d.title || '')}" placeholder="e.g. Fertigation 15-30-15" required></div>
    <div class="field"><span class="lbl">Who does it?</span>
      <div class="chips" data-chips="assignees" data-multi="1">
        <button type="button" class="chip ${everyone ? 'on' : ''}" data-val="*">👥 Everyone</button>
        ${team.map(u => `<button type="button" class="chip ${!everyone && who.includes(u.username) ? 'on' : ''}" data-val="${esc(u.username)}">${u.leader ? '🎖️ ' : ''}${esc(u.name)}${u.username === S.settings.username ? ' (me)' : ''}</button>`).join('')}
      </div>
      <div class="hint">${team.length ? 'Pick one or more people, or Everyone for the whole team\'s daily routine.' : 'The team list appears after the first sync with internet.'}</div></div>
    <div class="field"><span class="lbl">Session</span>
      <div class="chips" data-chips="session" data-multi="0">${FARM_SESSIONS.map(s => `<button type="button" class="chip ${s.key === ses ? 'on' : ''}" data-val="${s.key}" data-from="${s.from}">${s.icon} ${s.label} <small>${s.hours}</small></button>`).join('')}</div></div>
    <div class="grid2">
      <div class="field"><label for="t_cat">Type of work</label><select id="t_cat" name="cat">${TASK_CATEGORIES.map(c => `<option value="${c.key}" ${c.key === d.cat ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></div>
      <div class="field"><label for="t_gh">Greenhouse</label><select id="t_gh" name="gh">${ghOpts.map(g => `<option ${g === (t ? t.gh : 'All') ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></div>
      <div class="field"><label class="req" for="t_date">${t ? 'Start date' : 'Date (first day)'}</label><input id="t_date" name="date" type="date" value="${esc(t ? t.date : (params.day || today()))}"></div>
      <div class="field"><label for="t_time">Time</label><input id="t_time" name="time" type="time" value="${esc(d.time || '')}"></div>
    </div>
    <div class="field"><label for="t_repeat">Repeat</label>
      <select id="t_repeat" name="repeat">
        <option value="none" ${d.repeat === 'none' || !d.repeat ? 'selected' : ''}>Once</option>
        <option value="daily" ${d.repeat === 'daily' ? 'selected' : ''}>Every day</option>
        <option value="everyN" ${d.repeat === 'everyN' ? 'selected' : ''}>Every few days</option>
        <option value="weekly" ${d.repeat === 'weekly' ? 'selected' : ''}>On chosen weekdays</option>
      </select></div>
    <div class="field" data-rep="everyN"><label for="t_n">Every how many days?</label><input id="t_n" name="n" type="number" min="1" value="${esc(d.n || 4)}"></div>
    <div class="field" data-rep="weekly"><span class="lbl">Weekdays</span><div class="chips" data-chips="weekdays" data-multi="1">${names.map((n, i) => `<button type="button" class="chip ${(d.weekdays || []).includes(i) ? 'on' : ''}" data-val="${i}">${n}</button>`).join('')}</div></div>
    <div class="field" data-rep="until"><label for="t_until">Repeat until (optional)</label><input id="t_until" name="until" type="date" value="${esc(d.until || '')}"></div>
    <div class="field"><label for="t_remind">Remind (minutes before)</label><input id="t_remind" name="remindMin" type="number" min="0" value="${esc(d.remindMin ?? S.settings.remindMin)}"></div>
    <div class="field"><label for="t_instr">Instructions</label><textarea id="t_instr" name="instructions" placeholder="Rates, rows, safety…">${esc(d.instructions || '')}</textarea></div>
    ${t ? `<div class="field"><label><input type="checkbox" name="paused" ${d.paused ? 'checked' : ''}> Pause this task (keep it but hide it)</label></div>` : ''}
    <div class="sticky-actions">
      ${t ? `<button type="button" class="btn danger" data-action="delete-task" data-id="${esc(t.id)}">🗑</button>` : ''}
      <a class="btn" href="#/schedule">Cancel</a>
      <button type="submit" class="btn primary">💾 Save task</button>
    </div>
  </form>`;
}
function syncRepeatFields(form) {
  const rep = form.elements.repeat.value;
  $$('[data-rep]', form).forEach(el => {
    const k = el.dataset.rep;
    el.style.display = (k === rep || (k === 'until' && rep !== 'none')) ? '' : 'none';
  });
}
async function submitTask(form) {
  const id = form.dataset.id;
  const old = id ? S.items.find(i => i.id === id) : null;
  const title = form.elements.title.value.trim();
  if (!title) { toast('Write what the task is'); return; }
  const repeat = form.elements.repeat.value;
  const weekdays = $$('[data-chips="weekdays"] .chip.on', form).map(b => Number(b.dataset.val));
  if (repeat === 'weekly' && !weekdays.length) { toast('Choose at least one weekday'); return; }
  let assignees = $$('[data-chips="assignees"] .chip.on', form).map(b => b.dataset.val);
  if (!assignees.length || assignees.includes('*')) assignees = ['*'];
  const session = (($('[data-chips="session"] .chip.on', form) || {}).dataset || {}).val || 'morning';
  const item = old ? Object.assign({}, old) : { id: uid('task'), kind: 'task', type: 'task' };
  item.gh = form.elements.gh.value;
  item.date = form.elements.date.value || today();
  item.data = Object.assign({}, old ? old.data : {}, {
    title, cat: form.elements.cat.value, session, time: form.elements.time.value || SESSION_BY_KEY[session].from, repeat,
    n: Number(form.elements.n.value) || 1, weekdays, until: form.elements.until.value,
    assignees, assignee: assignees[0] === '*' ? 'Everyone' : assignees.map(teamName).join(', '),
    remindMin: Number(form.elements.remindMin.value) || 0,
    instructions: form.elements.instructions.value.trim(), paused: form.elements.paused ? form.elements.paused.checked : false
  });
  await saveItem(item);
  toast('Task saved ✔');
  location.hash = '#/schedule';
}

function renderTemplate() {
  return `
  <h1>Load season plan</h1>
  <p class="muted">Creates the routine tasks from the Greenhouse A Spring 2026 plans: irrigation 3× a day that <b>follows the crop stage</b> — ${CROP_STAGES.map(st => `${st.icon} ${esc(st.label.toLowerCase())} ${['morning', 'noon', 'afternoon'].map((s, i) => stageMinutes([30, 15, 30][i], st.key)).join('/')} min`).join(', ')} — daily climate reading and GAP hygiene check, germination counts, scouting twice a week, pruning & weeding every Saturday, fertigation (3 kg 15-30-15 in 200 L) and foliar feeding every 4 days, pesticide only when scouting shows need, harvest every 4 days, and emitter checks at installation, mid-season and end. You can edit or pause any task afterwards.</p>
  <form class="card" data-form="template">
    <div class="field"><label for="tp_gh">Greenhouse</label><select id="tp_gh" name="gh">${S.settings.greenhouses.map(g => `<option>${esc(g)}</option>`).join('')}</select></div>
    <div class="field"><label for="tp_date">Sowing / transplanting date (day 0)</label><input id="tp_date" name="date" type="date" value="${today()}"></div>
    <div class="field"><span class="lbl">Who does these tasks?</span>
      <div class="chips" data-chips="assignees" data-multi="1"><button type="button" class="chip on" data-val="*">👥 Everyone</button>
      ${(S.team || []).filter(u => u.role === 'intern').map(u => `<button type="button" class="chip" data-val="${esc(u.username)}">${u.leader ? '🎖️ ' : ''}${esc(u.name)}</button>`).join('')}</div>
      <div class="hint">You or the intern leader can change who does each task later.</div></div>
    <ul class="list">${SEASON_TEMPLATE.map((t, i) => `<li class="item"><input type="checkbox" name="tpl" value="${i}" checked aria-label="Include ${esc(t.title)}">
      <div class="main"><b>${esc(t.title)}</b><small>${SESSION_BY_KEY[t.session || 'morning'].icon} ${esc(t.time)} · day ${t.start}${t.days ? '–' + (t.start + t.days) : ''} · ${esc(repeatLabel({ data: t }))}</small>
      ${t.stages ? `<small>Minutes by crop stage: ${CROP_STAGES.map(st => `${st.icon} ${stageMinutes(t.prefill.minutes, st.key)}`).join(' → ')}</small>` : ''}</div></li>`).join('')}</ul>
    <div class="actions"><a class="btn" href="#/schedule">Cancel</a><button class="btn primary" type="submit">Create tasks</button></div>
  </form>`;
}
// Crop stage name for a greenhouse on a date ('' when the sowing date is not set or the crop is not sown yet).
function autoStage(gh, day) { const c = cropStage(gh, day || today()); return c && c.stage ? c.stage.label : ''; }
// Peak minutes per session (flowering & fruiting), from the season plan: 30 / 15 / 30.
const SESSION_PEAK = Object.fromEntries(SEASON_TEMPLATE.filter(t => t.stages).map(t => [t.prefill.session, t.prefill.minutes]));
// Minutes of one irrigation session for a crop stage: peak minutes (fruiting) × Kc(stage) ÷ Kc(fruiting).
const stageMinutes = (peak, key) => Math.max(1, Math.round(peak * stageKc(key) / stageKc('fruit')));
function stageIrrigation(t) {
  const peak = Number((t.prefill || {}).minutes) || 0, end = t.start + (t.days || 120);
  return CROP_STAGES.filter(st => st.from <= end).map(st => {
    const min = stageMinutes(peak, st.key);
    return {
      title: `${t.title} · ${st.icon} ${st.label}`, stage: st.key,
      startDay: Math.max(t.start, st.from), until: Math.min(end, st.to),
      instructions: `${st.icon} ${st.label} (days ${st.from}${st.to === Infinity ? '+' : '–' + st.to}): ${st.water} watering — irrigate ${min} minutes. ${st.tip} ${t.instructions}`,
      prefill: Object.assign({}, t.prefill, { minutes: min })
    };
  });
}
async function submitTemplate(form) {
  const gh = form.elements.gh.value;
  const day0 = form.elements.date.value || today();
  let assignees = $$('[data-chips="assignees"] .chip.on', form).map(b => b.dataset.val);
  if (!assignees.length || assignees.includes('*')) assignees = ['*'];
  const who = assignees[0] === '*' ? 'Everyone' : assignees.map(teamName).join(', ');
  const picks = $$('input[name="tpl"]:checked', form).map(i => SEASON_TEMPLATE[Number(i.value)]);
  // Loading the plan again for the same greenhouse would double the tasks: offer to replace the old plan's tasks.
  const old = tasks().filter(t => t.gh === gh && picks.some(p => t.data.title === p.title || t.data.title.startsWith(p.title + ' · ')));
  if (old.length && confirm(`${gh} already has ${old.length} task${old.length === 1 ? '' : 's'} from an earlier season plan. Replace them with the new plan? (Recommended — otherwise the tasks appear twice. Records already saved are kept.)`)) {
    for (const t of old) await saveItem(Object.assign({}, t, { deleted: true }));
  }
  let made = 0;
  for (const t of picks) {
    // Irrigation follows the crop stage: one task per stage with its own minutes.
    const parts = t.stages ? stageIrrigation(t) : [{ title: t.title, startDay: t.start, until: t.days ? t.start + t.days : null, instructions: t.instructions, prefill: t.prefill }];
    for (const p of parts) {
      const start = addDays(day0, p.startDay);
      await saveItem({
        id: uid('task'), kind: 'task', type: 'task', gh, date: start,
        data: { title: p.title, cat: t.cat, session: t.session || '', time: t.time, repeat: t.repeat, n: t.n || 1, weekdays: t.weekdays || [], until: p.until != null ? addDays(day0, p.until) : '', assignees, assignee: who, remindMin: S.settings.remindMin, instructions: p.instructions, prefill: p.prefill || null, stage: p.stage || '' }
      });
      made++;
    }
  }
  // The crop stage (for the water advice) counts from this date.
  if (!(S.settings.sowing || {})[gh] || confirm(`Use ${day0} as the sowing / transplanting date of ${gh} for the irrigation advice?`)) {
    const sowing = Object.assign({}, S.settings.sowing || {}, { [gh]: day0 });
    try { const r = await Sync.api('saveConfig', { config: { sowing } }); applyConfig(S.settings, r.config); await saveSettings(S.settings); }
    catch (e) { /* offline: set it later in Farm settings */ }
  }
  toast(`${made} tasks created for ${gh} ✔`);
  location.hash = '#/schedule';
}

/* ---------- Reminders ---------- */
async function enableNotify() {
  if (!('Notification' in window)) { toast('This browser cannot show notifications. Use the calendar export instead.', 4000); return; }
  let p = Notification.permission;
  if (p !== 'granted') p = await Notification.requestPermission();
  if (p !== 'granted') { toast('Reminders blocked. Allow notifications for this site in the browser settings.', 4500); return; }
  S.settings.notify = true;
  await saveSettings(S.settings);
  await notify('Reminders are on 🔔', 'You will be reminded ' + S.settings.remindMin + ' minutes before each task.', 'test');
  if (S.reg && 'periodicSync' in S.reg) { try { await S.reg.periodicSync.register('daily-tasks', { minInterval: 6 * 3600 * 1000 }); } catch (_) {} }
  route();
}
async function notify(title, body, tag) {
  try {
    if (S.reg && S.reg.showNotification) await S.reg.showNotification(title, { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url: './#/today' } });
    else new Notification(title, { body, tag, icon: 'icons/icon-192.png' });
  } catch (e) { console.warn(e); }
}
function checkReminders() {
  if (!S.settings || !S.settings.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const day = today();
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const mine = occurrencesOn(tasks().filter(isMine), day);
  // Once a day from 6:30: the day's plan for this person, by session.
  if (mins >= 390 && mine.length) {
    DB.metaGet('summary_' + day, false).then(sent => {
      if (sent) return;
      DB.metaSet('summary_' + day, true);
      const body = FARM_SESSIONS.map(s => { const l = mine.filter(t => sessionOf(t) === s.key); return l.length ? `${s.icon} ${s.label} (${s.hours}): ${l.map(t => t.data.title).join(', ')}` : ''; }).filter(Boolean).join('\n');
      notify(`📋 Today's farm plan — ${mine.length} task${mine.length > 1 ? 's' : ''} for you`, body, 'plan-' + day);
    });
  }
  mine.forEach(t => {
    if (!t.data.time || isDone(t.id, day)) return;
    const [h, m] = t.data.time.split(':').map(Number);
    const at = h * 60 + m;
    const before = Number(t.data.remindMin ?? S.settings.remindMin) || 0;
    const key = 'notif_' + t.id + '_' + day;
    if (mins >= at - before && mins <= at + 30 && !localStorage.getItem(key)) {
      localStorage.setItem(key, '1');
      notify(`⏰ ${t.data.time} ${t.data.title}`, `${t.gh || ''}${t.data.instructions ? ' — ' + t.data.instructions : ''}`, key);
    }
  });
}
function exportIcs() {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SNU Greenhouse//Farm Records//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:SNU Greenhouse tasks'];
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  let count = 0;
  // One repeating calendar event per task (RRULE), so the whole season fits in a few events.
  tasks().filter(t => ghMatch(t.gh, S.recFilter.gh) && !t.data.paused && (isSup() || isMine(t))).forEach(t => {
    const d = t.data;
    const lastDay = d.repeat && d.repeat !== 'none' ? (d.until || '9999-12-31') : t.date;
    if (lastDay < today()) return; // finished tasks
    let first = t.date;
    if (d.repeat === 'weekly') { // DTSTART must be one of the chosen weekdays
      for (let i = 0; i < 7 && !taskOccursOn(t, first); i++) first = addDays(first, 1);
    }
    const time = (d.time || '07:00').replace(':', '') + '00';
    const until = d.until ? `;UNTIL=${d.until.replace(/-/g, '')}T235959` : '';
    let rrule = '';
    if (d.repeat === 'daily') rrule = 'RRULE:FREQ=DAILY' + until;
    else if (d.repeat === 'everyN') rrule = `RRULE:FREQ=DAILY;INTERVAL=${Math.max(1, Number(d.n) || 1)}` + until;
    else if (d.repeat === 'weekly') rrule = `RRULE:FREQ=WEEKLY;BYDAY=${(d.weekdays || []).map(i => BYDAY[i]).join(',')}` + until;
    lines.push('BEGIN:VEVENT', `UID:${t.id}@snu-greenhouse`, `DTSTAMP:${stamp}`, `DTSTART:${first.replace(/-/g, '')}T${time}`, 'DURATION:PT30M');
    if (rrule) lines.push(rrule);
    lines.push(`SUMMARY:${icsEsc(d.title + ' (' + (t.gh || 'All') + ')')}`, `DESCRIPTION:${icsEsc(d.instructions)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(d.title)}`, `TRIGGER:-PT${Number(d.remindMin ?? S.settings.remindMin) || 0}M`, 'END:VALARM', 'END:VEVENT');
    count++;
  });
  lines.push('END:VCALENDAR');
  if (!count) { toast('No upcoming tasks to export'); return; }
  download('snu-greenhouse-tasks.ics', lines.join('\r\n'), 'text/calendar');
  toast(`${count} repeating tasks exported with alarms. Open the file to add them to your phone calendar.`, 5000);
}

/* ---------- REPORTS ---------- */
function periodRange(p) {
  const t = today();
  if (p === 'week') return [addDays(t, -6), t];
  if (p === 'month') return [addDays(t, -29), t];
  if (p === 'season') return [addDays(t, -119), t];
  return ['0000-01-01', '9999-12-31'];
}
function renderReports() {
  const [from, to] = periodRange(S.repPeriod);
  const gh = S.repGh;
  const recs = records().filter(r => r.date >= from && r.date <= to && ghMatch(r.gh, gh));
  const by = k => recs.filter(r => r.type === k);
  const sum = (arr, f) => arr.reduce((a, r) => a + (Number(f(r)) || 0), 0);
  const irr = by('irrigation');
  const litres = sum(irr, r => num(r.data.litres) ?? (num(r.data.minutes) != null ? S.settings.emitters * S.settings.flow * r.data.minutes / 60 : 0));
  const estimated = irr.some(r => num(r.data.litres) == null);
  const harv = by('harvest');
  const sales = by('sale');
  const salesKg = sum(sales, r => r.data.kg);
  const revenue = sum(sales, r => (Number(r.data.kg) || 0) * (Number(r.data.price) || 0));
  const sprays = by('spray');
  const costs = sum(by('input'), r => r.data.movement === 'Bought / received' ? r.data.cost : 0) + sum(by('expense'), r => r.data.cost);
  const germ = by('germination').filter(r => r.data.grid && r.data.grid.rate != null).sort((a, b) => b.date.localeCompare(a.date))[0];
  const emit = by('emitter').filter(r => r.data.grid && r.data.grid.mean).sort((a, b) => b.date.localeCompare(a.date))[0];
  // task completion up to today
  let expected = 0, done = 0;
  const firstDay = from < '2000' ? (tasks().map(t => t.date).sort()[0] || today()) : from;
  for (let d = firstDay; d <= to && d <= today(); d = addDays(d, 1)) {
    occurrencesOn(tasks().filter(t => ghMatch(t.gh, gh)), d).forEach(t => { expected++; if (isDone(t.id, d)) done++; });
    if (expected > 50000) break;
  }
  const days = [];
  const chartFrom = from < '2000' ? addDays(to > today() ? today() : to, -29) : from;
  for (let d = chartFrom; d <= (to > today() ? today() : to); d = addDays(d, 1)) days.push(d);
  const harvDaily = days.map(d => sum(harv.filter(r => r.date === d), r => r.data.kg));
  const waterDaily = days.map(d => sum(irr.filter(r => r.date === d), r => num(r.data.litres) ?? (num(r.data.minutes) != null ? S.settings.emitters * S.settings.flow * r.data.minutes / 60 : 0)));
  const periods = [['week', 'Last 7 days'], ['month', 'Last 30 days'], ['season', 'Last 120 days'], ['all', 'All time']];
  const sprayRows = sprays.sort((a, b) => b.date.localeCompare(a.date)).map(r => `<tr><td>${esc(r.date)}</td><td>${esc(r.gh)}</td><td>${esc(productName(r))}<br><small>${esc(r.data.activeIngredient || '')}</small></td><td>${esc(r.data.target || '')}</td><td>${esc(r.data.rate || '')} /16 L × ${esc(r.data.tanks || '')}</td><td>${esc(r.data.phi ?? '')} d → ${r.data.phi !== '' && r.data.phi != null ? esc(addDays(r.date, Number(r.data.phi))) : ''}</td><td>${esc(r.data.operator || r.by)}</td><td>${esc(r.data.ppe || '')}</td></tr>`).join('');
  return `
  <div class="row"><h1>Reports</h1><span class="spacer"></span><a class="btn small primary noprint" href="#/budget">💵 Budget</a></div>
  <div class="filters noprint">${periods.map(([k, l]) => `<button class="chip ${S.repPeriod === k ? 'on' : ''}" data-action="rep-period" data-p="${k}">${l}</button>`).join('')}</div>
  <div class="filters noprint">${['all', ...S.settings.greenhouses].map(g => `<button class="chip ${gh === g ? 'on' : ''}" data-action="rep-gh" data-gh="${esc(g)}">${g === 'all' ? 'All greenhouses' : esc(g)}</button>`).join('')}</div>
  <p class="printonly"><b>SNU Greenhouse — farm record report</b><br>${esc(gh === 'all' ? 'All greenhouses' : gh)} · ${esc(from < '2000' ? 'All time' : from + ' to ' + to)} · printed ${esc(new Date().toLocaleString())}</p>
  ${ghLocHtml(gh) ? `<p class="muted">📍 ${ghLocHtml(gh)}</p>` : ''}
  <div class="stats">
    <div class="stat"><small>💧 Water applied</small><b>${fmt(litres / 1000, 2)} m³</b><small>${irr.length} irrigation sessions${estimated ? ' (some estimated)' : ''}</small></div>
    <div class="stat"><small>🥒 Harvested</small><b>${fmt(sum(harv, r => r.data.kg))} kg</b><small>${harv.length} harvests · reject ${fmt(sum(harv, r => r.data.rejected))} kg</small></div>
    <div class="stat"><small>💰 Sales</small><b>$${fmt(revenue, 2)}</b><small>${fmt(salesKg)} kg · avg $${salesKg ? fmt(revenue / salesKg, 2) : '–'}/kg</small></div>
    <a class="stat" href="#/budget" style="text-decoration:none;color:inherit"><small>💸 Costs</small><b>$${fmt(costs, 2)}</b><small>inputs bought + expenses · open the budget</small></a>
    <div class="stat"><small>🛡️ Sprays</small><b>${sprays.length}</b><small>${activePhi(gh).length} PHI running now</small></div>
    <div class="stat"><small>✅ Tasks done</small><b>${expected ? Math.round(done / expected * 100) + '%' : '–'}</b><small>${done} of ${expected} planned</small></div>
    <div class="stat"><small>🌿 Germination (latest)</small><b>${germ ? germ.data.grid.rate + '%' : '–'}</b><small>${germ ? esc(germ.date + ' · ' + germ.gh) : 'no count yet'}</small></div>
    <div class="stat"><small>🚿 Emitter uniformity</small><b>${emit ? emit.data.grid.eu + '%' : '–'}</b><small>${emit ? 'mean ' + emit.data.grid.mean + ' L/h · ' + esc(emit.date) : 'no check yet'}</small></div>
  </div>
  <h2>Harvest per day (kg)</h2><div class="card chart">${barChart(days, harvDaily, '')}</div>
  <h2>Water per day (litres)</h2><div class="card chart">${barChart(days, waterDaily, 'water')}</div>
  <h2>Water applied vs crop need</h2>
  <div class="card scrollx">${(() => {
    const ghs = S.settings.greenhouses.filter(g => ghMatch(g, gh));
    const rows = days.slice().reverse().map(d => {
      const et0 = et0For(d);
      if (et0 == null) return '';
      const need = ghs.reduce((a, g) => a + waterNeed(g, d, et0).gross, 0);
      const applied = ghs.reduce((a, g) => a + appliedOn(g, d).litres, 0);
      const pct = need ? Math.round(applied / need * 100) : null;
      return `<tr><td>${esc(d)}</td><td>${et0}</td><td>${fmt(need, 0)}</td><td>${fmt(applied, 0)}</td><td style="${pct == null ? '' : pct > 125 ? 'color:#e65100' : pct < 80 ? 'color:var(--bad)' : 'color:var(--green2)'}">${pct == null ? '–' : pct + '%'}</td></tr>`;
    }).join('');
    return rows ? `<table class="data"><tr><th>Date</th><th>ET₀ mm</th><th>Need L</th><th>Applied L</th><th>Applied ÷ need</th></tr>${rows}</table>
      <p class="hint">Need = ET₀ × Kc (cucumber, by crop stage) × ${S.settings.ghFactor} inside factor × ${S.settings.area} m² ÷ 0.9, per greenhouse. Days without automatic weather are left out. 80–125% = 🟢.</p>`
      : '<p class="muted">No automatic weather records in this period yet (they start once the Google script runs).</p>';
  })()}</div>
  <h2>GAP spray register</h2>
  <div class="card scrollx">${sprays.length ? `<table class="data"><tr><th>Date</th><th>GH</th><th>Product</th><th>Target</th><th>Rate</th><th>PHI → safe</th><th>By</th><th>PPE</th></tr>${sprayRows}</table>` : '<p class="muted">No sprays recorded in this period.</p>'}</div>
  <h2>Records in this period</h2>
  <div class="card"><table class="data">${RECORD_TYPES.map(t => { const n = by(t.key).length; return n ? `<tr><td>${t.icon} ${esc(t.label)}</td><td>${n}</td></tr>` : ''; }).join('') || '<tr><td class="muted">No records.</td></tr>'}</table></div>
  <div class="actions noprint">
    <button class="btn primary" data-action="print">🖨 Print / save as PDF</button>
    <button class="btn" data-action="export-csv">⬇ Export records (CSV, opens in Excel)</button>
  </div>`;
}
function barChart(labels, values, cls) {
  const W = 600, H = 170, pad = 24;
  const max = Math.max(1, ...values);
  const bw = (W - pad) / Math.max(1, labels.length);
  let bars = '';
  values.forEach((v, i) => {
    const h = (H - 34) * v / max;
    const x = pad + i * bw;
    bars += `<rect class="bar ${cls}" x="${x + 1}" y="${H - 18 - h}" width="${Math.max(1, bw - 2)}" height="${h}"><title>${labels[i]}: ${fmt(v)}</title></rect>`;
    if (labels.length <= 10 || i % Math.ceil(labels.length / 8) === 0) bars += `<text x="${x + bw / 2}" y="${H - 5}" text-anchor="middle">${parseYmd(labels[i]).getDate()}/${parseYmd(labels[i]).getMonth() + 1}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart"><text x="0" y="12">${fmt(max)}</text><line x1="${pad}" y1="${H - 18}" x2="${W}" y2="${H - 18}" stroke="#ccc"/>${bars}</svg>`;
}
/* ---------- BUDGET: costs, sales and profit per season and per greenhouse ---------- */
// A record for "Both greenhouses (shared)" counts in full for all greenhouses together, and in equal parts per greenhouse.
function ghShare(r, gh) {
  if (gh === 'all') return 1;
  if (!r.gh || r.gh === 'All') return 1 / Math.max(1, S.settings.greenhouses.length);
  return r.gh === gh ? 1 : 0;
}
// Seasons = the supervisor's budget plans, grouped by season name (one plan per greenhouse, or one shared plan).
function budgetSeasons() {
  const by = {};
  records().filter(r => r.type === 'budget' && r.data.season && r.data.start && r.data.end).forEach(p => {
    const k = String(p.data.season).trim();
    const s = by[k] = by[k] || { name: k, start: p.data.start, end: p.data.end, plans: [] };
    s.plans.push(p);
    if (p.data.start < s.start) s.start = p.data.start;
    if (p.data.end > s.end) s.end = p.data.end;
  });
  return Object.values(by).sort((a, b) => b.start.localeCompare(a.start));
}
// Money that left the farm: inputs bought (with a cost) and expenses.
const costOf = r => r.type === 'expense' ? (num(r.data.cost) || 0) : r.type === 'input' && r.data.movement === 'Bought / received' ? (num(r.data.cost) || 0) : 0;
function costLine(r) {
  const line = BUDGET_LINES.find(b => (r.type === 'input' ? b.input : b.expense).includes(r.data.category || ''));
  return line ? line.key : 'other';
}
// Income = sales paid by EVC Plus or cash (not sadaqo or waste).
const isPaidSale = r => !r.data.mode || r.data.mode === 'EVC Plus' || r.data.mode === 'Cash';
const money = n => n == null ? '–' : (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString(I18N.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function budgetData() {
  const seasons = budgetSeasons();
  if (!S.budSeason || (S.budSeason.startsWith('plan:') && !seasons.some(s => 'plan:' + s.name === S.budSeason))) {
    const now = seasons.find(s => s.start <= today() && s.end >= today()) || seasons[0];
    S.budSeason = now ? 'plan:' + now.name : 'p:season';
  }
  const season = seasons.find(s => 'plan:' + s.name === S.budSeason) || null;
  const [from, to] = season ? [season.start, season.end] : periodRange(S.budSeason.slice(2));
  const gh = S.budGh || 'all';
  const share = r => ghShare(r, gh);
  const inP = r => r.date >= from && r.date <= to && share(r) > 0;
  const sumW = (list, f) => list.reduce((a, r) => a + (Number(f(r)) || 0) * share(r), 0);
  const costs = records().filter(r => (r.type === 'input' || r.type === 'expense') && inP(r) && costOf(r) > 0);
  const plans = season ? season.plans.filter(p => share(p) > 0) : [];
  const lines = BUDGET_LINES.map(b => {
    const spent = sumW(costs.filter(r => costLine(r) === b.key), costOf);
    const planned = plans.length ? sumW(plans, p => p.data[b.plan]) : null;
    return { ...b, spent, planned };
  });
  const sales = records().filter(r => r.type === 'sale' && inP(r));
  const paid = sales.filter(isPaidSale);
  const harv = records().filter(r => r.type === 'harvest' && inP(r));
  const d = {
    seasons, season, from, to, gh, costs, plans, lines,
    spent: lines.reduce((a, l) => a + l.spent, 0),
    planned: plans.length ? lines.reduce((a, l) => a + (l.planned || 0), 0) : null,
    income: sumW(paid, r => (Number(r.data.kg) || 0) * (Number(r.data.price) || 0)),
    soldKg: sumW(paid, r => r.data.kg),
    sadaqoKg: sumW(sales.filter(r => r.data.mode === 'Sadaqo (donated)'), r => r.data.kg),
    wastedKg: sumW(sales.filter(r => r.data.mode === 'Wasted'), r => r.data.kg),
    harvKg: sumW(harv, r => r.data.kg),
    rejectedKg: sumW(harv, r => r.data.rejected),
    expKg: plans.length ? sumW(plans, p => p.data.expKg) : null,
    expIncome: plans.length ? sumW(plans, p => (Number(p.data.expKg) || 0) * (Number(p.data.expPrice) || 0)) : null
  };
  d.profit = d.income - d.spent;
  d.plannedProfit = d.planned == null ? null : d.expIncome - d.planned;
  // Price scenarios: the prices in the season plan(s), or the standard ones (0.25 / 0.5 / 0.8 US$ per kg).
  const avg = (k, def) => { const v = plans.map(p => num(p.data[k])).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : def; };
  d.prices = PRICE_SCENARIOS.map(s => ({ ...s, price: avg(s.key, s.def) }));
  // Forecast 1 — the plan: expected kg against the planned costs.
  d.scenPlan = d.expKg ? d.prices.map(s => ({ ...s, kg: d.expKg, cost: d.planned ?? d.spent })) : null;
  // Forecast 2 — so far: everything harvested (minus rejects) against what was really spent.
  const goodKg = Math.max(0, d.harvKg - d.rejectedKg);
  d.scenNow = goodKg ? d.prices.map(s => ({ ...s, kg: goodKg, cost: d.spent })) : null;
  // Month by month.
  const months = {};
  costs.forEach(r => { const m = r.date.slice(0, 7); (months[m] = months[m] || { cost: 0, income: 0 }).cost += costOf(r) * share(r); });
  paid.forEach(r => { const m = r.date.slice(0, 7); (months[m] = months[m] || { cost: 0, income: 0 }).income += (Number(r.data.kg) || 0) * (Number(r.data.price) || 0) * share(r); });
  d.months = Object.keys(months).sort().map(m => ({ m, ...months[m] }));
  return d;
}
/* Low / middle / high price table. rows: [{ icon, label, price, kg, cost }] */
function scenarioTable(rows) {
  return `<table class="data scen"><tr><th>Market</th><th>Price/kg</th><th>Income</th><th>Profit</th></tr>
    ${rows.map(s => { const inc = s.kg * s.price, p = inc - s.cost; return `<tr class="${p < 0 ? 'neg' : 'pos'}"><td>${s.icon} ${esc(s.label)}</td><td>${money(s.price)}</td><td>${money(inc)}</td><td><b>${money(p)}</b></td></tr>`; }).join('')}
  </table>`;
}
function renderBudget() {
  const d = budgetData();
  const meter = (spent, planned) => planned ? `<div class="meter ${spent > planned ? 'over' : ''}"><span style="width:${Math.min(100, Math.round(spent / planned * 100))}%"></span></div>` : '';
  const left = (planned, spent) => planned == null ? '–' : `<span style="color:${planned - spent < 0 ? 'var(--bad)' : 'var(--green2)'}">${money(planned - spent)}</span>`;
  const seasonChips = d.seasons.map(s => [`plan:${s.name}`, `📋 ${s.name}`]).concat([['p:month', 'Last 30 days'], ['p:season', 'Last 120 days'], ['p:all', 'All time']]);
  const monthName = m => parseYmd(m + '-01').toLocaleDateString(I18N.locale, { month: 'short', year: 'numeric' });
  return `
  <div class="row"><h1>💵 Budget <small>costs, sales and profit</small></h1><span class="spacer"></span><a class="btn small noprint" href="#/reports">📊 Reports</a></div>
  <div class="filters noprint">${seasonChips.map(([k, l]) => `<button class="chip ${S.budSeason === k ? 'on' : ''}" data-action="bud-season" data-s="${esc(k)}">${esc(l)}</button>`).join('')}</div>
  <div class="filters noprint">${['all', ...S.settings.greenhouses].map(g => `<button class="chip ${d.gh === g ? 'on' : ''}" data-action="bud-gh" data-gh="${esc(g)}">${g === 'all' ? 'All greenhouses' : esc(g)}</button>`).join('')}</div>
  <p class="muted">${d.season ? '📋 ' + esc(d.season.name) + ' · ' : ''}${esc(d.from < '2000' ? 'All time' : niceDate(d.from) + ' → ' + niceDate(d.to))} · ${esc(d.gh === 'all' ? 'All greenhouses' : d.gh)}</p>
  ${d.season ? '' : `<div class="alert info row">📋 <span>No budget plan for this season yet.</span><span class="spacer"></span><a class="btn small primary" href="#/new/budget">Plan a season budget</a></div>`}
  <div class="stats">
    <div class="stat"><small>💰 Income</small><b>${money(d.income)}</b><small>${fmt(d.soldKg)} kg${d.expIncome != null ? ' · expected ' + money(d.expIncome) : ''}</small></div>
    <div class="stat"><small>💸 Costs</small><b>${money(d.spent)}</b><small>${d.planned != null ? 'planned ' + money(d.planned) : d.costs.length + ' records'}</small></div>
    <div class="stat"><small>${d.profit < 0 ? '📉 Loss' : '📈 Profit'}</small><b style="color:${d.profit < 0 ? 'var(--bad)' : 'var(--green2)'}">${money(d.profit)}</b><small>${d.plannedProfit != null ? 'planned ' + money(d.plannedProfit) : 'income − costs'}</small></div>
    <div class="stat"><small>🥒 Cost per kg harvested</small><b>${d.harvKg ? money(d.spent / d.harvKg) : '–'}</b><small>${fmt(d.harvKg)} kg harvested</small></div>
    <div class="stat"><small>⚖️ Break-even price</small><b>${d.soldKg ? money(d.spent / d.soldKg) : '–'}</b><small>per kg sold · now ${d.soldKg ? money(d.income / d.soldKg) : '–'}</small></div>
  </div>
  <h2>🔮 Season forecast — 3 price scenarios</h2>
  <div class="scengrid">
    <div class="card"><h3>📋 From the plan</h3>
      ${d.scenPlan ? `<p class="muted">${fmt(d.expKg)} kg <span>expected</span> · <span>${d.planned == null ? 'costs spent so far (no plan)' : 'planned costs'}</span> ${money(d.scenPlan[0].cost)}</p>${scenarioTable(d.scenPlan)}
        ${d.scenPlan[0].cost ? `<p class="hint"><span>⚖️ Break-even price per kg:</span> ${money(d.scenPlan[0].cost / d.expKg)}</p>` : ''}`
        : `<p class="muted">Add the expected harvest (kg) in the <a href="#/new/budget">season budget plan</a> to see this forecast.</p>`}</div>
    <div class="card"><h3>🥒 From the harvest so far</h3>
      ${d.scenNow ? `<p class="muted">${fmt(d.scenNow[0].kg)} kg <span>good harvest</span> · <span>costs spent</span> ${money(d.spent)}</p>${scenarioTable(d.scenNow)}
        ${d.spent ? `<p class="hint"><span>⚖️ Break-even price per kg:</span> ${money(d.spent / d.scenNow[0].kg)}</p>` : ''}`
        : '<p class="muted">No harvest recorded in this period yet.</p>'}</div>
  </div>
  <p class="hint"><span>Prices per kg:</span> ${d.prices.map(s => `${s.icon} <span>${esc(s.label)}</span> ${money(s.price)}`).join(' · ')} · <span>${d.plans.length ? 'from the season plan' : 'standard prices — change them in the season plan'}</span>. <span>Everything here is worked out automatically from the records.</span></p>
  <h2>Costs by budget line</h2>
  <div class="card scrollx"><table class="data budget">
    <tr><th>Line</th><th>Planned</th><th>Spent</th><th>Left</th></tr>
    ${d.lines.map(l => `<tr><td>${esc(l.label)}${meter(l.spent, l.planned)}</td><td>${money(l.planned)}</td><td>${money(l.spent)}</td><td>${left(l.planned, l.spent)}</td></tr>`).join('')}
    <tr class="total"><td>Total${meter(d.spent, d.planned)}</td><td>${money(d.planned)}</td><td>${money(d.spent)}</td><td>${left(d.planned, d.spent)}</td></tr>
  </table></div>
  <h2>Income and harvest</h2>
  <div class="card scrollx"><table class="data">
    <tr><th></th><th>Expected</th><th>Actual</th></tr>
    <tr><td>Income</td><td>${money(d.expIncome)}</td><td>${money(d.income)}</td></tr>
    <tr><td>Sold (kg)</td><td>${d.expKg == null ? '–' : fmt(d.expKg)}</td><td>${fmt(d.soldKg)}</td></tr>
    <tr><td>Average price (US$/kg)</td><td>${d.expKg ? money(d.expIncome / d.expKg) : '–'}</td><td>${d.soldKg ? money(d.income / d.soldKg) : '–'}</td></tr>
    <tr><td>Harvested</td><td></td><td>${fmt(d.harvKg)} kg</td></tr>
    <tr><td>Harvest rejected (kg)</td><td></td><td>${fmt(d.rejectedKg)}</td></tr>
    <tr><td>Given away (sadaqo, kg)</td><td></td><td>${fmt(d.sadaqoKg)}</td></tr>
    <tr><td>Wasted (kg)</td><td></td><td>${fmt(d.wastedKg)}</td></tr>
  </table></div>
  ${d.months.length ? `<h2>By month</h2><div class="card scrollx"><table class="data"><tr><th>Month</th><th>Income</th><th>Costs</th><th>Profit</th></tr>
    ${d.months.map(x => `<tr><td>${esc(monthName(x.m))}</td><td>${money(x.income)}</td><td>${money(x.cost)}</td><td style="color:${x.income - x.cost < 0 ? 'var(--bad)' : 'var(--green2)'}">${money(x.income - x.cost)}</td></tr>`).join('')}</table></div>` : ''}
  <h2>Latest costs <small>${d.costs.length}</small></h2>
  ${d.costs.length ? `<ul class="list">${d.costs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30).map(recordRow).join('')}</ul>` : '<p class="muted">No costs recorded in this period.</p>'}
  ${d.plans.length ? `<h2>Season budget plan</h2><ul class="list">${d.plans.map(recordRow).join('')}</ul>` : ''}
  <div class="actions noprint">
    <a class="btn primary" href="#/new/expense">💸 Add expense</a>
    <a class="btn" href="#/new/input">📦 Add input bought</a>
    <a class="btn" href="#/new/budget">📋 Plan a season budget</a>
    <button class="btn" data-action="print">🖨 Print / save as PDF</button>
    <button class="btn" data-action="export-budget">⬇ Budget (CSV)</button>
  </div>
  <p class="hint">Costs = 📦 inputs bought (with a cost) + 💸 expenses. Income = sales paid by EVC Plus or cash; sadaqo and waste are counted in kg only. A cost, sale or plan for "Both greenhouses (shared)" is split equally when one greenhouse is chosen. Interns record expenses and inputs; only supervisors see this page.</p>`;
}
function exportBudget() {
  const d = budgetData();
  const q = v => { const s = String(v ?? ''); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const n2 = v => v == null ? '' : (Math.round(v * 100) / 100).toFixed(2);
  const rows = [['SNU Greenhouse budget', d.season ? d.season.name : '', d.from + ' to ' + d.to, d.gh === 'all' ? 'All greenhouses' : d.gh], [],
    ['Line', 'Planned (US$)', 'Spent (US$)', 'Left (US$)']];
  d.lines.forEach(l => rows.push([l.label, n2(l.planned), n2(l.spent), l.planned == null ? '' : n2(l.planned - l.spent)]));
  rows.push(['Total', n2(d.planned), n2(d.spent), d.planned == null ? '' : n2(d.planned - d.spent)], [],
    ['', 'Expected', 'Actual'], ['Income (US$)', n2(d.expIncome), n2(d.income)], ['Sold (kg)', d.expKg ?? '', n2(d.soldKg)],
    ['Profit (US$)', n2(d.plannedProfit), n2(d.profit)], ['Harvested (kg)', '', n2(d.harvKg)], ['Given away, sadaqo (kg)', '', n2(d.sadaqoKg)], ['Wasted (kg)', '', n2(d.wastedKg)], [],
    ['Season forecast', 'Price (US$/kg)', 'Income from plan (US$)', 'Profit from plan (US$)', 'Income from harvest so far (US$)', 'Profit from harvest so far (US$)']);
  d.prices.forEach((s, i) => {
    const P = d.scenPlan && d.scenPlan[i], N = d.scenNow && d.scenNow[i];
    rows.push([s.label, n2(s.price), P ? n2(P.kg * P.price) : '', P ? n2(P.kg * P.price - P.cost) : '', N ? n2(N.kg * N.price) : '', N ? n2(N.kg * N.price - N.cost) : '']);
  });
  rows.push([], ['Month', 'Income (US$)', 'Costs (US$)', 'Profit (US$)']);
  d.months.forEach(x => rows.push([x.m, n2(x.income), n2(x.cost), n2(x.income - x.cost)]));
  rows.push([], ['Date', 'Greenhouse', 'Type', 'Category', 'What', 'US$', 'Share counted', 'Recorded by']);
  d.costs.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(r => rows.push([r.date, r.gh, (TYPE_BY_KEY[r.type] || {}).label, r.data.category || '', r.data.item || '', n2(costOf(r)), n2(costOf(r) * ghShare(r, d.gh)), r.by]));
  download(`snu-greenhouse-budget-${today()}.csv`, '\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n'), 'text/csv');
}

function exportCsv() {
  const recs = records().sort((a, b) => a.date.localeCompare(b.date));
  if (!recs.length) { toast('No records to export'); return; }
  const cols = ['Date', 'Greenhouse', 'Record type', 'Recorded by'];
  const fieldCols = [];
  const fieldLabels = {};
  const SHARED = { kg: 'Quantity (kg)', grid: 'Grid result', tanks: 'Tanks (16 L)', rows: 'Rows / area' };
  RECORD_TYPES.forEach(t => t.fields.forEach(f => {
    if (f.t === 'photo') return;
    if (!fieldCols.includes(f.k)) { fieldCols.push(f.k); fieldLabels[f.k] = f.l; }
    else if (fieldLabels[f.k] !== f.l) fieldLabels[f.k] = SHARED[f.k] || fieldLabels[f.k].replace(/ \(.*\)$/, ''); // same key, different labels: keep the first
  }));
  const flat = v => v == null ? '' : Array.isArray(v) ? v.join('; ') : typeof v === 'object' ? (v.rate != null ? v.rate + '%' : v.mean != null ? `mean ${v.mean} L/h; EU ${v.eu}%; CV ${v.cv}%` : '') : v;
  const q = v => { const s = String(v ?? ''); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const lines = [cols.concat(fieldCols.map(k => fieldLabels[k]), ['Record id']).map(q).join(',')];
  recs.forEach(r => lines.push([r.date, r.gh, (TYPE_BY_KEY[r.type] || {}).label || r.type, r.by].concat(fieldCols.map(k => flat(r.data[k])), [r.id]).map(q).join(',')));
  download(`snu-greenhouse-records-${today()}.csv`, '\ufeff' + lines.join('\r\n'), 'text/csv');
}
function download(name, text, mime) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* English / Somali buttons (the names stay as they are in both languages). */
function langSwitch() {
  const b = (l, label) => `<button type="button" class="chip ${I18N.lang === l ? 'on' : ''}" data-action="set-lang" data-l="${l}" aria-pressed="${I18N.lang === l}">${label}</button>`;
  return `<div class="langbar noprint" data-notr><span aria-hidden="true">🌐</span>${b('en', 'English')}${b('so', 'Soomaali')}</div>`;
}

/* ---------- Day / night mode. 'auto' follows the phone's own setting. ---------- */
function themePref() { return localStorage.getItem('theme') || 'auto'; }
function themeNow() { const p = themePref(); return p === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : p; }
function applyTheme() {
  const t = themeNow();
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === 'dark' ? '#0f1712' : '#1b5e20';
  const b = $('#themeBtn'); if (b) { b.textContent = t === 'dark' ? '☀️' : '🌙'; b.title = t === 'dark' ? 'Day mode' : 'Night mode'; }
}
function themeSwitch() {
  const p = themePref();
  const b = (v, label) => `<button type="button" class="chip ${p === v ? 'on' : ''}" data-action="set-theme" data-t="${v}">${label}</button>`;
  return `<div class="langbar noprint">${b('light', '☀️ Day')}${b('dark', '🌙 Night')}${b('auto', '📱 Same as phone')}</div>`;
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (themePref() === 'auto') applyTheme(); });

/* Each part of the app has its own colour (top bar and headings). */
const SECTION_OF = { today: 'farm', '': 'farm', schedule: 'tasks', task: 'tasks', template: 'tasks', team: 'tasks',
  records: 'record', new: 'record', edit: 'record', view: 'record',
  photos: 'tools', pests: 'tools', learn: 'tools', resources: 'tools', help: 'tools',
  market: 'market', companies: 'market', budget: 'market', reports: 'reports', settings: 'settings' };

/* The footer on every screen: where we are and who to call. */
function footerHtml() {
  const tel = HELP_CONTACT.phone.replace(/\D/g, '');
  return `<footer class="appfoot noprint">
    <div class="ft-place"><b>📍 SNU-FAES</b> · Gaheyr Campus · Afgoye Road, Mogadishu</div>
    <div class="ft-contact">
      <a href="tel:+${tel}">📞 ${esc(phoneNice(HELP_CONTACT.phone))}</a>
      <a href="https://wa.me/${tel}" target="_blank" rel="noopener">💬 WhatsApp</a>
      <a href="mailto:${esc(HELP_CONTACT.email)}">✉️ ${esc(HELP_CONTACT.email)}</a>
    </div>
    <div class="ft-small">${esc(HELP_CONTACT.name)} · ${esc(HELP_CONTACT.role)} · SNU Greenhouse Records v${APP_VERSION}</div>
    <div class="ft-small ft-copy">© 2026 SNU-FAES, Somali National University. All rights reserved.</div>
  </footer>`;
}

/* ---------- ACCOUNT (everyone) ---------- */
function accountCard() {
  const s = S.settings;
  return `
  <div class="card">
    <div class="row">${avatarHtml(s.user, s.photo, 'big')}<div><b>${esc(s.user)}</b><br><small>Username: ${esc(s.username)} · ${roleLabel()}</small>
      <br><small>${s.expires ? 'Access until ' + esc(niceDate(s.expires)) : 'No end date'}</small></div>
    <span class="spacer"></span><button class="btn small danger" data-action="logout">Log out</button></div>
    <div class="row" style="margin-top:.6rem"><b>Language</b>${langSwitch()}</div>
    <div class="row wrap" style="margin-top:.4rem"><b>Screen</b>${themeSwitch()}</div>
    <details style="margin-top:.8rem"><summary>✏️ Edit my profile (name and photo)</summary>
      <form data-form="profile" style="margin-top:.6rem">
        <div class="row">${avatarHtml(s.user, s.photo, 'big" data-avatar-prev="1')}
          <div><label class="btn small">📷 Choose photo<input type="file" accept="image/*" data-avatar hidden></label>
          ${s.photo ? '<button type="button" class="btn small" data-action="photo-remove">Remove photo</button>' : ''}</div></div>
        <input type="hidden" name="photo" value="__keep__">
        <div class="field"><label for="pf_name">Name shown to the team</label><input id="pf_name" name="name" type="text" value="${esc(s.user)}" maxlength="60" required></div>
        <p class="hint">Your username (${esc(s.username)}) does not change. Records you already saved keep the name they were saved with.</p>
        <button class="btn primary" type="submit">💾 Save profile</button>
      </form></details>
    <details style="margin-top:.8rem"><summary>Change my password</summary>
      <form data-form="password" style="margin-top:.6rem">
        <div class="field"><label for="p_old">Current password</label><input id="p_old" name="oldPassword" type="password" autocomplete="current-password"></div>
        <div class="field"><label for="p_new">New password (at least 6 characters)</label><input id="p_new" name="newPassword" type="password" autocomplete="new-password"></div>
        <div class="field"><label for="p_new2">New password again</label><input id="p_new2" name="newPassword2" type="password" autocomplete="new-password"></div>
        <button class="btn primary" type="submit">Change password</button>
      </form></details>
  </div>`;
}
function remindersCard() {
  return `<div class="card"><h3>App, calendar & reminders</h3>
    <div class="actions">${Install.installed ? '<span class="muted">✔ Installed app</span>' : '<button class="btn primary" data-action="install">📲 Install the app</button>'}
    <button class="btn primary" data-action="calendar">📅 Connect my calendar</button>
    <button class="btn" data-action="enable-notify">🔔 ${S.settings.notify ? 'Test reminder' : 'Turn on app reminders'}</button>
    <button class="btn" data-action="export-ics">📆 Calendar file (one-time)</button></div>
    <div id="calBox"></div></div>`;
}
function teamCard() {
  return `<div class="card"><h3>👥 Team</h3><p class="muted">${isSup() ? 'See who is on the team, who is active now and when each person last used the app.' : 'Who is on the team.'}</p>
    <a class="btn" href="#/team">👥 Open the team list</a></div>`;
}
function renderAccount() {
  return `<h1>My account</h1>${accountCard()}${remindersCard()}${teamCard()}
  <div class="card"><h3>Help</h3><div class="actions"><a class="btn" href="#/help">❓ How to use the app</a><a class="btn" href="#/learn">📚 Reading corner</a><a class="btn" href="#/pests">🐛 Pest helper</a><a class="btn" href="#/help?s=data">🔐 Where is my data?</a></div></div>
  ${contactHtml()}
  <div class="card"><h3>This phone</h3><p class="muted">Records waiting to be sent: <b>${S.items.filter(i => i.synced === 0).length}</b>. Keep the app installed until they are sent.</p>
    <div class="actions"><button class="btn" data-action="sync-now">⟳ Sync now</button><button class="btn" data-action="force-update">🔄 Update the app now</button></div></div>
  <p class="muted" style="text-align:center">SNU Greenhouse Farm Records v${APP_VERSION}</p>`;
}

/* ---------- SUPERVISOR SETTINGS ---------- */
function renderAdmin() {
  const s = S.settings;
  return `
  <h1>Supervisor settings</h1>
  ${accountCard()}
  ${teamCard()}
  <div class="card">
    <h3>🔑 Team logins</h3>
    ${isMain() ? `
    <p class="muted">You are the <b>main supervisor</b>: only you create, renew, reset and block logins. Each login works for up to ${MAX_MONTHS} months, then you renew it.</p>
    <div id="usersBox"><p class="muted">Loading logins…</p></div>
    <div id="credBox"></div>
    <details id="userFormBox" style="margin-top:.6rem"><summary><b>＋ Add a student / login</b></summary>
      ${userFormHtml()}</details>` : `
    <p class="muted">Logins are managed by the <b>main supervisor</b>. Ask them to add a student, renew access or reset a password.</p>`}
  </div>
  ${isMain() ? `
  <div class="card" id="secCard">
    <h3>🔐 Security & alerts</h3>
    <p class="muted">Password changes, forgotten usernames and passwords, wrong-password locks and blocks. Rules: ${TRIES_INFO}.</p>
    <div id="secBox"><p class="muted">Loading…</p></div>
    <div class="actions"><button class="btn small" data-action="sec-refresh">⟳ Refresh</button></div>
  </div>
  <div class="card">
    <h3>🤖 AI helper (photo pest & disease check)</h3>
    <p class="muted">Interns can send a plant photo to Google's free AI (Gemini) from 🐛 Pest helper and get a likely cause and what to check. It needs a free key from your Google account — the key stays on the server, never on the phones.</p>
    <div id="aiBox"><p class="muted">Checking…</p></div>
    <details><summary><b>Add or change the key</b></summary>
      <ol class="hint">
        <li>On a computer, open <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">aistudio.google.com/app/apikey</a> and sign in with the project Google account.</li>
        <li>Press <b>Create API key</b> and copy it.</li>
        <li>Paste it below and press Save. The app checks it with Google.</li></ol>
      <p class="hint">Free use has daily limits; the app also stops at 60 questions a day. On the free tier Google may use what is sent to improve its products — send plant photos only, never photos of people or documents.</p>
      <form data-form="aikey" class="row wrap" style="gap:.4rem">
        <input name="key" type="password" autocomplete="off" placeholder="Paste the API key" style="flex:1;min-width:12rem" required>
        <button class="btn primary" type="submit">💾 Save key</button></form>
    </details>
  </div>` : ''}
  <form class="card" data-form="config">
    <h3>🌱 Farm settings <small>(sent to every phone)</small></h3>
    <div class="field"><label for="c_gh">Greenhouses (comma separated)</label><input id="c_gh" name="gh" type="text" value="${esc(s.greenhouses.join(', '))}"></div>
    <div class="grid2">
      <div class="field"><label for="c_em">Emitters per greenhouse</label><input id="c_em" name="emitters" type="number" value="${esc(s.emitters)}"></div>
      <div class="field"><label for="c_fl">Emitter flow (L/h)</label><input id="c_fl" name="flow" type="number" step="any" value="${esc(s.flow)}"></div>
    </div>
    <p class="hint">1.56 L/h is the mean discharge measured in the SNU greenhouses (drip paper, 2026). Used to estimate litres when they are not measured.</p>
    <div class="field"><label for="c_rm">Default reminder (minutes before a task)</label><input id="c_rm" name="remindMin" type="number" min="0" value="${esc(s.remindMin)}"></div>
    <h3>💧 Irrigation advice</h3>
    <div class="grid2">
      <div class="field"><label for="c_area">Planted area per greenhouse (m²)</label><input id="c_area" name="area" type="number" step="any" min="1" value="${esc(s.area)}"></div>
      <div class="field"><label for="c_ghf">Inside ÷ outside water demand</label><input id="c_ghf" name="ghFactor" type="number" step="0.05" min="0.3" max="1.2" value="${esc(s.ghFactor)}"></div>
      ${s.greenhouses.map((g, i) => `<div class="field"><label for="c_sow${i}">Sowing / transplanting date — ${esc(g)}</label><input id="c_sow${i}" name="sow_${i}" type="date" value="${esc((s.sowing || {})[g] || '')}"></div>`).join('')}
    </div>
    <p><b>Crop stages and their Kc</b> (water share of the crop; higher = more water)</p>
    <div class="grid2">
      ${CROP_STAGES.map(st => `<div class="field"><label for="c_kc_${st.key}">${st.icon} ${esc(st.label)} — days ${st.from}${st.to === Infinity ? '+' : '–' + st.to} (${st.water})</label><input id="c_kc_${st.key}" name="kc_${st.key}" type="number" step="0.05" min="0.1" max="1.3" value="${esc(stageKc(st.key))}"></div>`).join('')}
    </div>
    <p class="hint">Need (L) = ET₀ (outside, from the weather) × Kc of the crop stage × inside factor × area ÷ 0.9 drip efficiency. Starting Kc: 0.4 / 0.6 / 0.85 / 1.0 (FAO-56 cucumber: 0.6 early, 1.0 at full fruiting). 240 m² = 30 m × 8 m as built. 0.7 means the greenhouse (shade, little wind) uses about 70% of the outside demand — a starting value: lower it if the soil stays wet, raise it if plants wilt.</p>
    <h3>📍 Greenhouse locations (entrance GPS)</h3>
    ${s.greenhouses.map((g, i) => { const p = (s.ghLoc || {})[g]; return `<div class="field"><label for="c_loc${i}">${esc(g)}</label>
      <input id="c_loc${i}" name="loc_${i}" type="text" placeholder='2°02&#39;19.3"N 45°17&#39;26.1"E or 2.038694, 45.290583' value="${p ? esc(p.lat + ', ' + p.lon) : ''}">
      ${p ? `<small class="hint">${esc(toDms(p.lat, p.lon))} · <a href="${mapUrl(p.lat, p.lon)}" target="_blank" rel="noopener">🗺️ Open map</a></small>` : ''}</div>`; }).join('')}
    <p class="hint">Paste from Google Maps in either form (degrees-minutes-seconds or decimal). Used to identify each greenhouse on GAP reports. Empty = not set.</p>
    <h3>🌤️ Weather location</h3>
    <div class="grid2">
      <div class="field"><label for="c_place">Place name</label><input id="c_place" name="place" type="text" value="${esc(s.place || '')}"></div>
      <div class="field"><label for="c_lat">Latitude</label><input id="c_lat" name="lat" type="number" step="any" value="${esc(s.lat)}"></div>
      <div class="field"><label for="c_lon">Longitude</label><input id="c_lon" name="lon" type="number" step="any" value="${esc(s.lon)}"></div>
      <div class="field"><label>&nbsp;</label><button type="button" class="btn" data-action="use-my-location">📍 Use this phone's location</button></div>
    </div>
    <p class="hint">Set to halfway between the greenhouse entrances. The weather is taken for this point every morning (free, Open-Meteo.com). <button type="button" class="btn small" data-action="wx-from-gh">Use the greenhouses' midpoint</button></p>
    <button class="btn primary" type="submit">💾 Save for everyone</button>
  </form>
  <div class="card">
    <h3>📊 Data & downloads</h3>
    <p class="muted">Only supervisors see these. The full data is always in the Google Sheet owned by the project account.</p>
    <div class="actions">
      <a class="btn" href="#/reports">📊 Reports</a>
      <a class="btn" href="#/budget">💵 Budget</a>
      <a class="btn" href="#/photos">📷 Photo report</a>
      <button class="btn" data-action="export-csv">⬇ Records (Excel CSV)</button>
      <button class="btn" data-action="backup">⬇ Full backup</button>
      <label class="btn">⬆ Restore backup<input type="file" accept=".json,application/json" data-action="restore" hidden></label>
    </div>
  </div>
  <div class="card">
    <h3>📤 Share the app</h3>
    <p class="muted">The setup link opens the app already connected to the team server. It contains no password: each intern still logs in with their own username and password.</p>
    <div class="actions">
      <button class="btn" data-action="share-setup">🔗 Share setup link</button>
      <button class="btn" data-action="share-app">Share plain app link</button>
    </div>
  </div>
  ${remindersCard()}
  <div class="card">
    <h3>🔌 Connection</h3>
    <p class="muted" style="word-break:break-all">Sync link: ${esc(s.syncUrl)}</p>
    <div class="actions"><button class="btn" data-action="sync-now">⟳ Sync now</button><button class="btn" data-action="force-update">🔄 Update the app now</button><a class="btn" href="#/help?s=data">🔐 Who can see the data?</a></div>
  </div>
  <p class="muted" style="text-align:center">SNU Greenhouse Farm Records v${APP_VERSION} · Somali National University, Department of General Agriculture</p>`;
}
const MAX_MONTHS = 4;
function userFormHtml(u) {
  const edit = !!u;
  u = u || { role: 'intern' };
  const monthOpts = (edit ? '<option value="">Keep the end date</option>' : '') +
    [1, 2, 3, 4].map(m => `<option value="${m}" ${!edit && m === MAX_MONTHS ? 'selected' : ''}>${m} month${m > 1 ? 's' : ''}${edit ? ' from today' : ''}</option>`).join('');
  return `<form data-form="adduser" data-mode="${edit ? 'edit' : 'new'}" style="margin-top:.6rem">
    ${edit ? `<p><b>Editing ${esc(u.name)}</b> <button type="button" class="btn small" data-action="user-form-cancel">Cancel</button></p>` : ''}
    <div class="grid2">
      <div class="field"><label class="req" for="u_name">Full name</label><input id="u_name" name="name" type="text" value="${esc(u.name || '')}" placeholder="Amina Hassan Ali" required data-gen></div>
      <div class="field"><label for="u_sid">Student ID</label><input id="u_sid" name="studentId" type="text" value="${esc(u.studentId || '')}" placeholder="SNU/AGR/2023/045" data-gen></div>
      <div class="field"><label for="u_email">E-mail</label><input id="u_email" name="email" type="email" value="${esc(u.email || '')}" placeholder="name@snu.edu.so"></div>
      <div class="field"><label for="u_phone">Phone (WhatsApp)</label><input id="u_phone" name="phone" type="tel" value="${esc(u.phone || '')}" placeholder="+252 61 …"></div>
      <div class="field"><label for="u_role">Role</label><select id="u_role" name="role" ${u.main ? 'disabled' : ''}><option value="intern" ${u.role === 'intern' ? 'selected' : ''}>Intern</option><option value="supervisor" ${u.role === 'supervisor' ? 'selected' : ''}>Supervisor</option></select></div>
      ${u.main ? '' : `<div class="field"><label for="u_months">Access for</label><select id="u_months" name="months">${monthOpts}</select></div>`}
      <div class="field"><label class="req" for="u_user">Username ${edit ? '' : '<small>(made from name + ID)</small>'}</label><input id="u_user" name="username" type="text" autocapitalize="none" spellcheck="false" value="${esc(u.username || '')}" ${edit ? 'readonly' : ''} required></div>
      ${edit ? '' : `<div class="field"><label class="req" for="u_pw">Password <small>(generated)</small></label><input id="u_pw" name="password" type="text" autocomplete="off" value="${esc(newPassword())}"></div>`}
    </div>
    ${u.main ? '' : `<div class="field"><label><input type="checkbox" name="leader" ${u.leader ? 'checked' : ''}> 🎖️ <b>Intern leader</b> — can plan tasks and assign them to the team (interns only)</label></div>`}
    <button class="btn primary" type="submit">${edit ? '💾 Save changes' : '🔑 Create login'}</button>
  </form>`;
}
/* amina.0045 from "Amina Hassan" + "SNU/2023/0045"; amina.h when there is no ID. */
function makeUsername(name, sid) {
  const parts = String(name).toLowerCase().normalize('NFD').replace(/[^a-z\s]/g, '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  const digits = String(sid || '').replace(/\D/g, '');
  let u = parts[0] + (digits ? '.' + digits.slice(-4) : parts[1] ? '.' + parts[1][0] : '');
  const base = u; let n = 2;
  while (_users.some(x => x.username === u)) u = base + (n++);
  return u.slice(0, 40);
}
function newPassword() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let p = '';
  const r = crypto.getRandomValues(new Uint32Array(8));
  r.forEach(n => { p += chars[n % chars.length]; });
  return p;
}
function credText(u, pw) {
  return `SNU Greenhouse Records — your login\n\nApp: ${appUrl()}#setup=${btoa(unescape(encodeURIComponent(JSON.stringify({ u: S.settings.syncUrl }))))}\nUsername: ${u.username}\nPassword: ${pw}\n` +
    (u.expires ? `Access until: ${niceDate(u.expires)}\n` : '') + `\nKeep your password private. Forgot it or need help? ${contactText()}`;
}
/* Shown once after creating a login or giving a new password. */
function showCredentials(u, pw) {
  const box = $('#credBox');
  if (!box) return;
  const text = credText(u, pw);
  const phone = String(u.phone || '').replace(/[^\d]/g, '');
  box.dataset.text = text;
  box.innerHTML = `<div class="alert ok" style="margin-top:.6rem"><b>Login for ${esc(u.name)}</b><br>
    Username: <b style="user-select:all">${esc(u.username)}</b><br>Password: <b style="user-select:all">${esc(pw)}</b>
    ${u.expires ? `<br>Access until: <b>${esc(niceDate(u.expires))}</b>` : ''}
    <p class="hint">Shown only now. Send it to the student privately.</p>
    <div class="actions">
      <button class="btn small" data-action="cred-copy">📋 Copy</button>
      ${phone ? `<a class="btn small" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(text)}">WhatsApp</a>` : ''}
      ${u.email ? `<a class="btn small" href="mailto:${esc(u.email)}?subject=${encodeURIComponent('SNU Greenhouse Records login')}&body=${encodeURIComponent(text)}">✉️ E-mail</a>` : ''}
      <button class="btn small" data-action="cred-share">📤 Share</button>
      <button class="btn small" data-action="cred-close">Done</button>
    </div></div>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
function accessText(u) {
  if (u.main) return 'main supervisor · no end date';
  if (!u.expires) return 'no end date';
  if (u.daysLeft < 0) return `<span style="color:var(--bad)">access ended ${esc(niceDate(u.expires))}</span>`;
  return `<span style="${u.daysLeft <= 14 ? 'color:var(--warn,#e65100)' : ''}">until ${esc(niceDate(u.expires))} (${u.daysLeft} days)</span>`;
}
let _users = [];
async function loadUsers() {
  const box = $('#usersBox');
  if (!box) return;
  if (!navigator.onLine) { box.innerHTML = '<p class="muted">Connect to the internet to manage logins.</p>'; return; }
  try { _users = (await Sync.api('users')).users; renderUsers(); }
  catch (e) {
    if (e.code === 'auth' || e.code === 'disabled') return loginLost(e);
    box.innerHTML = `<p class="muted">Could not load logins: ${esc(e.message)}</p>`;
  }
}
function renderUsers() {
  const box = $('#usersBox');
  if (!box) return;
  const order = u => (u.main ? 0 : u.role === 'supervisor' ? 1 : 2) + (u.active ? 0 : 3);
  const list = _users.slice().sort((a, b) => order(a) - order(b) || String(a.name).localeCompare(b.name));
  const btn = (act, u, label, cls = '') => `<button class="btn small ${cls}" data-action="${act}" data-u="${esc(u.username)}">${label}</button>`;
  box.innerHTML = list.length ? `<ul class="list">${list.map(u => `
    <li class="item" style="flex-wrap:wrap">
      <span class="ico">${u.main ? '⭐' : u.role === 'supervisor' ? '🔑' : u.leader ? '🎖️' : '🧑‍🌾'}</span>
      <div class="main"><b>${esc(u.name)} ${u.active ? '' : '<span style="color:var(--bad)">· blocked</span>'}${u.username === S.settings.username ? ' <small class="muted">(you)</small>' : ''}</b>
        <small>${esc(u.username)} · ${u.main ? 'main supervisor' : u.leader ? 'intern leader' : u.role}${u.studentId ? ' · ID ' + esc(u.studentId) : ''}</small>
        <small>${[u.phone, u.email].filter(Boolean).map(esc).join(' · ')}</small>
        <small>${u.main ? '' : accessText(u) + ' · '}${activityHtml(u)}</small>
        ${u.lockedUntil ? `<small class="bad-t">🔒 Locked after wrong passwords until ${esc(new Date(u.lockedUntil).toLocaleTimeString(I18N.locale, { hour: '2-digit', minute: '2-digit' }))}</small>` : u.lockRounds ? `<small class="warn-t">⚠ ${u.lockRounds} wrong-password wait(s) so far</small>` : ''}
        ${u.pwRequest ? `<small class="warn-t">🔑 Asked for a new password ${esc(agoText(u.pwRequest))} — press 🔑 New password</small>` : ''}</div>
      <div class="row wrap" style="gap:.3rem">
        ${btn('user-edit', u, '✏️ Edit')}
        ${u.lockedUntil || u.lockRounds ? btn('user-unlock', u, '🔓 Unlock') : ''}
        ${u.main ? '' : btn('user-renew', u, '🔄 Renew') + btn('user-reset', u, '🔑 New password') +
          (u.role === 'intern' ? btn('user-leader', u, u.leader ? 'Remove leader' : '🎖️ Make leader') : '') +
          btn('user-role', u, 'Make ' + (u.role === 'supervisor' ? 'intern' : 'supervisor')) +
          btn('user-toggle', u, u.active ? 'Block' : 'Unblock', u.active ? 'danger' : '')}
      </div>
    </li>`).join('')}</ul>` : '<p class="muted">No logins yet.</p>';
}
/* Returns the server answer ({username, expires, users}) or null. */
async function saveUser(user, okMsg) {
  try { const r = await Sync.api('saveUser', { user }); _users = r.users; renderUsers(); if (okMsg) toast(okMsg, 4000); return r; }
  catch (e) { toast(/fetch|network|load failed/i.test(e.message) ? 'Connect to the internet to manage logins.' : e.message, 5000); return null; }
}

/* ---------- help contact ---------- */
const phoneNice = p => p.replace(/^\+252(\d{2})(\d{3})(\d{4})$/, '+252 $1 $2 $3');
const contactText = () => `${HELP_CONTACT.name} (${HELP_CONTACT.role.toLowerCase()}) — ${phoneNice(HELP_CONTACT.phone)} · ${HELP_CONTACT.email}`;
function contactHtml(compact) {
  const c = HELP_CONTACT, wa = 'https://wa.me/' + c.phone.replace(/\D/g, '');
  const links = `<a class="btn small" href="tel:${esc(c.phone)}">📞 Call</a>
    <a class="btn small" href="${wa}" target="_blank" rel="noopener">💬 WhatsApp</a>
    <a class="btn small" href="mailto:${esc(c.email)}?subject=${encodeURIComponent('SNU Records app — help')}">✉️ E-mail</a>`;
  if (compact) return `<p class="contact muted">🆘 Need help? <b>${esc(c.name)}</b>, ${esc(c.role.toLowerCase())} · ${esc(phoneNice(c.phone))} · ${esc(c.email)}<br>${links}</p>`;
  return `<div class="card contact"><h3>🆘 Need help?</h3>
    <p><b>${esc(c.name)}</b> — ${esc(c.role)}<br>📱 ${esc(phoneNice(c.phone))}<br>✉️ ${esc(c.email)}</p>
    <p class="muted">For a forgotten password, a login that ended, a problem with the app or a question about the work. Send your name, student ID and a photo of the screen if something looks wrong.</p>
    <div class="actions">${links}</div></div>`;
}

/* ---------- GPS helpers ---------- */
// Accepts 2°02'19.3"N 45°17'26.1"E, 2 02 19.3 N 45 17 26.1 E, or 2.038694, 45.290583.
function parseGps(text) {
  const t = String(text || '').trim().replace(/[′’']/g, "'").replace(/[″”"]|''/g, '"');
  const dec = t.match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);
  let lat, lon;
  if (dec) { lat = Number(dec[1]); lon = Number(dec[2]); }
  else {
    const parts = [...t.matchAll(/(\d+(?:\.\d+)?)\s*°?\s*(?:(\d+(?:\.\d+)?)\s*'?\s*)?(?:(\d+(?:\.\d+)?)\s*"?\s*)?([NSEW])/gi)];
    if (parts.length !== 2) return null;
    const val = m => (Number(m[1]) + Number(m[2] || 0) / 60 + Number(m[3] || 0) / 3600) * (/[SW]/i.test(m[4]) ? -1 : 1);
    const ns = parts.find(m => /[NS]/i.test(m[4])), ew = parts.find(m => /[EW]/i.test(m[4]));
    if (!ns || !ew) return null;
    lat = val(ns); lon = val(ew);
  }
  if (isNaN(lat) || isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
  return { lat: Math.round(lat * 1e6) / 1e6, lon: Math.round(lon * 1e6) / 1e6 };
}
function toDms(lat, lon) {
  const one = (v, pos, neg) => { const a = Math.abs(v), d = Math.floor(a), mf = (a - d) * 60, m = Math.floor(mf), s = (mf - m) * 60;
    return `${d}°${String(m).padStart(2, '0')}'${s.toFixed(1).padStart(4, '0')}"${v < 0 ? neg : pos}`; };
  return one(lat, 'N', 'S') + ' ' + one(lon, 'E', 'W');
}
const mapUrl = (lat, lon) => `https://www.google.com/maps?q=${lat},${lon}`;
function ghLocHtml(gh) {
  const list = S.settings.greenhouses.filter(g => ghMatch(g, gh) && (S.settings.ghLoc || {})[g]);
  return list.map(g => { const p = S.settings.ghLoc[g]; return `${esc(g)}: ${esc(toDms(p.lat, p.lon))} <a class="noprint" href="${mapUrl(p.lat, p.lon)}" target="_blank" rel="noopener">🗺️</a>`; }).join(' · ');
}

/* ---------- TEAM (who is on the team; supervisors also see who is active) ---------- */
function renderTeam() {
  return `<h1>👥 Team</h1>
    <p class="muted">${isSup() ? '🟢 = using the app now (the app checks in every few minutes while it is open). "Last active" = the last time their app synced.' : 'The people on the SNU greenhouse team.'}</p>
    <div id="teamBox">${teamHtml(S.team || [])}</div>
    ${isMain() ? '<p class="muted">Add, renew or block logins in ⚙️ → Team logins. Make an intern the leader there (🎖️ Make leader).</p>' : ''}`;
}
function teamHtml(list) {
  if (!list.length) return '<p class="muted">The team list appears after the first sync with internet.</p>';
  const day = today();
  const order = u => (u.main ? 0 : u.role === 'supervisor' ? 1 : u.leader ? 2 : 3);
  return `<ul class="list">${list.slice().sort((a, b) => order(a) - order(b) || String(a.name).localeCompare(b.name)).map(u => {
    const recs = records().filter(r => r.owner === u.username && r.date === day).length;
    const myTasks = occurrencesOn(tasks().filter(t => taskIsFor(t, u.username)), day).length;
    return `<li class="item">${avatarHtml(u.name, u.photo)}
      <div class="main"><b>${esc(u.name)}${u.username === S.settings.username ? ' <small class="muted">(you)</small>' : ''}</b>
        <small>${u.main ? '⭐ Main supervisor' : u.role === 'supervisor' ? '🔑 Supervisor' : u.leader ? '🎖️ Intern leader' : '🧑‍🌾 Intern'}</small>
        ${u.lastSeen !== undefined ? `<small>${activityHtml(u)}</small>` : ''}
        <small>Today: ${myTasks} task${myTasks === 1 ? '' : 's'} planned · ${recs} record${recs === 1 ? '' : 's'} saved</small></div></li>`;
  }).join('')}</ul>`;
}
async function loadTeam() {
  if (!navigator.onLine) return;
  try {
    const r = await Sync.api('team');
    S.team = r.team;
    await DB.metaSet('team', r.team.map(({ photo, lastSeen, activeMinutes, ...rest }) => rest));
    const me = r.team.find(u => u.username === S.settings.username);
    if (me && me.photo !== S.settings.photo) { S.settings.photo = me.photo || ''; await saveSettings(S.settings); }
    if ($('#teamBox')) $('#teamBox').innerHTML = teamHtml(r.team);
  } catch (e) { if (e.code === 'auth' || e.code === 'disabled') loginLost(e); }
}

/* ---------- PROFILE ---------- */
/* Square, small photo (fits in the Users sheet). */
function resizeAvatar(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height), c = document.createElement('canvas');
      c.width = c.height = 160;
      c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 160, 160);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
async function submitProfile(form) {
  const name = form.elements.name.value.trim().replace(/\s+/g, ' ');
  if (name.length < 2) { toast('Write your name (at least 2 letters)'); return; }
  const payload = { name };
  if (form.elements.photo.value !== '__keep__') payload.photo = form.elements.photo.value;
  try {
    const r = await Sync.api('profile', payload);
    Object.assign(S.settings, { user: r.name, photo: r.photo || '' });
    await saveSettings(S.settings);
    const t = (S.team || []).find(u => u.username === S.settings.username);
    if (t) { t.name = r.name; await DB.metaSet('team', S.team.map(({ photo, lastSeen, activeMinutes, ...rest }) => rest)); }
    toast('Profile saved ✔');
    route();
  } catch (e) { toast(/fetch|network|load failed/i.test(e.message) ? 'Connect to the internet to change your profile.' : e.message, 5000); }
}

/* ---------- CALENDAR SUBSCRIPTION (daily plan + own tasks, refreshed by the calendar app) ---------- */
async function connectCalendar(reset) {
  const box = $('#calBox');
  if (!box) return;
  if (!navigator.onLine) { toast('Connect to the internet to get your calendar link.'); return; }
  if (reset && !confirm('Make a new calendar link? The old link stops working; add the new one to your calendar again.')) return;
  try {
    const r = await Sync.api('calendar', { reset: !!reset });
    const url = S.settings.syncUrl + (S.settings.syncUrl.includes('?') ? '&' : '?') + 'cal=' + r.key;
    const webcal = url.replace(/^https?:/, 'webcal:');
    box.dataset.url = url;
    box.innerHTML = `<div class="alert ok" style="margin-top:.6rem">
      <b>📅 Your private calendar link</b>
      <p style="margin:.3rem 0">Every morning at <b>6:30</b> your calendar shows <b>today's farm plan</b> (🌅 morning, ☀️ noon, 🌇 afternoon) and rings before each of <b>your</b> tasks — 14 days ahead, even with no internet.</p>
      <div class="actions">
        <a class="btn small primary" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}">Google Calendar (Android)</a>
        <a class="btn small" href="${esc(webcal)}">iPhone / Outlook</a>
        <button class="btn small" data-action="cal-copy">📋 Copy link</button>
        <button class="btn small" data-action="calendar-reset">New link</button>
      </div>
      <p class="hint">Google: tap the button, sign in, then <b>Add</b>. On Android, open Google Calendar → ☰ → Settings → the new "SNU Greenhouse" calendar → turn on <b>Sync</b>. iPhone: tap the button → <b>Subscribe</b>. Calendars update the list by themselves every few hours (Google: up to a day), so a task added today may show tomorrow. Keep the link private — anyone with it sees your task list.</p>
    </div>`;
  } catch (e) { toast(/fetch|network|load failed/i.test(e.message) ? 'Connect to the internet to get your calendar link.' : e.message, 5000); }
}

/* ---------- GUIDE ---------- */
function renderHelp() {
  const open = (new URLSearchParams(location.hash.split('?')[1] || '')).get('s');
  const sec = (id, title, body) => `<details class="card help" ${open === id || (!open && id === 'start') ? 'open' : ''} id="h-${id}"><summary><b>${title}</b></summary><div class="helpbody">${body}</div></details>`;
  const types = RECORD_TYPES.filter(t => !t.supOnly || isSup()).map(t => `<li><b>${t.icon} ${esc(t.label)}</b> — ${esc(t.help || '')}</li>`).join('');
  const so = I18N.lang === 'so';   // Somali: the main sections have their own Somali text (SO_GUIDE in js/i18n.js)
  return `
  <div class="row"><h1>How to use the app</h1><span class="spacer"></span>${langSwitch()}</div>
  ${so ? SO_GUIDE.intro : '<p class="muted">SNU Greenhouse farm record book. One rule: <b>record it on the same day</b>, right after you do the work.</p>'}
  ${sec('start', '1. First time on a new phone', so ? SO_GUIDE.start : `<ol>
    <li>Open the <b>setup link</b> your supervisor sent (WhatsApp/Telegram).</li>
    <li>Log in with <b>your own</b> username and password. Never use someone else's login — every record shows who made it.</li>
    <li><b>Install the app</b> on your phone: <a class="btn small primary" href="#/install">📲 Show me how</a><br>Android: Chrome <b>⋮ → Install app</b>. iPhone: Safari <b>Share → Add to Home Screen</b>. Then always open it from the <b>SNU Records</b> icon.</li>
    <li>Go to <b>📅 Tasks → 📅 Connect my calendar</b> (Google Calendar or iPhone). Every morning at 6:30 it shows your farm plan and rings before each of your tasks. Also tap <b>🔔 Turn on app reminders</b>.</li>
    <li>Add your photo: <b>⚙️ → ✏️ Edit my profile</b>.</li>
    <li>You need internet to log in the first time. After that the app works with no internet.</li></ol>`)}
  ${sec('daily', '2. Every day', so ? SO_GUIDE.daily : `<ol>
    <li>Open the app. <b>🏠 Today</b> shows <b>your</b> tasks under the three work sessions — 🌅 <b>Morning 7–9 AM</b>, ☀️ <b>Noon 12–1 PM</b>, 🌇 <b>Afternoon 4–6 PM</b> — and any warnings (e.g. do-not-harvest after a spray). Tap <b>👥 Whole team</b> to see everyone's tasks.</li>
    <li>Look at the <b>💧 irrigation advice</b>: how much water the crop needs today, worked out from the weather.</li>
    <li>Do the task → tap <b>Record</b> next to it → check the values → <b>💾 Save</b>. The task gets a ✓.</li>
    <li>Did other work? Tap the big <b>＋</b> and choose what you did.</li>
    <li>Saw a problem (leak, pests, torn net)? Record <b>🔍 Plant health</b> or <b>🔧 Problem</b> and add a photo.</li>
    <li>If you only need to tick a task (no form), tap the circle on the right.</li></ol>`)}
  ${sec('types', '3. What each form is for', `<ul>${types}</ul>`)}
  ${sec('leader', '🎖️ Intern leader and assigning tasks', `<ul>
    <li>The supervisor and the <b>intern leader</b> plan the tasks. The main supervisor chooses the leader (⚙️ → Team logins → 🎖️ Make leader).</li>
    <li>To assign: <b>📅 Tasks → ＋ Task</b> (or ＋ Assign a task on a chosen day). Choose <b>who</b> (one or more people, yourself included, or 👥 Everyone), the <b>session</b> (morning, noon, afternoon), the date and whether it repeats.</li>
    <li>Example: next Tuesday, Amina, Hodan and Abdi do pruning → pick the date, tap the three names, Session 🌅 Morning, Repeat: Once.</li>
    <li>Daily routine for the whole team (irrigation, climate reading, hygiene) → 👥 Everyone, Repeat: Every day.</li>
    <li>The leader can change or delete only the tasks the leader made. Everyone records their own work as usual.</li></ul>`)}
  ${sec('login', '🔐 Logins, passwords and safety', `<ul>
    <li><b>Forgot your username?</b> On the login screen tap <b>Forgot username?</b>. Usernames look like <b>firstname.ID</b> (e.g. amina.123); the main supervisor's is their e-mail. You can also type your student ID, phone or e-mail to get it by e-mail.</li>
    <li><b>Forgot your password?</b> Tap <b>Forgot password?</b> and type your username: the main supervisor is told and sends you a new one. The main supervisor gets a 6-digit code by e-mail instead.</li>
    <li><b>Wrong passwords:</b> after 5 wrong tries the login waits 5 minutes. After 5 such waits in a row it is <b>blocked</b> until the main supervisor unblocks it.</li>
    <li>When you change your password, the main supervisor is told (and you get an e-mail if one is saved for you). If you did not change it, tell the supervisor at once.</li>
    <li>Never share your password; never use someone else's login.</li></ul>`)}
  ${sec('fert', '🧪 Fertilizer guide for cucumber (note)', (() => {
    const a = Number(S.settings.area) || 240;
    const row = st => { const f = FERT_STAGE[st.key]; return `<tr><td>${st.icon} ${esc(st.label)}<br><small>days ${st.from}${st.to === Infinity ? '+' : '–' + st.to}</small></td>
      <td>${gPerGh(f.n)}</td><td>${f.p ? gPerGh(f.p) : '–'}</td><td>${gPerGh(f.k)}</td><td>${f.ca ? gPerGh(f.ca[0]) + '–' + gPerGh(f.ca[1]) : '–'}</td><td>${f.mg ? gPerGh(f.mg[0]) + '–' + gPerGh(f.mg[1]) : 'some'}</td></tr>
      <tr><td colspan="6"><small>${esc(f.note)}</small></td></tr>`; };
    return `<p><b>What the crop needs.</b> Cucumber is a heavy feeder: it needs most <b>potassium (K)</b>, then <b>nitrogen (N)</b>, then phosphorus (P), plus calcium (Ca) and magnesium (Mg). Each tonne of fruit takes away about 0.8–1.35 kg N, 0.3–0.9 kg P₂O₅ and 1.35–2.25 kg K₂O.</p>
    <p><b>Whole season, one greenhouse (${a} m²):</b> about N ${fmt(200 * a / 10000, 1)}–${fmt(240 * a / 10000, 1)} kg · P₂O₅ ${fmt(130 * a / 10000, 1)}–${fmt(150 * a / 10000, 1)} kg · K₂O ${fmt(300 * a / 10000, 1)}–${fmt(350 * a / 10000, 1)} kg (greenhouse cucumber in soil, 120–150 t/ha).</p>
    <p><b>Daily guide by crop stage</b> — grams of nutrient (not of fertilizer product) per greenhouse per day:</p>
    <div class="scrollx"><table class="data"><tr><th>Stage</th><th>N</th><th>P₂O₅</th><th>K₂O</th><th>CaO</th><th>MgO</th></tr>${CROP_STAGES.map(row).join('')}</table></div>
    <p class="hint">To turn nutrient into product: grams of product = grams of nutrient ÷ % in the bag × 100. Example: 15-30-15 has 15% N, so 84 g N needs 84 ÷ 15 × 100 = 560 g of 15-30-15 (which also gives 168 g P₂O₅ — more phosphorus than the fruiting crop needs; a high-potassium grade suits fruiting better). Fertigating every 4 days → multiply the daily amount by 4.</p>
    <p><b>Best practice</b></p>
    <ol>
      <li><b>Follow the supervisor's plan</b> — never guess a rate. Right product, right amount, right time, right place.</li>
      <li><b>Test first:</b> a soil test before the season and a water test (EC, pH). Most phosphorus, calcium (lime) and magnesium can go in the soil <b>before sowing</b> as base fertilizer.</li>
      <li><b>Little and often</b> with the drip water, in the <b>morning</b> session: run clean water 5–10 min → fertilizer → clean water 5–10 min to flush the lines.</li>
      <li><b>Never mix calcium fertilizers</b> (calcium nitrate, D3 Funa-Ca) <b>with phosphate or sulphate fertilizers</b> (15-30-15, DAP, MAP, potassium or magnesium sulphate) in the same tank — they form a sludge that <b>blocks the emitters</b>. Use two tanks or different days.</li>
      <li><b>Check the solution</b> if you have a meter: EC at the drippers not above <b>2.2 mS/cm</b> (dS/m), pH <b>5.5–6.5</b>. Young plants: weaker solution.</li>
      <li><b>Calcium</b> from fruit set to the end of harvest; <b>magnesium</b> all season — cucumber is very sensitive to magnesium shortage.</li>
      <li><b>Foliar feeding:</b> label rate only, early morning or late afternoon — never in the noon heat (leaf burn) or just before rain.</li>
      <li><b>Common hunger signs</b> (tell the supervisor, record 🔍 Plant health with a photo): pale older leaves = nitrogen · yellow between the veins of older leaves = magnesium · brown, dry leaf edges and fruits thin at the stem end = potassium · young leaves yellow with green veins = iron · young leaves cupped or burnt at the edge = calcium.</li>
      <li><b>Too much is harmful:</b> salt burn, soft leaves that attract pests, wasted money and polluted water.</li>
      <li><b>GAP:</b> gloves, mask and boots when handling fertilizer · store bags dry, off the floor, away from pesticides, food and water sources · <b>record every application</b> in 🧪 Fertilizer (product, amount, water, greenhouse) — this is your GAP record.</li>
    </ol>
    <p class="hint">Figures: Haifa Group cucumber crop guides (greenhouse, soil-grown); ICL cucumber guide (EC, Mg). They are general guides from Europe and Israel — adjust with soil tests and the supervisor's experience at SNU.</p>`;
  })())}
  ${sec('water', '💧 Irrigation advice and VPD', `<p><b>Water need</b> is worked out each day from the free weather data (FAO-56 method):</p>
    <p style="text-align:center"><b>Need (litres) = ET₀ × Kc × inside factor × area ÷ 0.9</b></p>
    <ul><li><b>ET₀</b> (mm): how much water the weather pulls out of a grass field today (Open-Meteo, outside).</li>
    <li><b>Kc</b>: cucumber's share of it, by <b>crop stage</b> (days after sowing):
      <table class="data"><tr><th>Stage</th><th>Days</th><th>Watering</th><th>Kc</th></tr>
      ${CROP_STAGES.map(st => `<tr><td>${st.icon} ${esc(st.label)}</td><td>${st.from}${st.to === Infinity ? '+' : '–' + st.to}</td><td>${st.water}</td><td>${stageKc(st.key)}</td></tr>`).join('')}</table>
      The supervisor sets the sowing date of each greenhouse (and can adjust the Kc values) in Farm settings.</li>
    <li><b>Inside factor</b> (${S.settings.ghFactor}): a greenhouse with shade and little wind needs less than outside. A starting value — the supervisor adjusts it.</li>
    <li><b>Area</b> ${S.settings.area} m² (30 m × 8 m); <b>0.9</b> = drip efficiency.</li>
    <li>Minutes = litres ÷ (${S.settings.emitters} emitters × ${S.settings.flow} L/h) × 60.</li></ul>
    <p>It is a guide: always check the soil and the plants. The supervisor decides.</p>
    <p><b>VPD</b> (vapour pressure deficit, kPa) tells how dry the air feels to the plant. Read the <b>temperature and humidity together</b> in each session in the 🌡️ Climate form; the app works it out. Daytime guide for cucumber: 🟢 about 0.75–1.35 kPa good; 🟡 lower = humid (disease risk) or higher = dry; 🔴 below 0.4 = very humid, above 2.0 = very dry/hot.</p>`)}
  ${sec('sync', '4. Internet and sync', so ? SO_GUIDE.sync : `<p>Everything is saved on the phone first, then sent to the team Google Sheet.</p>
    <table class="data"><tr><th>Top bar</th><th>Meaning</th></tr>
    <tr><td>✔ Synced</td><td>Everything is in the team sheet.</td></tr>
    <tr><td>⟳ 3 to sync</td><td>Sending in a moment.</td></tr>
    <tr><td>📶 No signal · 3 waiting</td><td>Saved on your phone. Sent automatically when internet returns.</td></tr>
    <tr><td>🔒 Not logged in</td><td>Log in again (password changed or session ended).</td></tr></table>
    <p>Tap the top bar to sync now. An <span style="color:#ffb300">orange dot</span> on a record means it has not been sent yet. <b>Do not uninstall the app or log out while records are waiting.</b></p>`)}
  ${sec('gap', '5. Safety and GAP rules', so ? SO_GUIDE.gap : `<ul>
    <li>After a <b>🛡️ spray</b>, always enter the <b>PHI</b> (pre-harvest interval, days) from the product label. Everyone then sees <i>"Do not harvest before …"</i>.</li>
    <li>The <b>🥒 Harvest</b> form turns red if it is not yet safe. Do not harvest — tell your supervisor.</li>
    <li>Protective clothing is a must for every spray and fertilizer job. Record it honestly.</li>
    <li>Record every visitor in the <b>🪪 Visitor log</b> and explain the hygiene rules.</li>
    <li>Fill the irrigation record for <b>every session</b> (morning, noon, afternoon).</li></ul>`)}
  ${sec('fix', '6. Mistakes and changes', so ? SO_GUIDE.fix : `<ul>
    <li>Open the record in <b>📒 Records</b> → <b>✏️ Edit</b> or <b>🗑 Delete</b>. You can change only <b>your own</b> records; ask the supervisor for others.</li>
    <li><b>⧉ Same again</b> copies a record — handy for the next irrigation session.</li>
    <li>Deleted records stay in the Google Sheet marked DELETED, so nothing is lost by accident.</li>
    <li>Forgot your password? Only the <b>main supervisor</b> can give you a new one — send them your name and student ID.</li>
    <li>Your login works for up to 4 months. The app warns you 2 weeks before it ends; ask the main supervisor to renew it if needed.</li></ul>`)}
  ${sec('data', '7. Where is the data and who can see it?', `
    <table class="data">
    <tr><th>Where</th><th>What is there</th><th>Who can see it</th></tr>
    <tr><td>Your phone</td><td>A copy of the team's records and tasks, so the app works offline.</td><td>Anyone using your phone while you are logged in. Logging out removes it from the phone.</td></tr>
    <tr><td>The Google Sheet</td><td>The master copy of every record, task and login (passwords are stored scrambled, never in plain text).</td><td>Only the project's Google account and the people the supervisor shares the Sheet with.</td></tr>
    <tr><td>Google Drive folder <i>SNU Greenhouse Record Photos</i></td><td>The photos (📷 Photo report and photos in other forms).</td><td>Private. Logged-in app users see them in the app.</td></tr>
    <tr><td>Sheet tab <i>Photo notes</i></td><td>Notes added later to photos.</td><td>Same as the records.</td></tr>
    <tr><td>Sheet tab <i>Security log</i></td><td>Password changes, forgot requests, wrong-password locks, blocks.</td><td>Main supervisor (app ⚙️ and Sheet).</td></tr>
    <tr><td>Google AI (Gemini), only if switched on</td><td>A photo and question sent from 🐛 Pest helper.</td><td>Sent to Google for the answer; not stored in the app.</td></tr></table>
    <ul style="margin-top:.6rem">
    <li><b>Interns</b> can add records, tick tasks and see the team's records and tasks. They can change only their own records and cannot download data. Each intern can change their own display name and photo.</li>
    <li>The <b>intern leader</b> can also plan tasks and assign them to team members.</li>
    <li>Supervisors see on the 👥 Team page who is active now and when each person last used the app.</li>
    <li><b>Supervisors</b> can also plan tasks, change farm settings, see reports and download data (Excel, PDF, backup).</li>
    <li>The <b>main supervisor</b> (owner of the Google Sheet) is the only one who creates, renews, resets and blocks logins.</li>
    <li>Each login works for up to <b>4 months</b>. A blocked or expired login stops working at the next sync, and the team records are removed from that phone. Past records stay in the Sheet.</li></ul>`)}
  ${isSup() ? sec('sup', '8. For the supervisor', `<ul>
    <li><b>Logins</b> (main supervisor): ⚙️ → Team logins → ＋ Add a student. Type name, student ID, e-mail and phone; the username and password are made for you. Send them by WhatsApp/e-mail from the green box. 🔄 Renew gives 1–4 more months; 🔑 New password when a student forgets theirs; Block when the internship ends.</li>
    <li><b>Plan the season:</b> 📅 Tasks → 🌱 Load season plan (from the Spring 2026 plans), then edit or pause tasks; assign tasks to interns by name.</li>
    <li><b>Farm settings</b> (greenhouses, emitters, flow, reminder time) are sent to every phone.</li>
    <li><b>Reports:</b> 📊 water, harvest, sales, sprays, task completion; print to PDF or export to Excel.</li>
    <li><b>Budget:</b> 📊 Reports → 💵 Budget. Plan each season (📋 Plan a season budget: planned costs per line, expected kg and price), then see planned against spent, income, profit, cost per kg and the break-even price, per greenhouse. Interns record 💸 Expenses and 📦 Inputs bought; costs for both greenhouses can be saved as "Both greenhouses (shared)".</li>
    <li><b>Language:</b> each person chooses English or Somali in ⚙️ (or on the login screen). Records and the Google Sheet stay in English.</li>
    <li><b>Google Sheet:</b> one tab per record type. Do not edit the <i>_data</i> or <i>Users</i> tabs by hand. Menu 🌱 SNU Records → morning report e-mails, Telegram reminders, emergency password reset.</li>
    <li>You can correct any intern's record; the record then shows "Changed by" with your name.</li></ul>`) : ''}
  ${contactHtml()}
  <p style="text-align:center" class="muted">Internship coordinators: Ibrahim Jamal &amp; Yasin Sh. Camir.</p>`;
}
async function submitConfig(form) {
  const config = {
    greenhouses: form.elements.gh.value.split(',').map(x => x.trim()).filter(Boolean),
    emitters: Number(form.elements.emitters.value) || DEFAULT_SETTINGS.emitters,
    flow: Number(form.elements.flow.value) || DEFAULT_SETTINGS.flow,
    remindMin: Number(form.elements.remindMin.value) || 0,
    place: form.elements.place.value.trim(),
    lat: form.elements.lat.value === '' ? undefined : Number(form.elements.lat.value),
    lon: form.elements.lon.value === '' ? undefined : Number(form.elements.lon.value),
    area: Number(form.elements.area.value) || DEFAULT_SETTINGS.area,
    ghFactor: Number(form.elements.ghFactor.value) || DEFAULT_SETTINGS.ghFactor,
    sowing: {}
  };
  S.settings.greenhouses.forEach((g, i) => { const v = form.elements['sow_' + i] && form.elements['sow_' + i].value; if (v) config.sowing[g] = v; });
  config.kcStages = {};
  CROP_STAGES.forEach(st => { const v = Number(form.elements['kc_' + st.key] && form.elements['kc_' + st.key].value); if (v > 0) config.kcStages[st.key] = v; });
  config.ghLoc = {};
  for (let i = 0; i < S.settings.greenhouses.length; i++) {
    const el = form.elements['loc_' + i];
    if (!el || !el.value.trim()) continue;
    const p = parseGps(el.value);
    if (!p) { toast(`${S.settings.greenhouses[i]}: GPS not understood. Use 2°02'19.3"N 45°17'26.1"E or 2.038694, 45.290583`, 6000); el.focus(); return; }
    config.ghLoc[S.settings.greenhouses[i]] = p;
  }
  if (!config.greenhouses.length) { toast('Enter at least one greenhouse'); return; }
  try {
    const r = await Sync.api('saveConfig', { config });
    applyConfig(S.settings, r.config);
    await saveSettings(S.settings);
    toast('Saved ✔ — every phone gets it at its next sync');
  } catch (e) { toast(/fetch|network|load failed/i.test(e.message) ? 'Connect to the internet to change farm settings.' : e.message, 5000); }
}
async function submitPassword(form) {
  const oldPassword = form.elements.oldPassword.value, newPassword = form.elements.newPassword.value;
  if (newPassword.length < 6) { toast('New password: at least 6 characters'); return; }
  if (newPassword !== form.elements.newPassword2.value) { toast('The two new passwords are not the same'); return; }
  try { await Sync.api('password', { oldPassword, newPassword }); form.reset(); toast('Password changed ✔'); }
  catch (e) { toast(/fetch|network|load failed/i.test(e.message) ? 'Connect to the internet to change the password.' : e.message, 5000); }
}
async function submitAddUser(form) {
  const el = form.elements;
  const edit = form.dataset.mode === 'edit';
  const old = edit ? _users.find(x => x.username === el.username.value) : null;
  const user = Object.assign({}, old || { active: true }, {
    isNew: !edit,
    name: el.name.value.trim(), studentId: el.studentId.value.trim(), email: el.email.value.trim(), phone: el.phone.value.trim(),
    username: el.username.value.trim().toLowerCase(),
    role: old && old.main ? 'supervisor' : el.role.value,
    months: el.months ? el.months.value : '',
    leader: el.leader ? el.leader.checked && el.role.value === 'intern' : false
  });
  if (!edit) user.password = el.password.value.trim();
  if (!user.name || !user.username || (!edit && !user.password)) { toast('Fill in the name (the username and password are made for you)'); return; }
  const r = await saveUser(user, edit ? 'Saved ✔' : '');
  if (!r) return;
  if (!edit) showCredentials(Object.assign({}, user, { username: r.username, expires: r.expires }), user.password);
  resetUserForm();
}
function resetUserForm() {
  const box = $('#userFormBox');
  if (!box) return;
  box.innerHTML = '<summary><b>＋ Add a student / login</b></summary>' + userFormHtml();
  box.open = false;
}
function appUrl() { return location.origin + location.pathname; }
async function shareText(title, text, url) {
  const data = url ? { title, text, url } : { title, text };
  if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const all = url ? text + '\n' + url : text;
  try { await navigator.clipboard.writeText(all); toast('Copied — paste it in WhatsApp or Telegram'); }
  catch (e) { prompt('Copy this:', all); }
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const chip = e.target.closest('.chip');
  const chipsBox = chip && chip.parentElement && chip.parentElement.dataset.chips !== undefined ? chip.parentElement : null;
  if (chipsBox) {
    e.preventDefault();
    if (chipsBox.dataset.multi === '1') chip.classList.toggle('on');
    else { const was = chip.classList.contains('on'); $$('.chip', chipsBox).forEach(c => c.classList.remove('on')); if (!was) chip.classList.add('on'); }
    if (chipsBox.dataset.chips === 'assignees') {
      // "Everyone" or named people, not both.
      const all = $('.chip[data-val="*"]', chipsBox);
      if (chip === all && all.classList.contains('on')) $$('.chip', chipsBox).forEach(c => { if (c !== all) c.classList.remove('on'); });
      else if (chip !== all && chip.classList.contains('on')) all.classList.remove('on');
      if (!$('.chip.on', chipsBox)) all.classList.add('on');
    }
    if (chipsBox.dataset.chips === 'session') {
      // Picking a session moves the time into it (unless a time inside that session is already set).
      if (!chip.classList.contains('on')) chip.classList.add('on');
      const f = chipsBox.closest('form'), s = SESSION_BY_KEY[chip.dataset.val];
      if (f && f.elements.time && !(f.elements.time.value >= s.from && f.elements.time.value < s.to)) f.elements.time.value = s.from;
    }
    refreshComputed();
    return;
  }
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (['search', 'sched-pick', 'restore'].includes(a)) return;
  switch (a) {
    case 'sync-now': doSync(true); break;
    case 'gh-filter': S.recFilter.gh = el.dataset.gh; route(); break;
    case 'type-filter': S.recFilter.type = el.dataset.type; history.replaceState(null, '', '#/records'); route(); break;
    case 'rep-period': S.repPeriod = el.dataset.p; route(); break;
    case 'rep-gh': S.repGh = el.dataset.gh; route(); break;
    case 'bud-season': S.budSeason = el.dataset.s; route(); break;
    case 'bud-gh': S.budGh = el.dataset.gh; route(); break;
    case 'export-budget': if (isSup()) exportBudget(); break;
    case 'set-lang': I18N.set(el.dataset.l); break;
    case 'ph-days': S.photoFilter.days = el.dataset.v; route(); break;
    case 'ph-sec': S.photoFilter.sec = el.dataset.v; route(); break;
    case 'export-photos': if (isSup()) exportPhotos(); break;
    case 'add-pnote': {
      const r = S.items.find(i => i.id === el.dataset.id);
      if (!r) return;
      const text = (prompt('Note on this photo (what you see now, what was done, how it changed):') || '').trim();
      if (!text) return;
      await saveItem({ id: uid('pn'), kind: 'pnote', type: 'pnote', gh: r.gh, date: today(), data: { recordId: r.id, text: text.slice(0, 1000) } });
      toast('Note added ✔');
      route();
      break;
    }
    case 'del-pnote': {
      const n = S.items.find(i => i.id === el.dataset.id);
      if (!n || !confirm('Delete this note?')) return;
      await saveItem(Object.assign({}, n, { deleted: true }));
      route();
      break;
    }
    case 'pest-sym': S.pestSym = el.dataset.v; route(); break;
    case 'co-cat': S.coCat = el.dataset.v; route(); break;
    case 'force-update': forceUpdate(); break;
    case 'set-theme': localStorage.setItem('theme', el.dataset.t); applyTheme(); route(); break;
    case 'theme-toggle': localStorage.setItem('theme', themeNow() === 'dark' ? 'light' : 'dark'); applyTheme(); break;
    case 'mk-crop': S.mkCrop = el.dataset.v; route(); break;
    case 'pest-record': {
      const p = PEST_BY_KEY[el.dataset.k];
      sessionStorage.setItem('formPrefill', JSON.stringify({ issues: [p.issue], issueOther: p.name }));
      location.hash = '#/new/health?prefill=1';
      break;
    }
    case 'ai-save': {
      if (!S.aiLast) return;
      sessionStorage.setItem('formPrefill', JSON.stringify({ photo: S.aiLast.image || '', issueOther: (S.aiLast.question || '').slice(0, 200), action: 'AI suggestion (to check): ' + S.aiLast.answer.replace(/\*\*/g, '').slice(0, 1500) }));
      location.hash = '#/new/health?prefill=1';
      break;
    }
    case 'sec-refresh': loadSecurity(); break;
    case 'ai-key-remove': {
      if (!confirm('Remove the AI key? The AI helper stops working until a key is added again.')) return;
      try { await Sync.api('aiKey', { key: '' }); toast('AI key removed'); loadAiStatus(); } catch (e) { toast(e.message, 5000); }
      break;
    }
    case 'user-unlock': {
      const u = _users.find(x => x.username === el.dataset.u);
      await saveUser(Object.assign({}, u, { unlock: true }), `${u.name} can try to log in again`);
      break;
    }
    case 'sched-day': S.schedDay = el.dataset.day; route(); break;
    case 'cancel-form': history.length > 1 ? history.back() : (location.hash = '#/today'); break;
    case 'use-estimate': { const f = $('form[data-form="record"]'); f.elements.litres.value = el.dataset.val; break; }
    case 'use-minutes': { const f = $('form[data-form="record"]'); f.elements.minutes.value = el.dataset.val; refreshComputed(); break; }
    case 'toggle-done': {
      const id = doneId(el.dataset.task, el.dataset.day);
      const existing = S.items.find(i => i.id === id);
      const task = S.items.find(i => i.id === el.dataset.task);
      if (existing && !existing.deleted) await saveItem(Object.assign({}, existing, { deleted: true }));
      else await saveItem({ id, kind: 'done', type: 'done', gh: task ? task.gh : '', date: el.dataset.day, data: { taskId: el.dataset.task, title: task ? task.data.title : '' }, deleted: false, by: S.settings.user, createdAt: existing ? existing.createdAt : 0 });
      route();
      break;
    }
    case 'delete-record': {
      if (!confirm('Delete this record? It is also removed from the Google Sheet view (kept as deleted for the audit trail).')) return;
      const r = S.items.find(i => i.id === el.dataset.id);
      await saveItem(Object.assign({}, r, { deleted: true }));
      toast('Record deleted');
      location.hash = '#/records';
      break;
    }
    case 'delete-task': {
      if (!confirm('Delete this task and all its future reminders?')) return;
      const t = S.items.find(i => i.id === el.dataset.id);
      await saveItem(Object.assign({}, t, { deleted: true }));
      toast('Task deleted');
      location.hash = '#/schedule';
      break;
    }
    case 'enable-notify': enableNotify(); break;
    case 'export-ics': exportIcs(); break;
    case 'task-scope': S.taskScope = el.dataset.s; route(); break;
    case 'calendar': connectCalendar(false); break;
    case 'calendar-reset': connectCalendar(true); break;
    case 'cal-copy': {
      const url = $('#calBox').dataset.url;
      try { await navigator.clipboard.writeText(url); toast('Link copied ✔ — in your calendar choose "Add calendar → From URL"'); }
      catch (_) { prompt('Copy this link:', url); }
      break;
    }
    case 'photo-remove': {
      const f = $('form[data-form="profile"]');
      f.elements.photo.value = '';
      $('[data-avatar-prev]', f).outerHTML = avatarHtml(f.elements.name.value, '', 'big" data-avatar-prev="1');
      toast('Photo removed — press 💾 Save profile');
      break;
    }
    case 'user-leader': {
      const u = _users.find(x => x.username === el.dataset.u);
      if (!u.leader && !confirm(`Make ${u.name} the intern leader? They can plan tasks and assign them to the team (and change the tasks they made). They still cannot see reports or downloads.`)) return;
      await saveUser(Object.assign({}, u, { leader: !u.leader }), u.leader ? `${u.name} is no longer leader` : `${u.name} is now the intern leader 🎖️`);
      break;
    }
    case 'print': window.print(); break;
    case 'export-csv': if (isSup()) exportCsv(); break;
    case 'logout': logout(); break;
    case 'nav-back': if (_navPos > 0) history.back(); else if (location.hash && location.hash !== '#/today') location.hash = '#/today'; break;
    case 'nav-fwd': history.forward(); break;
    case 'wx-from-gh': {
      const f = el.closest('form'), pts = [];
      S.settings.greenhouses.forEach((g, i) => { const p = f.elements['loc_' + i] && parseGps(f.elements['loc_' + i].value); if (p) pts.push(p); });
      if (!pts.length) { toast('Enter the greenhouse GPS first'); break; }
      f.elements.lat.value = (pts.reduce((a, p) => a + p.lat, 0) / pts.length).toFixed(4);
      f.elements.lon.value = (pts.reduce((a, p) => a + p.lon, 0) / pts.length).toFixed(4);
      toast('Weather point set — press 💾 Save for everyone');
      break;
    }
    case 'use-my-location': {
      if (!navigator.geolocation) { toast('This device cannot give its location.'); return; }
      toast('Finding your location…');
      navigator.geolocation.getCurrentPosition(p => {
        const f = $('form[data-form="config"]');
        f.elements.lat.value = p.coords.latitude.toFixed(4);
        f.elements.lon.value = p.coords.longitude.toFixed(4);
        toast('Location filled in. Press 💾 Save for everyone.');
      }, () => toast('Location not available. Allow location for this app, or type it.'), { enableHighAccuracy: true, timeout: 15000 });
      break;
    }
    case 'install': doInstall(); break;
    case 'install-later': Install.snooze(); refreshInstallUi(); toast('OK — install it any time from ⚙️'); break;
    case 'forgot-pw':
      alert(`Only the main supervisor can give you a new password.\n\n${HELP_CONTACT.name}\n📱 ${phoneNice(HELP_CONTACT.phone)} (call or WhatsApp)\n✉️ ${HELP_CONTACT.email}\n\nSend your full name and student ID. You will get a new password.`);
      break;
    case 'user-reset': {
      const u = _users.find(x => x.username === el.dataset.u);
      if (!confirm(`Give ${u.name} a new password? Their old password stops working and their phone must log in again.`)) return;
      const pw = newPassword();
      if (await saveUser(Object.assign({}, u, { password: pw }), 'New password made ✔')) showCredentials(u, pw);
      break;
    }
    case 'user-renew': {
      const u = _users.find(x => x.username === el.dataset.u);
      const m = prompt(`Renew access for ${u.name}.\nCurrent: ${u.expires ? 'until ' + u.expires : 'no end date'}.\n\nHow many months from today? (1–${MAX_MONTHS})`, String(MAX_MONTHS));
      if (m === null) return;
      const months = Number(m);
      if (!(months >= 1 && months <= MAX_MONTHS)) { toast(`Enter a number from 1 to ${MAX_MONTHS}`); return; }
      const r = await saveUser(Object.assign({}, u, { months, active: true }), '');
      if (r) toast(`${u.name}: access until ${niceDate(r.expires)} ✔`, 4000);
      break;
    }
    case 'user-edit': {
      const u = _users.find(x => x.username === el.dataset.u);
      const box = $('#userFormBox');
      box.innerHTML = '<summary><b>✏️ Edit login</b></summary>' + userFormHtml(u);
      box.open = true;
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    }
    case 'user-form-cancel': resetUserForm(); break;
    case 'cred-copy': {
      const text = $('#credBox').dataset.text;
      try { await navigator.clipboard.writeText(text); toast('Copied ✔ — paste it in WhatsApp, SMS or e-mail'); }
      catch (_) { prompt('Copy this:', text); }
      break;
    }
    case 'cred-share': shareText('SNU Greenhouse Records login', $('#credBox').dataset.text, ''); break;
    case 'cred-close': $('#credBox').innerHTML = ''; break;
    case 'user-role': {
      const u = _users.find(x => x.username === el.dataset.u);
      const role = u.role === 'supervisor' ? 'intern' : 'supervisor';
      if (!confirm(`Make ${u.name} a ${role}?${role === 'supervisor' ? ' Supervisors can plan tasks, see reports and download all data (but cannot manage logins).' : ''}`)) return;
      await saveUser(Object.assign({}, u, { role }), `${u.name} is now a ${role}`);
      break;
    }
    case 'user-toggle': {
      const u = _users.find(x => x.username === el.dataset.u);
      if (u.active && !confirm(`Block ${u.name}? Their login stops working and the team records are removed from their phone at its next sync. Their past records stay in the Sheet.`)) return;
      await saveUser(Object.assign({}, u, { active: !u.active }), u.active ? `${u.name} is blocked` : `${u.name} can log in again`);
      break;
    }
    case 'share-app': shareText('SNU Greenhouse Records', 'Open the SNU Greenhouse farm records app:', appUrl()); break;
    case 'share-setup': {
      const cfg = btoa(unescape(encodeURIComponent(JSON.stringify({ u: S.settings.syncUrl }))));
      shareText('SNU Greenhouse Records — setup', 'Open this link on your phone, then log in with the username and password I give you:', appUrl() + '#setup=' + cfg);
      break;
    }
    case 'backup': {
      if (!isSup()) return;
      const all = await DB.everything();
      download(`snu-greenhouse-backup-${today()}.json`, JSON.stringify({ app: 'snu-farm-records', version: APP_VERSION, exported: new Date().toISOString(), items: all }, null, 1), 'application/json');
      break;
    }
    case 'wipe': {
      const pending = S.items.filter(i => i.synced === 0).length;
      if (!confirm((pending ? `⚠ ${pending} record(s) are NOT synced yet and will be lost.\n\n` : '') + 'Delete ALL records, tasks and settings from this phone? This cannot be undone.')) return;
      await DB.clearAll();
      localStorage.clear();
      location.hash = '#/today';
      location.reload();
      break;
    }
  }
});

document.addEventListener('input', e => {
  if (e.target.matches('[data-action="search"]')) {
    S.recFilter.q = e.target.value;
    clearTimeout(e.target._t);
    const pos = e.target.selectionStart;
    e.target._t = setTimeout(() => { route(); const s = $('[data-action="search"]'); if (s) { s.focus(); s.setSelectionRange(pos, pos); } }, 350);
    return;
  }
  if (e.target.matches('[data-action="co-search"]')) {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.cocard').forEach(c => { c.hidden = !!q && !c.dataset.s.includes(q); });
    return;
  }
  if (e.target.closest('form[data-form="record"]')) {
    // Quantity × price each → fill in the total (it can still be changed by hand afterwards).
    if (F && e.target.name) F.type.fields.filter(f => f.autoFrom && f.autoFrom.includes(e.target.name)).forEach(f => {
      const form = e.target.form, [a, b] = f.autoFrom.map(k => num(form.elements[k] && form.elements[k].value));
      if (a != null && b != null && form.elements[f.k]) form.elements[f.k].value = Math.round(a * b * 100) / 100;
    });
    refreshComputed();
  }
  // New login: make the username from the name and student ID as they are typed.
  const uf = e.target.closest('form[data-form="adduser"][data-mode="new"]');
  if (uf && e.target.matches('[data-gen]')) uf.elements.username.value = makeUsername(uf.elements.name.value, uf.elements.studentId.value);
});

document.addEventListener('change', async e => {
  const t = e.target;
  if (t.matches('[data-action="sched-pick"]')) { S.schedDay = t.value || today(); route(); return; }
  if (t.name === 'repeat' && t.form && t.form.dataset.form === 'task') { syncRepeatFields(t.form); return; }
  if (t.form && t.form.dataset.form === 'record' && F) {
    if (t.name === 'stage') F.autoStage = false;   // picked by hand: stop following the greenhouse
    if ((t.name === '__gh' || t.name === '__date') && F.autoStage && t.form.elements.stage) {
      t.form.elements.stage.value = autoStage(t.form.elements.__gh.value, t.form.elements.__date.value);
      refreshComputed();
    }
  }
  if (t.matches('[data-avatar]')) {
    const file = t.files[0];
    if (!file) return;
    const url = await resizeAvatar(file);
    const f = t.closest('form');
    f.elements.photo.value = url;
    $('[data-avatar-prev]', f).outerHTML = avatarHtml('', url, 'big" data-avatar-prev="1');
    toast('Photo ready — press 💾 Save profile');
    return;
  }
  if (t.matches('[data-aiphoto]')) {
    const file = t.files[0];
    if (!file) return;
    const url = await resizeImage(file, 1024, 0.7);
    const fm = t.closest('form');
    fm.elements.image.value = url;
    const img = $('#aiPrev'); img.src = url; img.hidden = false;
    return;
  }
  if (t.matches('[data-photo]')) {
    const file = t.files[0];
    if (!file) return;
    const url = await resizeImage(file, 1024, 0.6);
    const field = t.closest('.field');
    field.querySelector('input[type=hidden]').value = url;
    const img = field.querySelector('img');
    img.src = url; img.hidden = false;
    return;
  }
  if (t.matches('[data-action="restore"]')) {
    const file = t.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data.items) throw new Error('Not a backup file');
      if (!confirm(`Restore ${data.items.length} items from this backup? Newer versions already on this phone are kept.`)) return;
      let n = 0;
      for (const it of data.items) {
        const cur = await DB.get(it.id);
        if (!cur || Number(it.updatedAt) > Number(cur.updatedAt)) { it.synced = 0; await DB.put(it); n++; }
      }
      await reload();
      toast(`Restored ${n} items ✔`);
      scheduleSync();
    } catch (err) { toast('Restore failed: ' + err.message, 4000); }
  }
});

document.addEventListener('submit', async e => {
  const form = e.target;
  e.preventDefault();
  switch (form.dataset.form) {
    case 'record': await submitRecord(form); break;
    case 'task': await submitTask(form); break;
    case 'template': await submitTemplate(form); break;
    case 'login': await submitLogin(form); break;
    case 'password': await submitPassword(form); break;
    case 'adduser': await submitAddUser(form); break;
    case 'config': await submitConfig(form); break;
    case 'profile': await submitProfile(form); break;
    case 'forgot': await submitForgot(form); break;
    case 'resetcode': await submitResetCode(form); break;
    case 'aikey': await submitAiKey(form); break;
    case 'aiask': await submitAiAsk(form); break;
  }
});

function resizeImage(file, max, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/* ---------- setup link (#setup=...) ---------- */
async function applySetupLink() {
  const m = location.hash.match(/^#setup=(.+)$/);
  if (!m) return false;
  try {
    const cfg = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if (cfg.u && cfg.u !== S.settings.syncUrl) {
      S.settings.syncUrl = cfg.u;
      await saveSettings(S.settings);
      await DB.metaSet('lastPull', 0);
    }
    toast(S.settings.token ? 'Already set up ✔' : 'Connected to the team server ✔ Now log in.');
  } catch (e) { toast('That setup link is not valid'); }
  history.replaceState(null, '', location.pathname + '#/today');
  return true;
}

/* ---------- boot ---------- */
/* ---------- INSTALL AS AN APP (Android: one tap; iPhone: Add to Home Screen) ---------- */
const Install = {
  evt: null,   // Chrome's install prompt, kept until the user taps the button
  ua: navigator.userAgent,
  get ios() { return /iphone|ipad|ipod/i.test(this.ua) || (/Macintosh/.test(this.ua) && navigator.maxTouchPoints > 1); },
  get android() { return /android/i.test(this.ua); },
  get desktop() { return !this.ios && !this.android; },
  get edge() { return /Edg\//.test(this.ua); },
  get firefox() { return /Firefox\//.test(this.ua); },
  get installed() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
  // Browsers inside WhatsApp, Facebook, Instagram, Telegram… cannot install apps.
  get inAppBrowser() { return /FBAN|FBAV|Instagram|Line\/|WhatsApp|Telegram|; wv\)/i.test(this.ua); },
  get iosNotSafari() { return this.ios && /CriOS|FxiOS|EdgiOS|OPiOS/i.test(this.ua); },
  get canPrompt() { return !!this.evt; },
  snoozed() { return Number(localStorage.getItem('installSnooze') || 0) > Date.now(); },
  snooze() { localStorage.setItem('installSnooze', String(Date.now() + 3 * 86400000)); }
};
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); Install.evt = e; if (S.settings) refreshInstallUi(); });
window.addEventListener('appinstalled', () => { Install.evt = null; toast('App installed ✔ — open it from the SNU Records icon on your home screen', 6000); refreshInstallUi(); });

function refreshInstallUi() { $$('[data-install-slot]').forEach(el => { el.outerHTML = installBanner(el.dataset.installSlot); }); }
/* Small banner for the login and Today screens; empty when installed or snoozed. */
function installBanner(where) {
  const slot = `data-install-slot="${where}"`;
  if (Install.installed || (where === 'today' && Install.snoozed())) return `<div ${slot} hidden></div>`;
  const what = Install.desktop ? 'on this computer: own window, Start-menu and taskbar icon, works offline.' : 'on your phone: icon on the home screen, full screen, works offline.';
  return `<div class="alert info row install-banner" ${slot}>${Install.desktop ? '💻' : '📲'} <span><b>Install the app</b> ${what}</span>
    <span class="spacer"></span><button class="btn small primary" data-action="install">Install</button>
    ${where === 'today' ? '<button class="btn small" data-action="install-later" aria-label="Remind me later">Later</button>' : ''}</div>`;
}
async function doInstall() {
  if (Install.installed) { toast('The app is already installed ✔'); return; }
  if (Install.evt) {
    Install.evt.prompt();
    const r = await Install.evt.userChoice.catch(() => ({}));
    Install.evt = null;
    if (r.outcome !== 'accepted') toast('Not installed. You can install it any time from ⚙️ or the Guide.');
    refreshInstallUi();
    return;
  }
  location.hash = '#/install';
}
const SHARE_ICON = '<svg width="18" height="22" viewBox="0 0 18 22" style="vertical-align:-4px" aria-label="Share"><path d="M9 1v13M4.5 5.5 9 1l4.5 4.5M3 9H1.5v11.5h15V9H15" fill="none" stroke="#1565c0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function renderInstall() {
  const step = (n, html) => `<li><span class="stepno">${n}</span><div>${html}</div></li>`;
  const android = `<div class="card" id="i-android"><h2>🤖 Android phone</h2>
    ${Install.canPrompt ? `<p>Tap the button. The phone asks "Install app?" → tap <b>Install</b>.</p><button class="btn primary block" data-action="install">📲 Install now</button>` : ''}
    <ol class="steps">
      ${Install.inAppBrowser ? step('!', 'You opened the link inside WhatsApp/Telegram. Tap <b>⋮</b> (top right) → <b>Open in Chrome</b> first.') : ''}
      ${step(1, 'Open the link in <b>Chrome</b>.')}
      ${step(2, 'Tap the <b>⋮</b> menu (top right).')}
      ${step(3, 'Tap <b>Install app</b> (or <b>Add to Home screen</b>) → <b>Install</b>.')}
      ${step(4, 'Open <b>SNU Records</b> from the home screen or app list, and log in.')}
    </ol></div>`;
  const iphone = `<div class="card" id="i-iphone"><h2>🍎 iPhone / iPad</h2>
    <ol class="steps">
      ${Install.iosNotSafari || Install.inAppBrowser ? step('!', 'Open the link in <b>Safari</b> first (copy the link and paste it in Safari). Other browsers on iPhone may not offer this.') : ''}
      ${step(1, 'Open the link in <b>Safari</b>.')}
      ${step(2, `Tap the <b>Share</b> button ${SHARE_ICON} (bottom of the screen, or top on iPad).`)}
      ${step(3, 'Scroll down and tap <b>Add to Home Screen</b> ➕.')}
      ${step(4, 'Tap <b>Add</b> (top right).')}
      ${step(5, 'Open <b>SNU Records</b> from the home screen and <b>log in there</b> (the icon app is separate from Safari). Always use the icon from now on: reminders work only there (iOS 16.4 or newer).')}
    </ol>
    <p class="hint">Install <b>before</b> you start recording: records saved in Safari stay in Safari until they are sent.</p></div>`;
  const INSTALL_ICON = '<svg width="20" height="18" viewBox="0 0 20 18" style="vertical-align:-3px" aria-label="Install icon"><rect x="1" y="1" width="18" height="12" rx="1.5" fill="none" stroke="#333" stroke-width="1.6"/><path d="M6 17h8M10 4v6M7.5 7.5 10 10l2.5-2.5" fill="none" stroke="#333" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const pc = `<div class="card" id="i-pc"><h2>💻 Windows PC / laptop</h2>
    ${Install.canPrompt ? `<p>Click the button, then <b>Install</b>.</p><button class="btn primary block" data-action="install">💻 Install on this PC</button>` : ''}
    ${Install.firefox ? '<div class="alert warn">Firefox cannot install apps. Open the link in <b>Chrome</b> or <b>Microsoft Edge</b>.</div>' : ''}
    <p><b>Google Chrome</b></p><ol class="steps">
      ${step(1, `Click the install icon ${INSTALL_ICON} at the right end of the address bar,`)}
      ${step(2, 'or open the <b>⋮</b> menu → <b>Cast, save and share</b> → <b>Install page as app…</b>')}
      ${step(3, 'Click <b>Install</b>.')}
    </ol>
    <p><b>Microsoft Edge</b></p><ol class="steps">
      ${step(1, `Click the app icon ${INSTALL_ICON} in the address bar,`)}
      ${step(2, 'or open the <b>⋯</b> menu → <b>Apps</b> → <b>Install this site as an app</b>.')}
      ${step(3, 'Click <b>Install</b>.')}
    </ol>
    <p class="hint">The app gets its own window, a Start-menu entry and a desktop/taskbar icon (right-click it → <b>Pin to taskbar</b>). It works offline like on the phone. You stay logged in.</p></div>`;
  const order = Install.desktop ? pc + android + iphone : Install.ios ? iphone + android + pc : android + iphone + pc;
  return `<h1>📲 Install the app</h1>
    ${Install.installed ? '<div class="alert ok">✔ You are using the installed app.</div>' : '<p class="muted">Free, no app store needed. Takes 30 seconds. Updates come by themselves.</p>'}
    ${order}
    <div class="card"><h3>After installing</h3><ul>
      <li>Turn on reminders: <b>📅 Tasks → 🔔 Turn on reminders</b>.</li>
      <li>The app works without internet; records are sent when you are online.</li>
      <li>Do not delete the app while records are waiting to be sent (top bar).</li></ul></div>
    <p style="text-align:center"><a class="btn" href="#/today">Back</a></p>`;
}

/* 🔄 Update the app now: throw away the stored app files (never the records — those are in a separate
   store on the phone) and load the newest version from the internet. */
async function forceUpdate() {
  if (!navigator.onLine) { toast('You need internet to update the app.', 4000); return; }
  toast('Updating the app…', 8000);
  try { if (S.items.some(i => i.synced === 0)) await doSync(false); } catch (e) { /* records stay safe on the phone */ }
  try {
    if ('serviceWorker' in navigator) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    if (window.caches) for (const k of await caches.keys()) await caches.delete(k);
    for (const p of ['./', 'index.html', 'styles.css', 'sw.js', 'js/app.js', 'js/schema.js', 'js/i18n.js', 'js/companies.js', 'js/resources.js', 'js/learn.js', 'js/sync.js', 'js/db.js', 'js/tasks.js', 'js/config.js'])
      await fetch(p, { cache: 'reload' }).catch(() => {});
  } catch (e) { /* reload anyway */ }
  S._reloading = true;
  location.reload();
}

async function boot() {
  S.settings = await getSettings();
  await applySetupLink();
  await reload();
  if ('serviceWorker' in navigator) {
    // A new version took over: reload once so it shows now (not only at the next opening),
    // unless the user is filling in a form.
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || S._reloading) return;
      const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('form');
      if (typing) { toast('A new version of the app is ready — it opens next time.', 5000); return; }
      S._reloading = true;
      location.reload();
    });
    try {
      S.reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      navigator.serviceWorker.addEventListener('message', ev => { if (ev.data === 'synced') reload().then(route); });
      // An installed app can stay open for days: look for a new version each time it is opened again, and every 30 minutes.
      const check = () => { if (navigator.onLine && S.reg) S.reg.update().catch(() => {}); };
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      setInterval(check, 30 * 60 * 1000);
      check();
    } catch (e) { console.warn('Service worker not registered', e); }
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.addEventListener('hashchange', route);
  window.addEventListener('online', () => { updateSyncPill(); doSync(false); });
  window.addEventListener('offline', updateSyncPill);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminders(); scheduleSync(300); } });
  route();
  doSync(false);
  setInterval(checkReminders, 30000);
  setInterval(() => doSync(false), 3 * 60 * 1000);
  checkReminders();
}
boot();
