/* Task schedule logic (no DOM; also used by the service worker for reminders). */

function ymd(d) {
  const dt = d instanceof Date ? d : new Date(d);
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
}
function parseYmd(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
function addDays(s, n) {
  const d = parseYmd(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
}
function daysBetween(a, b) {
  return Math.round((parseYmd(b) - parseYmd(a)) / 86400000);
}

/* Does this task happen on day `day` (YYYY-MM-DD)? */
function taskOccursOn(task, day) {
  const t = task.data || {};
  if (task.deleted || t.paused) return false;
  const start = task.date;
  if (!start || day < start) return false;
  if (t.until && day > t.until) return false;
  const diff = daysBetween(start, day);
  switch (t.repeat) {
    case 'daily': return true;
    case 'everyN': return diff % Math.max(1, Number(t.n) || 1) === 0;
    case 'weekly': return (t.weekdays || []).includes(parseYmd(day).getDay());
    default: return day === start;
  }
}

function occurrencesOn(tasks, day) {
  return tasks.filter(t => taskOccursOn(t, day))
    .sort((a, b) => (a.data.time || '99').localeCompare(b.data.time || '99'));
}

/* The farm day has three work sessions. */
const FARM_SESSIONS = [
  { key: 'morning', label: 'Morning', icon: '🌅', from: '07:00', to: '09:00', hours: '7–9 AM' },
  { key: 'noon', label: 'Noon', icon: '☀️', from: '12:00', to: '13:00', hours: '12–1 PM' },
  { key: 'afternoon', label: 'Afternoon', icon: '🌇', from: '16:00', to: '18:00', hours: '4–6 PM' }
];
const SESSION_BY_KEY = Object.fromEntries(FARM_SESSIONS.map(s => [s.key, s]));
/* Session of a task: the one chosen, or worked out from its time. */
function sessionOf(task) {
  const d = task.data || {};
  if (SESSION_BY_KEY[d.session]) return d.session;
  const t = d.time || '07:00';
  return t < '11:00' ? 'morning' : t < '15:00' ? 'noon' : 'afternoon';
}
/* Is this task for this person? No one chosen, or "Everyone" = the whole team. */
function taskIsFor(task, username) {
  const a = (task.data || {}).assignees;
  return !Array.isArray(a) || !a.length || a.includes('*') || a.includes(username);
}

function doneId(taskId, day) { return 'done_' + taskId + '_' + day; }

function repeatLabel(t) {
  const d = t.data || {};
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  let s;
  switch (d.repeat) {
    case 'daily': s = 'Every day'; break;
    case 'everyN': s = 'Every ' + (d.n || 1) + ' days'; break;
    case 'weekly': s = 'Weekly: ' + (d.weekdays || []).map(i => names[i]).join(', '); break;
    default: s = 'Once';
  }
  return s + (d.until && d.repeat && d.repeat !== 'none' ? ' until ' + d.until : '');
}
