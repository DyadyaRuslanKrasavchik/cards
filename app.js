'use strict';
/* Уруру — офлайн-приложение для заучивания слов.
   Все данные хранятся только на этом устройстве (localStorage). Никаких сетевых запросов. */
{
const VERSION = '1.3';
const KEY = 'kartochki.v1';
const app = document.getElementById('app');
const dlg = document.getElementById('dlg');
const toastEl = document.getElementById('toast');

/* ---------- утилиты ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return n + ' ' + (m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c); };
const DATE_RE = /^\d{4}-\d\d-\d\d$/;

const I = {
  back:'<path d="M15 18l-6-6 6-6"/>', plus:'<path d="M12 5v14M5 12h14"/>', search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  sound:'<path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  star:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  shuffle:'<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', swap:'<path d="M7 16V4M3 8l4-4 4 4M17 8v12M21 16l-4 4-4-4"/>',
  close:'<path d="M18 6L6 18M6 6l12 12"/>', edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', check:'<path d="M20 6L9 17l-5-5"/>', undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>',
  cards:'<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>', brain:'<path d="M12 5a3 3 0 1 0-5.9.8A3 3 0 0 0 4 11a3 3 0 0 0 1.5 5.2A3 3 0 0 0 12 18zM12 5a3 3 0 1 1 5.9.8A3 3 0 0 1 20 11a3 3 0 0 1-1.5 5.2A3 3 0 0 1 12 18zM12 5v13"/>',
  test:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>', match:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  repeat:'<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', share:'<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const ic = n => '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>';

/* ---------- данные ---------- */
function blank() {
  return { v: 1, sets: [], settings: { answer: 'd', autoSpeak: false, rate: 0.9, filter: 'all' }, stats: { days: {} }, examples: {} };
}
/* примеры предложений: ключ — слово в нижнем регистре без пробелов по краям, значение — список {en, ru, gap} */
function exKey(t) { return String(t ?? '').trim().toLowerCase(); }
function cleanExList(list) {
  if (!Array.isArray(list)) return [];
  const s = (x, n) => typeof x === 'string' ? x.slice(0, n).trim() : '';
  return list.filter(e => e && typeof e === 'object').slice(0, 20)
    .map(e => ({ en: s(e.en, 500), ru: s(e.ru, 500), gap: s(e.gap, 200) })).filter(e => e.en);
}
function sample() {
  const words = [['apple','яблоко'],['to remember','запоминать'],['journey','путешествие'],['brave','смелый'],['to borrow','одалживать, брать взаймы'],
    ['weather','погода'],['library','библиотека'],['to improve','улучшать'],['enough','достаточно'],['neighbour','сосед']];
  return { id: uid(), title: 'Пример: английские слова', folder: 'Английский', created: Date.now(), updated: Date.now(), best: 0,
    cards: words.map(([t, d]) => newCard(t, d)) };
}
function newCard(t, d) { return { id: uid(), t, d, star: false, box: 0, due: '', r: 0, w: 0 }; }

function sanitize(o) {
  const b = blank();
  if (!o || typeof o !== 'object') return b;
  const str = (x, n = 1000) => typeof x === 'string' ? x.slice(0, n) : '';
  const num = (x, d = 0) => typeof x === 'number' && Number.isFinite(x) ? x : d;
  if (Array.isArray(o.sets)) {
    b.sets = o.sets.filter(s => s && typeof s === 'object').slice(0, 2000).map(s => ({
      id: str(s.id, 40) || uid(), title: str(s.title, 200).trim() || 'Без названия', folder: str(s.folder, 100).trim(),
      created: num(s.created, Date.now()), updated: num(s.updated, Date.now()), best: Math.max(0, num(s.best)),
      cards: Array.isArray(s.cards) ? s.cards.filter(c => c && typeof c === 'object').slice(0, 5000).map(c => ({
        id: str(c.id, 40) || uid(), t: str(c.t), d: str(c.d), star: c.star === true,
        box: Math.max(0, Math.min(6, Math.floor(num(c.box)))), due: DATE_RE.test(c.due) ? c.due : '',
        r: Math.max(0, Math.floor(num(c.r))), w: Math.max(0, Math.floor(num(c.w)))
      })) : []
    }));
  }
  const st = o.settings;
  if (st && typeof st === 'object') {
    b.settings.answer = st.answer === 't' ? 't' : 'd';
    b.settings.autoSpeak = st.autoSpeak === true;
    b.settings.rate = Math.min(1.3, Math.max(0.5, num(st.rate, 0.9)));
    b.settings.filter = ['all', 'star', 'hard', 'unlearned'].includes(st.filter) ? st.filter : 'all';
  }
  if (o.stats && o.stats.days && typeof o.stats.days === 'object') {
    for (const [k, v] of Object.entries(o.stats.days)) if (DATE_RE.test(k) && typeof v === 'number' && v >= 0) b.stats.days[k] = Math.floor(v);
  }
  if (o.examples && typeof o.examples === 'object' && !Array.isArray(o.examples)) {
    for (const [k, v] of Object.entries(o.examples).slice(0, 20000)) {
      const key = exKey(k).slice(0, 200), list = cleanExList(v);
      if (key && key !== '__proto__' && list.length) b.examples[key] = list;
    }
  }
  return b;
}
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return sanitize(JSON.parse(raw)); } catch (e) { /* повреждённые данные — начинаем заново */ }
  const b = blank(); b.sets.push(sample()); return b;
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Не удалось сохранить: закончилось место. Сделай резервную копию в настройках.'); }
}
save();
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

const getSet = id => S.sets.find(s => s.id === id);
const valid = c => c.t.trim() && c.d.trim();
const isKnown = c => c.box >= 2;
const isNew = c => c.r + c.w === 0;
const isHard = c => c.w > 0 && (c.w >= c.r || (c.w >= 2 && c.box < 3));
const isDue = c => valid(c) && !isNew(c) && (!c.due || c.due <= today());
const INT = [0, 1, 2, 4, 8, 16, 32];
function grade(c, ok) {
  if (ok) { c.r++; c.box = Math.min(6, c.box + 1); } else { c.w++; c.box = 0; }
  c.due = addDays(INT[c.box]);
  const t = today(); S.stats.days[t] = (S.stats.days[t] || 0) + 1;
  save();
}
function streak() {
  const d = new Date(); let n = 0;
  if (!S.stats.days[ymd(d)]) d.setDate(d.getDate() - 1);
  while (S.stats.days[ymd(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function pool(set) {
  let cs = set.cards.filter(valid);
  if (S.settings.filter === 'star') cs = cs.filter(c => c.star);
  if (S.settings.filter === 'hard') cs = cs.filter(isHard);
  if (S.settings.filter === 'unlearned') cs = cs.filter(c => !isKnown(c));      // box < 2: новые и «изучаю»
  return cs;
}
const ask = c => S.settings.answer === 'd' ? c.t : c.d;   // что показываем
const ans = c => S.settings.answer === 'd' ? c.d : c.t;   // что нужно ответить
const askLbl = () => S.settings.answer === 'd' ? 'Слово' : 'Перевод';
const sz = s => s.length > 60 ? ' sm' : '';

/* ---------- проверка письменного ответа ---------- */
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/\([^)]*\)/g, ' ').replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
  .replace(/\s+/g, ' ').trim().replace(/^to /, '');
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let p = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const q = [i];
    for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[n];
}
function check(given, correct) {
  const g = norm(given); if (!g) return 'bad';
  const vars = [correct, ...correct.split(/[,;/]/)].map(norm).filter(Boolean);
  if (vars.includes(g)) return 'ok';
  for (const v of vars) { const lim = v.length >= 8 ? 2 : v.length >= 4 ? 1 : 0; if (lim && lev(g, v) <= lim) return 'typo'; }
  return 'bad';
}

/* ---------- озвучка (встроенные голоса iOS, работают без интернета) ---------- */
let voices = [];
const loadVoices = () => { try { voices = speechSynthesis.getVoices(); } catch (e) {} };
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
function speak(text) {
  if (!('speechSynthesis' in window)) { toast('Озвучка недоступна на этом устройстве'); return; }
  try {
    speechSynthesis.cancel();
    const lang = /[а-яё]/i.test(text) ? 'ru' : 'en';
    const u = new SpeechSynthesisUtterance(text);
    const pref = lang === 'en' ? ['en-US', 'en-GB'] : ['ru-RU'];
    const v = voices.find(v => pref.includes(v.lang.replace('_', '-'))) || voices.find(v => v.lang.toLowerCase().startsWith(lang));
    if (v) u.voice = v;
    u.lang = v ? v.lang : pref[0];
    u.rate = S.settings.rate;
    speechSynthesis.speak(u);
  } catch (e) { toast('Не удалось озвучить'); }
}
const sayBtn = text => `<button class="ic" data-a="say" data-txt="${esc(text)}" aria-label="Озвучить">${ic('sound')}</button>`;

/* ---------- диалог и уведомления ---------- */
let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, 2600); }
let dlgBtns = [];
function dialog(title, text, buttons) {
  dlgBtns = buttons;
  dlg.innerHTML = `<div class="box" role="dialog" aria-modal="true"><h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ''}<div class="row">${
    buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
  dlg.hidden = false;
}
dlg.addEventListener('click', e => {
  const b = e.target.closest('[data-i]');
  if (!b && e.target !== dlg) return;
  const fn = b ? dlgBtns[+b.dataset.i].fn : null;
  dlg.hidden = true; dlg.innerHTML = '';
  if (fn) fn();
});

/* ---------- навигация ---------- */
let nav = [{ v: 'home' }];
let M = {};               // состояние текущего режима
let ui = { folder: '', q: '' };
const cur = () => nav[nav.length - 1];
function cleanup() { if (M.timer) clearInterval(M.timer); try { speechSynthesis.cancel(); } catch (e) {} }
function go(v, p = {}) { cleanup(); M = {}; nav.push({ v, ...p }); render(true); }
function back() { cleanup(); M = {}; if (nav.length > 1) nav.pop(); render(true); }
function home() { cleanup(); M = {}; nav = [{ v: 'home' }]; render(true); }
function render(top) {
  const r = cur();
  const html = (V[r.v] || V.home)(r);
  app.innerHTML = html;
  if (top) window.scrollTo(0, 0);
  app.querySelectorAll('textarea[data-r]').forEach(grow);
  const af = app.querySelector('[data-autofocus]');
  if (af) setTimeout(() => af.focus(), 30);
}
const bar = (title, right = '') => `<header class="bar"><button class="ic" data-a="back" aria-label="Назад">${ic('back')}</button><div class="t">${esc(title)}</div>${right || '<span style="width:44px"></span>'}</header>`;

/* ---------- экраны ---------- */
const V = {};

V.home = () => {
  const all = S.sets.flatMap(s => s.cards.filter(valid));
  const due = all.filter(isDue).length;
  const known = all.filter(isKnown).length;
  const folders = [...new Set(S.sets.map(s => s.folder).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));
  if (ui.folder && !folders.includes(ui.folder)) ui.folder = '';
  const sets = S.sets.filter(s => !ui.folder || s.folder === ui.folder).sort((a, b) => b.updated - a.updated);
  return `
  <div class="home-top"><h1 class="brand">Уруру</h1>
    <button class="ic" data-a="toggleSearch" aria-label="Поиск">${ic('search')}</button>
    <button class="ic" data-a="nav" data-v="settings" aria-label="Настройки">${ic('gear')}</button></div>
  <div class="stats">
    <div class="stat"><b>${streak()}</b><span>дней подряд</span></div>
    <div class="stat"><b>${known}</b><span>слов выучено</span></div>
    <div class="stat"><b>${S.stats.days[today()] || 0}</b><span>ответов сегодня</span></div>
  </div>
  ${due ? `<button class="review" data-a="review" data-id=""><div><b>Повторить ${plural(due, 'слово', 'слова', 'слов')}</b><span>Пора освежить в памяти</span></div>${ic('arrow')}</button>`
        : all.length ? `<div class="review done"><div><b>На сегодня всё повторено</b><span>Новые слова для повторения появятся позже</span></div>${ic('check')}</div>` : ''}
  <div id="srch" ${ui.q || ui.searchOpen ? '' : 'hidden'}><input class="search" type="search" id="q" placeholder="Поиск по наборам и словам" value="${esc(ui.q)}" autocomplete="off"></div>
  <div id="list">${ui.q ? searchHtml() : `
    ${folders.length ? `<div class="chips"><button class="chip ${ui.folder ? '' : 'on'}" data-a="folder" data-f="">Все</button>${
      folders.map(f => `<button class="chip ${ui.folder === f ? 'on' : ''}" data-a="folder" data-f="${esc(f)}">${esc(f)}</button>`).join('')}</div>` : ''}
    <div class="sets">${sets.length ? sets.map(setCard).join('') : `<div class="empty">Пока нет наборов.<br>Нажми «Новый набор», чтобы добавить слова.</div>`}</div>`}</div>
  <button class="btn fab" data-a="newSet">${ic('plus')} Новый набор</button>`;
};
function setCard(s) {
  const cs = s.cards.filter(valid), k = cs.filter(isKnown).length, pct = cs.length ? Math.round(k / cs.length * 100) : 0;
  return `<button class="set" data-a="openSet" data-id="${esc(s.id)}"><b>${esc(s.title)}</b>
    <span class="sub">${plural(cs.length, 'слово', 'слова', 'слов')}${s.folder ? ' · ' + esc(s.folder) : ''} · выучено ${pct}%</span>
    <div class="prog"><i style="width:${pct}%"></i></div></button>`;
}
function searchHtml() {
  const q = norm(ui.q); if (!q) return '';
  const sets = S.sets.filter(s => norm(s.title).includes(q) || norm(s.folder).includes(q));
  const words = [];
  for (const s of S.sets) for (const c of s.cards) if (valid(c) && (norm(c.t).includes(q) || norm(c.d).includes(q))) words.push([s, c]);
  return `${sets.length ? `<h2>Наборы</h2><div class="sets">${sets.map(setCard).join('')}</div>` : ''}
    ${words.length ? `<h2>Слова</h2><div class="words">${words.slice(0, 100).map(([s, c]) => `<div class="word"><button class="wt" style="text-align:left" data-a="openSet" data-id="${esc(s.id)}"><b>${esc(c.t)}</b><span>${esc(c.d)} · ${esc(s.title)}</span></button>${sayBtn(c.t)}</div>`).join('')}</div>` : ''}
    ${!sets.length && !words.length ? '<div class="empty">Ничего не найдено</div>' : ''}`;
}

V.set = r => {
  const s = getSet(r.id); if (!s) { nav = [{ v: 'home' }]; return V.home(); }
  const cs = s.cards.filter(valid), p = pool(s);
  const k = cs.filter(isKnown).length, n = cs.filter(isNew).length, l = cs.length - k - n;
  const stars = cs.filter(c => c.star).length, hard = cs.filter(isHard).length, due = cs.filter(isDue).length, unl = cs.length - k;
  const f = S.settings.filter, dis = p.length < 1 ? 'disabled' : '';
  return `${bar(s.title, `<button class="ic" data-a="editSet" data-id="${esc(s.id)}" aria-label="Изменить">${ic('edit')}</button>`)}
  <h1 style="margin-top:6px">${esc(s.title)}</h1>
  <div class="counts"><span><b>${cs.length}</b> всего</span><span><b>${k}</b> знаю</span><span><b>${l}</b> изучаю</span><span><b>${n}</b> новых</span></div>
  <div class="prog"><i style="width:${cs.length ? k / cs.length * 100 : 0}%"></i></div>
  <p class="lbl">Какие слова учить</p>
  <div class="seg four"><button class="${f === 'all' ? 'on' : ''}" data-a="filter" data-f="all">Все · ${cs.length}</button>
    <button class="${f === 'unlearned' ? 'on' : ''}" data-a="filter" data-f="unlearned">Невыученные · ${unl}</button>
    <button class="${f === 'star' ? 'on' : ''}" data-a="filter" data-f="star">★ · ${stars}</button>
    <button class="${f === 'hard' ? 'on' : ''}" data-a="filter" data-f="hard">Трудные · ${hard}</button></div>
  <p class="lbl">Отвечать</p>
  <div class="seg"><button class="${S.settings.answer === 'd' ? 'on' : ''}" data-a="answer" data-f="d">Переводом</button>
    <button class="${S.settings.answer === 't' ? 'on' : ''}" data-a="answer" data-f="t">Словом</button></div>
  ${p.length ? '' : `<p class="hint">В этой группе пока нет слов. ${f === 'star' ? 'Отметь слова звёздочкой в списке ниже.' : f === 'hard' ? 'Сюда попадут слова, в которых ты ошибался.' : f === 'unlearned' ? 'Все слова набора выучены — невыученных нет.' : 'Добавь слова через «Изменить».'}</p>`}
  <div class="modes">
    <button class="mode" data-a="mode" data-v="cards" ${dis}>${ic('cards')}<b>Карточки</b><span>Листай и переворачивай</span></button>
    <button class="mode" data-a="mode" data-v="learn" ${dis}>${ic('brain')}<b>Заучивание</b><span>Выбор, затем ввод</span></button>
    <button class="mode" data-a="mode" data-v="testSetup" ${p.length < 2 ? 'disabled' : ''}>${ic('test')}<b>Тест</b><span>Проверь себя</span></button>
    <button class="mode" data-a="mode" data-v="match" ${p.length < 2 ? 'disabled' : ''}>${ic('match')}<b>Подбор</b><span>Соедини пары на время</span></button>
    <button class="mode" data-a="mode" data-v="gaps" ${dis}>${ic('edit')}<b>Пропуски</b><span>Вставь слово в предложение</span></button>
    <button class="mode" data-a="mode" data-v="build" ${dis}>${ic('shuffle')}<b>Собери предложение</b><span>Расставь слова по порядку</span></button>
    <button class="mode full" data-a="mode" data-v="listen" ${dis}>${ic('sound')}<b>На слух</b><span>Услышь и впиши слово</span></button>
    <button class="mode full" data-a="review" data-id="${esc(s.id)}" ${due ? '' : 'disabled'}>${ic('repeat')}<b>Повторение</b><span>${due ? 'Сегодня: ' + due : 'Сегодня нечего'}</span></button>
  </div>
  <h2>Слова</h2>
  <div class="words">${cs.length ? cs.map(c => `<div class="word"><span class="dot ${isKnown(c) ? 'k' : isNew(c) ? '' : 'l'}" title="${isKnown(c) ? 'Знаю' : isNew(c) ? 'Новое' : 'Изучаю'}"></span>
    <div class="wt"><b>${esc(c.t)}</b><span>${esc(c.d)}</span></div>${sayBtn(c.t)}
    <button class="ic st ${c.star ? 'on' : ''}" data-a="star" data-sid="${esc(s.id)}" data-cid="${esc(c.id)}" aria-label="Звёздочка">${ic('star')}</button></div>`).join('')
    : '<div class="empty">Слов пока нет</div>'}</div>
  <div class="row" style="margin-top:16px">
    <button class="btn ghost" data-a="exportSet" data-id="${esc(s.id)}">${ic('share')} Экспорт текстом</button>
    <button class="btn red" data-a="delSet" data-id="${esc(s.id)}">${ic('trash')} Удалить</button></div>
  <p class="hint">Экспорт копирует слова в формате «слово ⇥ перевод» — его понимает импорт Quizlet и этого приложения.</p>`;
};

/* --- редактор --- */
V.edit = r => {
  if (!M.ed) {
    const s = r.id ? getSet(r.id) : null;
    M.ed = s ? { id: s.id, title: s.title, folder: s.folder, rows: s.cards.map(c => ({ ...c })) }
             : { id: '', title: '', folder: ui.folder || '', rows: [newCard('', ''), newCard('', '')] };
  }
  const e = M.ed, folders = [...new Set(S.sets.map(s => s.folder).filter(Boolean))];
  return `<header class="bar"><button class="txtbtn" data-a="back">Отмена</button><div class="t">${e.id ? 'Изменить набор' : 'Новый набор'}</div><button class="txtbtn" data-a="saveSet">Готово</button></header>
  <label class="field"><span>Название</span><input class="inp" data-f="title" value="${esc(e.title)}" placeholder="Например: Unit 5 — Travel" maxlength="200" ${e.id ? '' : 'data-autofocus'}></label>
  <label class="field"><span>Папка (необязательно)</span><input class="inp" data-f="folder" value="${esc(e.folder)}" placeholder="Например: Английский" list="flist" maxlength="100"></label>
  <datalist id="flist">${folders.map(f => `<option value="${esc(f)}">`).join('')}</datalist>
  <details class="imp" ${e.id ? '' : 'open'}><summary>Импорт списком</summary>
    <p class="hint">Вставь слова — каждое с новой строки, слово и перевод через табуляцию, тире, «;» или запятую. Подходит экспорт из Quizlet.</p>
    <p class="hint">Слова с фото: открой фото в «Фото», нажми и удерживай текст (или кнопку «Сканировать текст»), выбери «Скопировать» и вставь сюда.</p>
    <textarea class="inp" id="imptxt" placeholder="apple - яблоко&#10;journey - путешествие"></textarea>
    <label class="field"><span>Разделитель</span><select class="inp" id="impsep">
      <option value="auto">Определить автоматически</option><option value="tab">Табуляция (Quizlet)</option><option value="dash">Тире</option>
      <option value="semi">Точка с запятой</option><option value="comma">Запятая</option></select></label>
    <label class="chk"><input type="checkbox" id="impswap"> Перевод стоит первым — поменять местами</label>
    <button class="btn ghost wide" data-a="import">Добавить из текста</button></details>
  <h2>Карточки · <span id="ecount">${e.rows.length}</span></h2>
  <div id="rows">${e.rows.map((c, i) => rowHtml(c, i)).join('')}</div>
  <button class="btn ghost wide" data-a="addRow">${ic('plus')} Добавить карточку</button>
  ${e.id ? `<p class="hint">Если изменить слово, его прогресс сохранится.</p>` : ''}`;
};
const rowHtml = (c, i) => `<div class="erow" data-row="${i}"><div class="eh"><span>${i + 1}</span><button class="ic" data-a="delRow" data-i="${i}" aria-label="Удалить карточку">${ic('close')}</button></div>
  <textarea class="inp" rows="1" data-r="${i}" data-k="t" placeholder="Слово" maxlength="1000">${esc(c.t)}</textarea>
  <textarea class="inp" rows="1" data-r="${i}" data-k="d" placeholder="Перевод" maxlength="1000">${esc(c.d)}</textarea></div>`;
function parseImport(text, sep, swap) {
  const seps = { tab: ['\t'], dash: [' — ', ' – ', ' - ', '—', '–', '-'], semi: [';'], comma: [','],
    auto: ['\t', ' — ', ' – ', ' - ', ' = ', ';', '—', '–', '=', ','] }[sep] || [];
  const out = []; let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    const L = line.trim(); if (!L) continue;
    const s = seps.find(x => L.includes(x));
    if (!s) { skipped++; continue; }
    const i = L.indexOf(s);
    let t = L.slice(0, i).trim(), d = L.slice(i + s.length).trim();
    if (swap) [t, d] = [d, t];
    if (t && d) out.push(newCard(t.slice(0, 1000), d.slice(0, 1000))); else skipped++;
  }
  return { out, skipped };
}

/* --- карточки --- */
V.cards = r => {
  const s = getSet(r.id);
  if (!M.list) { M.base = pool(s); M.list = M.base.slice(); M.i = 0; M.know = []; M.learn = []; M.hist = []; M.shuf = false; M.swap = false; M.fl = false; }
  const n = M.list.length;
  if (M.i >= n) {
    return `${bar('Карточки')}<div class="big"><b>${M.know.length} / ${n}</b><span>знаю</span></div>
    <p style="text-align:center">${M.learn.length ? 'Ещё учу: ' + plural(M.learn.length, 'слово', 'слова', 'слов') : 'Ты знаешь все слова в этой стопке!'}</p>
    <div class="row" style="flex-direction:column;margin-top:20px">
      ${M.learn.length ? `<button class="btn" data-a="cardsAgain" data-f="learn">Повторить «ещё учу» (${M.learn.length})</button>` : ''}
      <button class="btn ghost" data-a="cardsAgain" data-f="all">Начать заново</button>
      ${M.learn.length ? `<button class="btn ghost" data-a="mode" data-v="learn">Перейти к заучиванию</button>` : ''}
      <button class="btn ghost" data-a="back">К набору</button></div>`;
  }
  const c = M.list[M.i];
  const front = M.swap ? c.d : c.t, backS = M.swap ? c.t : c.d;
  return `${bar('Карточки')}
  <div class="counter"><span class="pill r">${M.learn.length}</span><span>${M.i + 1} / ${n}</span><span class="pill g">${M.know.length}</span></div>
  <div class="flash ${M.fl ? 'fl' : ''}" data-a="flip" id="flash"><div class="in">
    <div class="face${sz(front)}"><small>${M.swap ? 'Перевод' : 'Слово'}</small>${sayBtn(front)}<span>${esc(front)}</span></div>
    <div class="face back${sz(backS)}${exOf(c).length ? ' hasex' : ''}"><small>${M.swap ? 'Слово' : 'Перевод'}</small>${sayBtn(backS)}<span>${esc(backS)}</span>${exBlock(exOf(c)[0])}</div></div></div>
  <div class="tools">
    <button class="tool" data-a="cardUndo" ${M.hist.length ? '' : 'disabled'}>${ic('undo')} Назад</button>
    <button class="tool ${M.shuf ? 'on' : ''}" data-a="cardShuf">${ic('shuffle')} Перемешать</button>
    <button class="tool ${M.swap ? 'on' : ''}" data-a="cardSwap">${ic('swap')} Стороны</button></div>
  <div class="row"><button class="btn red" data-a="cardMark" data-f="0">${ic('close')} Ещё учу</button><button class="btn green" data-a="cardMark" data-f="1">${ic('check')} Знаю</button></div>
  <p class="hint" style="text-align:center">Нажми на карточку, чтобы перевернуть. Смахни вправо — знаю, влево — ещё учу.</p>`;
};
function cardMark(ok) {
  const c = M.list[M.i]; if (!c) return;
  M.hist.push({ i: M.i, ok }); (ok ? M.know : M.learn).push(c);
  const f = document.getElementById('flash');
  const next = () => { M.i++; M.fl = false; render(); autoSay(); };
  if (f) { f.classList.add(ok ? 'out-r' : 'out-l'); setTimeout(next, 200); } else next();
}
function autoSay() {
  if (!S.settings.autoSpeak) return;
  if (cur().v === 'cards' && M.list && M.list[M.i]) speak(M.swap ? M.list[M.i].d : M.list[M.i].t);
  if (cur().v === 'learn' && M.q) speak(ask(M.q.it.c));
  if (cur().v === 'review' && M.list && M.list[M.i]) speak(ask(M.list[M.i]));
}

/* --- заучивание: каждое слово нужно правильно ответить дважды — сначала выбором, потом вводом --- */
const ROUND = 7;
V.learn = r => {
  const s = getSet(r.id);
  if (!M.items) {
    const src = M.only || pool(s);
    M.items = shuffle(src).map(c => ({ c, st: 0 })); M.roundNo = 1; M.round = []; M.q = null; M.roundDone = [];
    M.all = s.cards.filter(valid);
  }
  const total = M.items.length * 2, got = M.items.reduce((a, x) => a + x.st, 0);
  const progress = `<div class="ptop"><i style="width:${total ? got / total * 100 : 0}%"></i></div>`;
  const left = M.items.filter(x => x.st < 2);
  if (!left.length) {
    return `${bar('Заучивание')}${progress}<div class="big"><b>${M.items.length}</b><span>выучено в этом заходе</span></div>
      <p style="text-align:center">Отличная работа! Эти слова попадут в «Повторение», когда придёт время их освежить.</p>
      <div class="row" style="flex-direction:column;margin-top:20px"><button class="btn" data-a="learnAgain">Пройти заново</button>
      <button class="btn ghost" data-a="mode" data-v="testSetup">Пройти тест</button><button class="btn ghost" data-a="back">К набору</button></div>`;
  }
  if (!M.q) {
    if (!M.round.length) {
      if (M.roundDone.length) {
        const html = `${bar('Заучивание')}${progress}<h1 style="margin-top:10px">Раунд ${M.roundNo} пройден</h1>
          <p class="sub">Осталось: ${plural(left.length, 'слово', 'слова', 'слов')}</p>
          <div class="words" style="margin:16px 0">${M.roundDone.map(x => `<div class="word"><span class="dot ${x.st >= 2 ? 'k' : 'l'}"></span><div class="wt"><b>${esc(x.c.t)}</b><span>${esc(x.c.d)}</span></div></div>`).join('')}</div>
          <button class="btn wide" data-a="learnNext">Продолжить</button>`;
        return html;
      }
      M.round = left.slice(0, ROUND);
    }
    const it = M.round[0];
    const type = it.st === 0 && M.all.length >= 2 ? 'mc' : 'write';
    let opts = [];
    if (type === 'mc') {
      const right = ans(it.c);
      const others = shuffle([...new Set(M.all.map(ans).filter(a => norm(a) !== norm(right)))]).slice(0, 3);
      opts = shuffle([right, ...others]);
    }
    M.q = { it, type, opts, done: false, res: null, given: '' };
  }
  const q = M.q, c = q.it.c, right = ans(c);
  let body = '';
  if (q.type === 'mc') {
    body = `<div class="opts">${q.opts.map((o, i) => {
      let cls = '';
      if (q.done) { if (o === right) cls = 'ok'; else if (o === q.given) cls = 'bad'; }
      return `<button class="opt ${cls}" data-a="learnPick" data-i="${i}" ${q.done ? 'disabled' : ''}>${esc(o)}</button>`;
    }).join('')}</div>`;
  } else {
    body = q.done ? '' : `<form data-form="learnWrite"><input class="inp" id="wa" placeholder="Напиши ${S.settings.answer === 'd' ? 'перевод' : 'слово'}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-autofocus>
      <button class="btn wide" style="margin-top:10px">Ответить</button></form>`;
  }
  let fb = '';
  if (q.done) {
    if (q.res === 'ok') fb = `<div class="res ok"><b>Верно!</b></div>`;
    else if (q.res === 'typo') fb = `<div class="res ok"><b>Верно, но с опечаткой</b><p>Правильно: ${esc(right)}</p></div>`;
    else fb = `<div class="res bad"><b>${q.given ? 'Неверно' : 'Не страшно, запомним'}</b>${q.given ? `<p>Твой ответ: ${esc(q.given)}</p>` : ''}<p>Правильно: <b>${esc(right)}</b></p></div>`;
    fb += `<button class="btn wide" data-a="learnCont" data-autofocus>Продолжить</button>`;
    if (q.res === 'bad' && q.type === 'write' && q.given) fb += `<button class="dk" data-a="learnOverride">Я ответил правильно</button>`;
  }
  return `${bar('Заучивание')}${progress}
  <div class="q"><div class="qh"><span>${askLbl()} · ${q.type === 'mc' ? 'выбери ответ' : 'напиши ответ'}</span>${sayBtn(ask(c))}</div>
  <div class="qt${sz(ask(c))}">${esc(ask(c))}</div>${body}
  ${q.done ? '' : `<button class="dk" data-a="learnDunno">Не знаю</button>`}</div>${fb}`;
};
function learnAnswer(given, res) {
  const q = M.q; q.done = true; q.given = given; q.res = res;
  render();
  if (res !== 'bad') setTimeout(() => { if (M.q === q) learnApply(); }, q.res === 'typo' ? 1600 : 700);
}
function learnApply() {
  const q = M.q; if (!q) return;
  const it = q.it, ok = q.res !== 'bad';
  if (ok) { it.st++; if (it.st >= 2) { grade(it.c, true); if (it.c.box < 2) { it.c.box = 2; it.c.due = addDays(INT[2]); save(); } } } else { it.st = 0; grade(it.c, false); }
  M.round.shift();
  if (!M.roundDone.includes(it)) M.roundDone.push(it);
  if (!ok) M.round.push(it);           // ошибся — вопрос вернётся в конце раунда
  M.q = null; render(); autoSay();
}

/* --- тест --- */
V.testSetup = r => {
  const s = getSet(r.id), p = pool(s);
  M.cfg = M.cfg || { n: Math.min(10, p.length), types: { mc: true, write: true, tf: true } };
  const counts = [...new Set([5, 10, 20, p.length].filter(x => x <= p.length))];
  return `${bar('Тест')}<h1 style="margin-top:6px">Настрой тест</h1>
  <p class="lbl">Количество вопросов</p>
  <div class="seg">${counts.map(x => `<button class="${M.cfg.n === x ? 'on' : ''}" data-a="tcount" data-f="${x}">${x === p.length ? 'Все · ' + x : x}</button>`).join('')}</div>
  <p class="lbl">Типы вопросов</p>
  <div class="card">
    <label class="chk"><span>Выбор из вариантов</span><input type="checkbox" class="sw" data-t="mc" ${M.cfg.types.mc ? 'checked' : ''}></label>
    <label class="chk"><span>Письменный ответ</span><input type="checkbox" class="sw" data-t="write" ${M.cfg.types.write ? 'checked' : ''}></label>
    <label class="chk"><span>Верно / неверно</span><input type="checkbox" class="sw" data-t="tf" ${M.cfg.types.tf ? 'checked' : ''}></label></div>
  <p class="lbl">Отвечать</p>
  <div class="seg"><button class="${S.settings.answer === 'd' ? 'on' : ''}" data-a="answer" data-f="d">Переводом</button>
    <button class="${S.settings.answer === 't' ? 'on' : ''}" data-a="answer" data-f="t">Словом</button></div>
  <button class="btn wide" style="margin-top:24px" data-a="testStart">Начать тест</button>`;
};
V.test = r => {
  const s = getSet(r.id);
  if (!M.qs) {
    const p = pool(s), all = s.cards.filter(valid);
    const types = Object.keys(M.cfg.types).filter(k => M.cfg.types[k]);
    M.qs = shuffle(p).slice(0, M.cfg.n).map((c, i) => {
      const type = types[i % types.length], right = ans(c), q = { c, type, right, a: null };
      if (type === 'mc') q.opts = shuffle([right, ...shuffle([...new Set(all.map(ans).filter(a => norm(a) !== norm(right)))]).slice(0, 3)]);
      if (type === 'tf') { const wrong = shuffle(all.filter(x => norm(ans(x)) !== norm(right))); q.truth = !wrong.length || Math.random() < 0.5; q.cand = q.truth ? right : ans(wrong[0]); }
      return q;
    });
    M.qs = shuffle(M.qs); M.start = Date.now(); M.checked = false;
  }
  if (M.checked) return testResults();
  const n = M.qs.length;
  return `${bar('Тест')}<p class="sub" style="margin:4px 0 12px">${plural(n, 'вопрос', 'вопроса', 'вопросов')}</p>
  ${M.qs.map((q, i) => `<div class="q"><div class="qh"><span>${i + 1} из ${n} · ${askLbl()}</span>${sayBtn(ask(q.c))}</div>
    <div class="qt${sz(ask(q.c))}">${esc(ask(q.c))}</div>
    ${q.type === 'mc' ? `<div class="opts">${q.opts.map((o, j) => `<button class="opt ${q.a === o ? 'sel' : ''}" data-a="tpick" data-q="${i}" data-j="${j}">${esc(o)}</button>`).join('')}</div>`
      : q.type === 'tf' ? `<div class="cand">${esc(q.cand)}</div><div class="row"><button class="opt ${q.a === true ? 'sel' : ''}" data-a="ttf" data-q="${i}" data-f="1" style="flex:1">Верно</button><button class="opt ${q.a === false ? 'sel' : ''}" data-a="ttf" data-q="${i}" data-f="0" style="flex:1">Неверно</button></div>`
      : `<input class="inp" data-tw="${i}" value="${esc(q.a || '')}" placeholder="Напиши ответ" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">`}
  </div>`).join('')}
  <button class="btn wide" data-a="testCheck">Проверить ответы</button>`;
};
function testResults() {
  const n = M.qs.length, ok = M.qs.filter(q => q.ok).length, pct = Math.round(ok / n * 100);
  const sec = Math.round((M.end - M.start) / 1000);
  return `${bar('Результат')}<div class="big"><b>${pct}%</b><span>${ok} из ${n} верно · ${Math.floor(sec / 60)} мин ${sec % 60} с</span></div>
  <div class="row" style="flex-direction:column;margin:10px 0 20px">
    ${ok < n ? `<button class="btn" data-a="testWrongLearn">Выучить ошибки (${n - ok})</button>` : ''}
    <button class="btn ghost" data-a="mode" data-v="testSetup">Новый тест</button><button class="btn ghost" data-a="back">К набору</button></div>
  ${M.qs.map((q, i) => `<div class="q"><div class="qh"><span>${i + 1} · ${q.ok ? 'верно' : 'ошибка'}</span>${sayBtn(ask(q.c))}</div>
    <div class="qt sm">${esc(ask(q.c))}</div>
    ${q.type === 'tf' ? `<div class="cand">${esc(q.cand)}</div>` : ''}
    <div class="res ${q.ok ? 'ok' : 'bad'}">
      ${q.type === 'tf' ? `<p>Твой ответ: ${q.a === null ? '—' : q.a ? 'Верно' : 'Неверно'}</p>${q.ok ? '' : `<p>Правильный ответ: <b>${q.truth ? 'Верно' : 'Неверно'}</b>${q.truth ? '' : ' — правильно: ' + esc(q.right)}</p>`}`
        : `<p>Твой ответ: ${q.a ? esc(q.a) : '—'}</p>${q.ok && q.typo ? `<p>Засчитано с опечаткой. Правильно: <b>${esc(q.right)}</b></p>` : q.ok ? '' : `<p>Правильно: <b>${esc(q.right)}</b></p>`}`}
    </div></div>`).join('')}`;
}
function testCheck() {
  M.end = Date.now(); M.checked = true;
  for (const q of M.qs) {
    if (q.type === 'mc') q.ok = q.a === q.right;
    else if (q.type === 'tf') q.ok = q.a === q.truth;
    else { const r = check(q.a || '', q.right); q.ok = r !== 'bad'; q.typo = r === 'typo'; }
    grade(q.c, q.ok);
  }
  render(true);
}

/* --- подбор --- */
V.match = r => {
  const s = getSet(r.id);
  if (!M.tiles) {
    const pick = shuffle(pool(s)).slice(0, 6);
    M.tiles = shuffle(pick.flatMap(c => [{ c, txt: c.t }, { c, txt: c.d }])).map((x, i) => ({ ...x, i, gone: false }));
    M.sel = null; M.pen = 0; M.start = 0; M.end = 0; M.pairs = pick.length;
  }
  if (M.end) {
    const t = (M.end - M.start) / 1000 + M.pen, best = s.best;
    return `${bar('Подбор')}<div class="big"><b>${t.toFixed(1)} с</b><span>${M.newBest ? 'Новый рекорд!' : best ? 'Рекорд: ' + best.toFixed(1) + ' с' : ''}</span></div>
      ${M.pen ? `<p style="text-align:center" class="sub">Включая штраф за ошибки: +${M.pen} с</p>` : ''}
      <div class="row" style="flex-direction:column;margin-top:20px"><button class="btn" data-a="matchAgain">Ещё раз</button><button class="btn ghost" data-a="back">К набору</button></div>`;
  }
  return `${bar('Подбор')}<div class="timer" id="timer">${M.start ? fmtT() : '0.0'}</div>
  <p class="sub" style="text-align:center;margin:-6px 0 12px">Соедини слово с переводом. Ошибка — плюс 1 секунда.</p>
  <div class="grid">${M.tiles.map(x => `<button class="tile ${x.gone ? 'gone' : ''} ${M.sel === x.i ? 'sel' : ''}" data-a="tile" data-i="${x.i}">${esc(x.txt)}</button>`).join('')}</div>`;
};
const fmtT = () => ((Date.now() - M.start) / 1000 + M.pen).toFixed(1);
function tile(i, el) {
  if (!M.start) { M.start = Date.now(); M.timer = setInterval(() => { const t = document.getElementById('timer'); if (t) t.textContent = fmtT(); }, 100); }
  const x = M.tiles[i]; if (x.gone) return;
  if (M.sel === null) { M.sel = i; el.classList.add('sel'); return; }
  if (M.sel === i) { M.sel = null; el.classList.remove('sel'); return; }
  const y = M.tiles[M.sel], elY = app.querySelector(`.tile[data-i="${M.sel}"]`);
  M.sel = null;
  if (x.c === y.c) {
    x.gone = y.gone = true; el.classList.add('gone'); elY && elY.classList.add('gone'); elY && elY.classList.remove('sel');
    if (M.tiles.every(t => t.gone)) {
      M.end = Date.now(); clearInterval(M.timer); M.timer = null;
      const s = getSet(cur().id), t = (M.end - M.start) / 1000 + M.pen;
      M.newBest = M.pairs >= 6 && (!s.best || t < s.best);
      if (M.newBest) { s.best = Math.round(t * 10) / 10; save(); }
      setTimeout(render, 300);
    }
  } else {
    M.pen++; elY && elY.classList.remove('sel');
    for (const e of [el, elY]) if (e) { e.classList.add('bad'); setTimeout(() => e.classList.remove('bad'), 450); }
  }
}

/* --- примеры предложений: общие функции --- */
function exOf(c) { const k = exKey(c.t); return Object.prototype.hasOwnProperty.call(S.examples, k) ? S.examples[k] : []; }
function exBlock(e) {
  if (!e) return '';
  return `<div class="ex"><div><div class="exen">${esc(e.en)}</div>${e.ru ? `<div class="exru">${esc(e.ru)}</div>` : ''}</div>${sayBtn(e.en)}</div>`;
}
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function gapPos(en, gap) {                       // где в предложении стоит пропущенный кусок: [начало, конец] или null
  const g = (gap || '').trim(); if (!g) return null;
  let m = new RegExp('(^|[^\\p{L}\\p{N}])(' + reEsc(g) + ')(?![\\p{L}\\p{N}])', 'iu').exec(en);
  if (m) return [m.index + m[1].length, m.index + m[1].length + m[2].length];
  m = new RegExp(reEsc(g), 'iu').exec(en);
  return m ? [m.index, m.index + m[0].length] : null;
}
const NOEX = '<div class="empty">Нет примеров. Настройки → Загрузить примеры</div>';
const shuffleTok = t => { let r = shuffle(t), n = 0; while (t.length > 1 && r.join(' ') === t.join(' ') && n++ < 10) r = shuffle(t); return r; };
/* «Собери предложение»: плитки без подсказок (только отображение; проверка идёт по исходным словам it.tok) */
const tkCore = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const DAYMON = new Set('monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december'.split(' '));
function properWords(s) {        // слова, которые в примерах набора встречаются с заглавной НЕ в начале предложения
  const out = new Set();
  for (const c of s.cards.filter(valid)) for (const e of exOf(c)) e.en.split(/\s+/).forEach((w, j) => { const k = tkCore(w); if (j > 0 && /^\p{Lu}/u.test(k)) out.add(k); });
  return out;
}
function keepCap(core, proper) {   // заглавную первого слова НЕ трогаем: I, I'm…, имена, дни/месяцы, аббревиатуры
  const base = core.replace(/['’]s$/, '');
  return /^I(['’](m|ll|ve|d))?$/.test(core) || proper.has(core) || proper.has(base) || DAYMON.has(base.toLowerCase())
    || (core.length > 1 && core === core.toUpperCase() && /\p{Lu}/u.test(core));
}
function tokDisp(tok, proper) {
  const d = tok.slice(), last = d.length - 1;
  if (!keepCap(tkCore(d[0]), proper)) d[0] = d[0].replace(/\p{L}/u, ch => ch.toLowerCase());
  const w = d[last], hasOpen = /^["“‘]/.test(w);          // у последнего убираем . ! ? … (и лишнюю закрывающую кавычку)
  let t = w.replace(/[.!?…]+(["”]?)$/u, hasOpen ? '$1' : '');       // знак и (если нет парной открывающей) кавычка после него
  if (!hasOpen) t = t.replace(/["”]$/u, '').replace(/[.!?…]+$/u, '');
  d[last] = t || w;
  return d;
}
function shuffleIdx(tok) {        // порядок плиток: перемешанные номера слов, не равный правильному порядку слов
  const idx = tok.map((w, j) => j); let r = shuffle(idx), n = 0;
  while (tok.length > 1 && r.map(j => tok[j]).join(' ') === tok.join(' ') && n++ < 10) r = shuffle(idx);
  return r;
}
const exCountSent = () => pool(getSet(cur().id)).filter(c => exOf(c).some(e => e.en.split(/\s+/).length >= 2)).length;
function exStart(kind) {        // kind: 'gap' (пропуски, на слух) или 'sent' (собери предложение)
  const s = getSet(cur().id), items = [], proper = kind === 'sent' ? properWords(s) : null;
  for (const c of pool(s)) {
    const list = exOf(c).filter(e => kind === 'sent' ? e.en.split(/\s+/).length >= 2 : gapPos(e.en, e.gap));
    if (!list.length) continue;
    const it = { c, e: list[Math.floor(Math.random() * list.length)], done: false, res: null, given: '', ru: false };
    if (kind === 'sent') {
      it.tok = it.e.en.split(/\s+/); it.disp = tokDisp(it.tok, proper);
      it.bank = shuffleIdx(it.tok).map((j, i) => ({ w: it.tok[j], d: it.disp[j], i, used: false })); it.placed = [];
    }
    items.push(it);
  }
  M.items = shuffle(items); M.i = 0; M.ok = 0; M.mc = true;
  if (kind === 'sent' && M.sn) M.items = M.items.slice(0, M.sn);      // выбранное количество: случайные N
  M.gp = s.cards.filter(valid).flatMap(c => exOf(c).filter(e => gapPos(e.en, e.gap)).map(e => ({ c, g: e.gap })));
}
function exOpts(it) {           // 4 варианта: верный gap и gap других слов набора
  if (!it.opts) {
    const right = norm(it.e.gap);
    const others = shuffle([...new Map(M.gp.filter(x => x.c !== it.c && norm(x.g) && norm(x.g) !== right).map(x => [norm(x.g), x.g])).values()]).slice(0, 3);
    it.opts = others.length ? shuffle([it.e.gap, ...others]) : [];
  }
  return it.opts;
}
function exFull(e) {
  const p = gapPos(e.en, e.gap);
  return p ? esc(e.en.slice(0, p[0])) + '<b>' + esc(e.en.slice(p[0], p[1])) + '</b>' + esc(e.en.slice(p[1])) : esc(e.en);
}
function exFeedback(it, right) {
  if (it.res === 'ok') return '<div class="res ok"><b>Верно!</b></div>';
  if (it.res === 'typo') return `<div class="res ok"><b>Верно, но с опечаткой</b><p>Правильно: ${esc(right)}</p></div>`;
  return `<div class="res bad"><b>Неверно</b>${it.given ? `<p>Твой ответ: ${esc(it.given)}</p>` : ''}<p>Правильно: <b>${esc(right)}</b></p></div>`;
}
function exScreen(kind, title, body) {
  if (!M.items) exStart(kind);
  const n = M.items.length;
  if (!n) return `${bar(title)}${NOEX}`;
  if (M.i >= n) return `${bar(title)}<div class="ptop"><i style="width:100%"></i></div><div class="big"><b>${M.ok} / ${n}</b><span>верно</span></div>
    <div class="row" style="flex-direction:column;margin-top:20px"><button class="btn" data-a="exRetry">Ещё раз</button><button class="btn ghost" data-a="back">К набору</button></div>`;
  return `${bar(title)}<div class="ptop"><i style="width:${M.i / n * 100}%"></i></div>${body(M.items[M.i], n)}`;
}
const exNextBtn = '<button class="btn wide" data-a="exNext" data-autofocus>Дальше</button>';
const exBlanked = it => { const p = gapPos(it.e.en, it.e.gap); return esc(it.e.en.slice(0, p[0])) + '_____' + esc(it.e.en.slice(p[1])); };
function exAnswer(given, res) {    // ответ засчитывается через grade(), как в «Тесте»
  const it = M.items && M.items[M.i]; if (!it || it.done) return;
  it.done = true; it.given = given; it.res = res;
  const ok = res !== 'bad'; if (ok) M.ok++;
  grade(it.c, ok); render();
}
const listenSay = () => { const it = M.items && M.items[M.i]; if (cur().v === 'listen' && it) speak(it.e.en); };

/* --- пропуски --- */
V.gaps = () => exScreen('gap', 'Пропуски', (it, n) => {
  const opts = exOpts(it), mc = M.mc && opts.length >= 2;
  let body;
  if (it.done) body = exFeedback(it, it.e.gap) + exNextBtn;
  else if (mc) body = `<div class="opts">${opts.map((o, i) => `<button class="opt" data-a="exPick" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
  else body = `<form data-form="exWrite"><input class="inp" id="wa" placeholder="Впиши пропущенное" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-autofocus>
      <button class="btn wide" style="margin-top:10px">Ответить</button></form>`;
  if (it.done && mc) body = `<div class="opts">${opts.map(o => `<button class="opt ${o === it.e.gap ? 'ok' : o === it.given ? 'bad' : ''}" disabled>${esc(o)}</button>`).join('')}</div>` + body;
  return `${!it.done && opts.length >= 2 ? `<div class="seg" style="margin:0 0 12px"><button class="${mc ? 'on' : ''}" data-a="exWay" data-f="mc">Выбор</button><button class="${mc ? '' : 'on'}" data-a="exWay" data-f="write">Ввод</button></div>` : ''}
  <div class="q"><div class="qh"><span>${M.i + 1} из ${n} · Вставь пропущенное слово</span></div>
  <div class="qt sm">${it.done ? exFull(it.e) : exBlanked(it)}</div>
  ${it.ru ? `<div class="cand">${esc(it.e.ru) || 'Перевода нет'}</div>` : ''}
  <button class="dk" style="margin:-6px 0 12px" data-a="exRu">Перевод предложения</button>${body}</div>`;
});

/* --- собери предложение --- */
V.build = () => {
  if (!M.items && !M.sn) {                        // сначала экран выбора: сколько предложений
    const N = exCountSent();
    if (!N) return `${bar('Собери предложение')}${NOEX}`;
    const counts = [10, 25, 50].filter(x => x < N); if (N <= 50) counts.push(N);     // меньше 50 слов — последняя кнопка «Все (N)»
    return `${bar('Собери предложение')}<h1 style="margin-top:6px">Сколько предложений?</h1>
    <p class="sub">Слова будут выбраны случайно из набора.</p>
    <div class="seg pick">${counts.map(x => `<button data-a="buildN" data-n="${x}">${x === N ? 'Все (' + x + ')' : x}</button>`).join('')}</div>`;
  }
  return buildScreen();
};
const buildScreen = () => exScreen('sent', 'Собери предложение', (it, n) => {
  const full = it.placed.length === it.bank.length;
  return `<div class="q"><div class="qh"><span>${M.i + 1} из ${n} · Собери предложение</span></div>
  ${it.e.ru ? `<div class="qt sm">${esc(it.e.ru)}</div>` : '<div class="qt sm">Расставь слова по порядку</div>'}
  <div class="built ${it.done ? (it.res === 'ok' ? 'ok' : 'bad') : ''}">${it.placed.map((i, p) => it.done ? `<span class="tk">${esc(it.bank[i].d)}</span>` : `<button class="tk" data-a="exUnTok" data-p="${p}">${esc(it.bank[i].d)}</button>`).join('') || '<span class="sub">Нажимай слова по порядку</span>'}</div>
  <div class="bank">${it.bank.map(b => `<button class="tk ${b.used ? 'used' : ''}" data-a="exTok" data-i="${b.i}" ${b.used || it.done ? 'disabled' : ''}>${esc(b.d)}</button>`).join('')}</div>
  ${it.done ? exFeedback(it, it.tok.join(' ')) + exNextBtn
    : `<div class="row" style="margin-top:14px"><button class="btn ghost" data-a="exReset" ${it.placed.length ? '' : 'disabled'}>Сбросить</button><button class="btn" data-a="exCheck" ${full ? '' : 'disabled'}>Проверить</button></div>`}</div>`;
});

/* --- на слух --- */
V.listen = () => exScreen('gap', 'На слух', (it, n) => `<div class="q"><div class="qh"><span>${M.i + 1} из ${n} · Прослушай и впиши пропущенное слово</span></div>
  <div class="qt sm">${it.done ? exFull(it.e) : exBlanked(it)}</div>
  <button class="btn ghost wide" style="margin-bottom:12px" data-a="exSay">${ic('sound')} Ещё раз</button>
  ${it.done ? exFeedback(it, it.e.gap) + exNextBtn
    : `<form data-form="exWrite"><input class="inp" id="wa" placeholder="Впиши пропущенное слово" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-autofocus>
      <button class="btn wide" style="margin-top:10px">Ответить</button></form>`}</div>`);

/* --- повторение (интервальное) --- */
V.review = r => {
  if (!M.list) {
    const src = r.id ? [getSet(r.id)].filter(Boolean) : S.sets;
    M.list = shuffle(src.flatMap(s => s.cards.filter(isDue))); M.i = 0; M.ok = 0; M.show = false;
  }
  const n = M.list.length;
  if (M.i >= n) {
    return `${bar('Повторение')}<div class="big"><b>${M.ok} / ${n}</b><span>вспомнил</span></div>
    <p style="text-align:center">${n ? 'Повторение на сегодня закончено. Слова, которые ты забыл, вернутся завтра.' : 'Сейчас нечего повторять.'}</p>
    <button class="btn wide" style="margin-top:20px" data-a="back">Готово</button>`;
  }
  const c = M.list[M.i];
  return `${bar('Повторение')}<div class="ptop"><i style="width:${M.i / n * 100}%"></i></div>
  <div class="counter"><span>${M.i + 1} / ${n}</span><span>${esc(S.sets.find(s => s.cards.includes(c))?.title || '')}</span></div>
  <div class="q"><div class="qh"><span>${askLbl()}</span>${sayBtn(ask(c))}</div><div class="qt${sz(ask(c))}">${esc(ask(c))}</div>
  ${M.show ? `<div class="cand" style="margin:0"><div class="qh" style="margin-bottom:4px"><span>Ответ</span>${sayBtn(ans(c))}</div>${esc(ans(c))}</div>` : ''}
  ${M.show && exOf(c).length ? `<div class="cand" style="margin:10px 0 0"><div class="qh" style="margin-bottom:4px"><span>Пример</span>${sayBtn(exOf(c)[0].en)}</div>${esc(exOf(c)[0].en)}${exOf(c)[0].ru ? `<div class="sub" style="margin-top:4px">${esc(exOf(c)[0].ru)}</div>` : ''}</div>` : ''}</div>
  ${M.show ? `<div class="row"><button class="btn red" data-a="revGrade" data-f="0">Не вспомнил</button><button class="btn green" data-a="revGrade" data-f="1">Вспомнил</button></div>`
           : `<button class="btn wide" data-a="revShow" data-autofocus>Показать ответ</button>`}
  <p class="hint" style="text-align:center">Сначала вспомни ответ сам, потом открой и честно оцени себя.</p>`;
};

/* --- настройки --- */
V.settings = () => {
  const words = S.sets.reduce((a, s) => a + s.cards.length, 0);
  return `${bar('Настройки')}
  <h2>Озвучка</h2>
  <div class="card">
    <label class="chk"><span>Озвучивать слово автоматически</span><input type="checkbox" class="sw" id="autoSpeak" ${S.settings.autoSpeak ? 'checked' : ''}></label>
    <div style="padding:12px 4px"><div class="sub" style="margin-bottom:6px">Скорость речи: <b id="rateV">${S.settings.rate.toFixed(1)}</b></div>
      <input type="range" id="rate" min="0.5" max="1.3" step="0.1" value="${S.settings.rate}"></div>
    <div style="padding:0 0 12px"><button class="btn ghost wide" data-a="say" data-txt="Hello! This is how words will sound.">${ic('sound')} Проверить голос</button></div></div>
  <p class="hint">Используются голоса, встроенные в iPhone, — без интернета. Голоса получше можно скачать: Настройки iPhone → Универсальный доступ → Устный контент → Голоса.</p>
  <h2>Обмен с учителем</h2>
  <div class="card" style="padding:12px 16px">
    <p class="sub" style="margin:0 0 12px">Раз в неделю: скопируй отчёт и вставь его в чат — учитель пришлёт файл с новыми словами. Загрузи его здесь: слова попадут в новый набор, твой прогресс и прежние наборы не изменятся.</p>
    <div class="row" style="flex-direction:column"><button class="btn" data-a="copyReport">${ic('share')} Скопировать отчёт</button>
    <label class="btn ghost">Загрузить новые слова<input type="file" id="wordsfile" accept=".json,application/json" hidden></label></div></div>
  <h2>Резервная копия</h2>
  <div class="card" style="padding:12px 16px">
    <p class="sub" style="margin:0 0 12px">${plural(S.sets.length, 'набор', 'набора', 'наборов')}, ${plural(words, 'карточка', 'карточки', 'карточек')}. Данные хранятся только на этом устройстве. Делай копию время от времени и сохраняй её в «Файлы» или iCloud Drive.</p>
    <div class="row" style="flex-direction:column"><button class="btn" data-a="backup">${ic('share')} Сохранить копию</button>
    <label class="btn ghost">Восстановить из файла<input type="file" id="restore" accept=".json,application/json" hidden></label>
    <label class="btn ghost">Загрузить примеры<input type="file" id="exfile" accept=".json,application/json" hidden></label></div></div>
  <h2>Данные</h2>
  <button class="btn red wide" data-a="wipe">${ic('trash')} Удалить все данные</button>
  <p class="hint" style="margin-top:20px">Уруру ${VERSION}. Работает без интернета. Приложение ничего не отправляет в сеть: нет рекламы, аналитики и учётных записей.</p>`;
};

/* ---------- обмен с учителем ---------- */
/* Отчёт — обычный текст: его вставляют в чат. Ничего не меняет в данных. */
const flat1 = x => String(x ?? '').replace(/\s+/g, ' ').trim();
function buildReport() {
  const cards = S.sets.flatMap(s => s.cards.filter(valid));
  const known = cards.filter(isKnown).length, fresh = cards.filter(isNew).length, learning = cards.length - known - fresh;
  const L = [];
  L.push('Отчёт Уруру', 'Дата: ' + today(), 'Версия: ' + VERSION, 'Серия дней: ' + streak(), '', 'Ответов за последние 14 дней (по датам):');
  for (let i = 13; i >= 0; i--) { const d = addDays(-i); L.push(d + ': ' + (S.stats.days[d] || 0)); }
  L.push('', 'Слов: всего ' + cards.length + ', знаю ' + known + ', изучаю ' + learning + ', новых ' + fresh, '', 'Наборы (знаю/всего):');
  for (const s of S.sets) { const cs = s.cards.filter(valid); L.push(flat1(s.title) + ': ' + cs.filter(isKnown).length + '/' + cs.length); }
  const byW = (a, b) => b.w - a.w || a.r - b.r || flat1(a.t).localeCompare(flat1(b.t));
  const line = c => flat1(c.t) + ' — ' + flat1(c.d) + ' | верно ' + c.r + ', ошибок ' + c.w + ', уровень ' + c.box;
  const stubAll = cards.filter(c => c.w >= 2).sort(byW), stub = stubAll.slice(0, 40);
  L.push('', 'Упрямые (ошибок 2 и больше)' + (stubAll.length > stub.length ? ', показано ' + stub.length + ' из ' + stubAll.length : '') + ':');
  if (stub.length) stub.forEach(c => L.push(line(c))); else L.push('нет');
  const shown = new Set(stub);
  const forgotAll = cards.filter(c => c.r + c.w > 0 && c.box < 2 && !shown.has(c)).sort(byW), forgot = forgotAll.slice(0, 60);
  L.push('', 'Забыты (были ответы, но уровень ниже 2)' + (forgotAll.length > forgot.length ? ', показано ' + forgot.length + ' из ' + forgotAll.length : '') + ':');
  if (forgot.length) forgot.forEach(c => L.push(line(c))); else L.push('нет');
  const knownWords = [...new Set(cards.filter(isKnown).map(c => flat1(c.t)))];
  L.push('', 'Знаю (' + knownWords.length + '): ' + (knownWords.join('; ') || 'пока нет'));
  return L.join('\n');
}
/* окно с текстом, который можно выделить и скопировать (запасной путь, если буфер и «Поделиться» недоступны) */
function textDialog(title, txt) {
  dlgBtns = [{ label: 'Закрыть', cls: 'ghost' }];
  dlg.innerHTML = `<div class="box" role="dialog" aria-modal="true"><h3>${esc(title)}</h3><p>Выдели весь текст, скопируй его и вставь в чат.</p>`
    + `<textarea class="inp rep" readonly rows="10">${esc(txt)}</textarea><div class="row"><button class="btn ghost" data-i="0">Закрыть</button></div></div>`;
  dlg.hidden = false;
  const ta = dlg.querySelector && dlg.querySelector('textarea'); if (ta) ta.addEventListener('focus', () => ta.select());
}
/* Новые слова от учителя: только ДОБАВЛЯЕТ новый набор. Прогресс, прежние наборы, stats и settings не трогаются. */
const MAX_NEW_WORDS = 500;
function loadWords(txt) {
  let o; try { o = JSON.parse(txt); } catch (err) { toast('Это не файл новых слов'); return; }
  if (!o || typeof o !== 'object' || o.app !== 'ururu-words' || o.v !== 1 || !Array.isArray(o.cards)) { toast('Это не файл новых слов Уруру'); return; }
  if (o.cards.length > MAX_NEW_WORDS) { toast('В файле больше ' + MAX_NEW_WORDS + ' слов — так много за раз не загружаю'); return; }
  const have = new Set(); for (const s of S.sets) for (const c of s.cards) have.add(norm(c.t));
  const add = []; let skipped = 0, bad = 0;
  for (const it of o.cards) {
    if (!it || typeof it !== 'object' || typeof it.t !== 'string' || typeof it.d !== 'string') { bad++; continue; }
    const t = it.t.trim().slice(0, 200), d = it.d.trim().slice(0, 500), key = norm(t);
    if (!t || !d || !key || key === '__proto__' || exKey(t) === '__proto__') { bad++; continue; }
    if (have.has(key)) { skipped++; continue; }              // слово уже есть в любом наборе
    have.add(key); add.push({ t, d, ex: it.ex });
  }
  const tail = (skipped ? ` Пропущено (уже есть): ${skipped}.` : '') + (bad ? ` Не подошло по виду: ${bad}.` : '');
  if (!add.length) { dialog('Ничего не добавлено', 'Новых слов в файле нет.' + tail, [{ label: 'Хорошо' }]); return; }
  const title = (typeof o.title === 'string' ? o.title.trim().slice(0, 200) : '') || 'Новые слова';
  S.sets.push({ id: uid(), title, folder: 'Английский', created: Date.now(), updated: Date.now(), best: 0, cards: add.map(a => newCard(a.t, a.d)) });
  let exN = 0;
  for (const a of add) {                                       // примеры — только слову, у которого их ещё нет
    const key = exKey(a.t).slice(0, 200);
    if (!key || key === '__proto__' || Object.prototype.hasOwnProperty.call(S.examples, key)) continue;
    const list = cleanExList(a.ex); if (list.length) { S.examples[key] = list; exN++; }
  }
  save(); render();
  dialog('Набор добавлен', `«${title}»: ${plural(add.length, 'слово', 'слова', 'слов')}.` + tail + (exN ? ` Примеры: ${exN}.` : ''), [{ label: 'Хорошо' }]);
}

/* ---------- действия ---------- */
const A = {
  copyReport: async () => {
    const txt = buildReport();
    try { await navigator.clipboard.writeText(txt); toast('Отчёт скопирован, вставь его в чат'); return; } catch (e) { /* пробуем дальше */ }
    try { await navigator.share({ title: 'Отчёт Уруру', text: txt }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    textDialog('Отчёт', txt);
  },
  back, nav: el => go(el.dataset.v),
  say: el => speak(el.dataset.txt),
  toggleSearch: () => { ui.searchOpen = !ui.searchOpen; if (!ui.searchOpen) ui.q = ''; render(); if (ui.searchOpen) document.getElementById('q')?.focus(); },
  folder: el => { ui.folder = el.dataset.f; render(); },
  newSet: () => go('edit'),
  openSet: el => go('set', { id: el.dataset.id }),
  editSet: el => go('edit', { id: el.dataset.id }),
  filter: el => { S.settings.filter = el.dataset.f; save(); render(); },
  answer: el => { S.settings.answer = el.dataset.f; save(); render(); },
  star: el => { const c = getSet(el.dataset.sid)?.cards.find(c => c.id === el.dataset.cid); if (!c) return; c.star = !c.star; save(); el.classList.toggle('on', c.star); },
  mode: el => {
    const id = cur().id, v = el.dataset.v;
    const only = v === 'learn' && cur().v === 'cards' && M.learn && M.learn.length ? M.learn.slice() : null;
    cleanup(); M = {};
    if (cur().v !== 'set') nav.pop();        // из одного режима в другой — без накопления экранов
    nav.push({ v, id }); if (only) M.only = only; render(true); autoSay();
    if (v === 'listen') listenSay();
  },
  review: el => { go('review', { id: el.dataset.id || '' }); autoSay(); },
  delSet: el => { const s = getSet(el.dataset.id); dialog('Удалить набор?', `«${s.title}» и прогресс по нему будут удалены. Это нельзя отменить.`, [
      { label: 'Удалить', cls: 'red', fn: () => { S.sets = S.sets.filter(x => x !== s); save(); home(); toast('Набор удалён'); } }, { label: 'Отмена', cls: 'ghost' }]); },
  exportSet: async el => {
    const s = getSet(el.dataset.id); const txt = s.cards.filter(valid).map(c => c.t.replace(/[\t\n]/g, ' ') + '\t' + c.d.replace(/[\t\n]/g, ' ')).join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Скопировано: ' + plural(s.cards.filter(valid).length, 'слово', 'слова', 'слов')); }
    catch (e) { try { await navigator.share({ title: s.title, text: txt }); } catch (e2) { toast('Не удалось скопировать'); } }
  },
  /* редактор */
  addRow: () => { M.ed.rows.push(newCard('', '')); redrawRows(); const t = app.querySelectorAll('#rows textarea'); t[t.length - 2]?.focus(); },
  delRow: el => { M.ed.rows.splice(+el.dataset.i, 1); redrawRows(); },
  import: () => {
    const txt = document.getElementById('imptxt').value;
    const { out, skipped } = parseImport(txt, document.getElementById('impsep').value, document.getElementById('impswap').checked);
    if (!out.length) { toast('Не нашёл пар «слово — перевод». Проверь разделитель.'); return; }
    M.ed.rows = M.ed.rows.filter(valid).concat(out); document.getElementById('imptxt').value = ''; redrawRows();
    toast('Добавлено: ' + plural(out.length, 'карточка', 'карточки', 'карточек') + (skipped ? ', пропущено строк: ' + skipped : ''));
  },
  saveSet: () => {
    const e = M.ed, rows = e.rows.map(c => ({ ...c, t: c.t.trim(), d: c.d.trim() })).filter(c => c.t || c.d);
    if (!e.title.trim()) { toast('Введи название набора'); app.querySelector('[data-f=title]')?.focus(); return; }
    const half = rows.find(c => !c.t || !c.d);
    if (half) { toast('У одной из карточек не заполнено слово или перевод'); return; }
    if (!rows.length) { toast('Добавь хотя бы одну карточку'); return; }
    let s = e.id && getSet(e.id);
    if (s) {
      // если текст карточки изменился сильно — сбрасываем прогресс этой карточки
      for (const c of rows) { const old = s.cards.find(o => o.id === c.id); if (old && norm(old.t) !== norm(c.t) && norm(old.d) !== norm(c.d)) Object.assign(c, { box: 0, due: '', r: 0, w: 0 }); }
      Object.assign(s, { title: e.title.trim(), folder: e.folder.trim(), cards: rows, updated: Date.now() });
    } else {
      s = { id: uid(), title: e.title.trim(), folder: e.folder.trim(), created: Date.now(), updated: Date.now(), best: 0, cards: rows };
      S.sets.push(s);
    }
    save(); cleanup(); M = {};
    nav = [{ v: 'home' }, { v: 'set', id: s.id }]; render(true);
  },
  /* карточки */
  flip: (el, ev) => { if (ev.target.closest('[data-a="say"]') || Date.now() < swipeBlock) return; M.fl = !M.fl; el.classList.toggle('fl', M.fl); },
  cardMark: el => cardMark(el.dataset.f === '1'),
  cardUndo: () => { const h = M.hist.pop(); if (!h) return; M.i = h.i; (h.ok ? M.know : M.learn).pop(); M.fl = false; render(); },
  cardShuf: () => { M.shuf = !M.shuf; const rest = M.list.slice(M.i); const done = M.list.slice(0, M.i);
    M.list = done.concat(M.shuf ? shuffle(rest) : M.base.filter(c => rest.includes(c))); M.fl = false; render(); },
  cardSwap: () => { M.swap = !M.swap; M.fl = false; render(); },
  cardsAgain: el => { const lst = el.dataset.f === 'learn' ? M.learn.slice() : M.base.slice(); Object.assign(M, { list: M.shuf ? shuffle(lst) : lst, i: 0, know: [], learn: [], hist: [], fl: false }); render(true); autoSay(); },
  /* заучивание */
  learnPick: el => { const q = M.q; if (!q || q.done) return; const o = q.opts[+el.dataset.i]; learnAnswer(o, o === ans(q.it.c) ? 'ok' : 'bad'); },
  learnDunno: () => { if (M.q && !M.q.done) learnAnswer('', 'bad'); },
  learnCont: () => learnApply(),
  learnOverride: () => { if (M.q) { M.q.res = 'ok'; learnApply(); } },
  learnNext: () => { M.roundDone = []; M.roundNo++; render(true); autoSay(); },
  learnAgain: () => { const only = M.only; M = { only }; render(true); },
  /* тест */
  tcount: el => { M.cfg.n = +el.dataset.f; render(); },
  testStart: () => {
    if (!Object.values(M.cfg.types).some(Boolean)) { toast('Выбери хотя бы один тип вопросов'); return; }
    const cfg = M.cfg, id = cur().id; nav.pop(); nav.push({ v: 'test', id }); M = { cfg }; render(true);
  },
  tpick: el => { const q = M.qs[+el.dataset.q]; q.a = q.opts[+el.dataset.j]; el.parentElement.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', b === el)); },
  ttf: el => { const q = M.qs[+el.dataset.q]; q.a = el.dataset.f === '1'; el.parentElement.querySelectorAll('.opt').forEach(b => b.classList.toggle('sel', b === el)); },
  testCheck: () => {
    const empty = M.qs.filter(q => q.a === null || q.a === '').length;
    if (empty) dialog('Есть вопросы без ответа', 'Без ответа: ' + empty + '. Они будут засчитаны как ошибки.', [{ label: 'Проверить', fn: testCheck }, { label: 'Вернуться', cls: 'ghost' }]);
    else testCheck();
  },
  testWrongLearn: () => { const wrong = M.qs.filter(q => !q.ok).map(q => q.c); const id = cur().id; cleanup(); nav.pop(); nav.push({ v: 'learn', id }); M = { only: wrong }; render(true); },
  /* подбор */
  tile: el => tile(+el.dataset.i, el),
  matchAgain: () => { cleanup(); M = {}; render(true); },
  /* пропуски, собери предложение, на слух */
  exWay: el => { M.mc = el.dataset.f === 'mc'; render(); },
  exRu: () => { const it = M.items && M.items[M.i]; if (it) { it.ru = !it.ru; render(); } },
  exPick: el => { const it = M.items && M.items[M.i]; if (!it || it.done) return; const o = exOpts(it)[+el.dataset.i]; exAnswer(o, o === it.e.gap ? 'ok' : 'bad'); },
  exTok: el => { const it = M.items && M.items[M.i]; if (!it || it.done) return; const b = it.bank[+el.dataset.i]; if (!b || b.used) return; b.used = true; it.placed.push(b.i); render(); },
  buildN: el => { M.sn = +el.dataset.n || 10; render(true); },
  exUnTok: el => { const it = M.items && M.items[M.i]; if (!it || it.done) return; const p = +el.dataset.p; if (!(p >= 0 && p < it.placed.length)) return;
    const bi = it.placed.splice(p, 1)[0]; it.bank[bi].used = false; render(); },
  exReset: () => { const it = M.items && M.items[M.i]; if (!it || it.done) return; it.bank.forEach(b => { b.used = false; }); it.placed = []; render(); },
  exCheck: () => { const it = M.items && M.items[M.i]; if (!it || it.done || it.placed.length !== it.bank.length) return;
    const got = it.placed.map(i => it.bank[i].w).join(' '); exAnswer(got, got === it.tok.join(' ') ? 'ok' : 'bad'); },
  exNext: () => { M.i++; render(true); listenSay(); },
  exSay: () => { const it = M.items && M.items[M.i]; if (it) speak(it.e.en); },
  exRetry: () => { const sn = cur().v === 'build' ? M.sn : 0; cleanup(); M = {}; if (sn) M.sn = sn; render(true); listenSay(); },
  /* повторение */
  revShow: () => { M.show = true; render(); },
  revGrade: el => { const ok = el.dataset.f === '1'; grade(M.list[M.i], ok); if (ok) M.ok++; M.i++; M.show = false; render(); autoSay(); },
  /* настройки */
  backup: async () => {
    const data = JSON.stringify({ app: 'kartochki', v: 1, saved: new Date().toISOString(), sets: S.sets, settings: S.settings, stats: S.stats, examples: S.examples });
    const name = 'kartochki-' + today() + '.json';
    const file = new File([data], name, { type: 'application/json' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Резервная копия Уруру' }); return; } }
    catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(file), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
  },
  wipe: () => dialog('Удалить все данные?', 'Все наборы, прогресс и статистика будут удалены с этого устройства. Сначала лучше сохранить резервную копию.', [
    { label: 'Удалить всё', cls: 'red', fn: () => dialog('Точно удалить?', 'Восстановить данные можно будет только из резервной копии.', [
      { label: 'Да, удалить всё', cls: 'red', fn: () => { S = blank(); save(); home(); toast('Все данные удалены'); } }, { label: 'Отмена', cls: 'ghost' }]) },
    { label: 'Отмена', cls: 'ghost' }])
};
function redrawRows() {
  document.getElementById('rows').innerHTML = M.ed.rows.map((c, i) => rowHtml(c, i)).join('');
  document.getElementById('ecount').textContent = M.ed.rows.length;
  app.querySelectorAll('#rows textarea').forEach(grow);
}
const grow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };

/* ---------- события ---------- */
app.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const fn = A[el.dataset.a];
  if (fn) { if (el.dataset.a === 'say') e.stopPropagation(); fn(el, e); }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') { ui.q = t.value; if (ui.q) document.getElementById('list').innerHTML = searchHtml(); else { render(); document.getElementById('q')?.focus(); } return; }
  if (t.dataset.f && M.ed) { M.ed[t.dataset.f] = t.value; return; }
  if (t.dataset.r !== undefined && M.ed) { const c = M.ed.rows[+t.dataset.r]; if (c) c[t.dataset.k] = t.value; grow(t); return; }
  if (t.dataset.tw !== undefined && M.qs) { M.qs[+t.dataset.tw].a = t.value; return; }
  if (t.id === 'rate') { S.settings.rate = +t.value; document.getElementById('rateV').textContent = (+t.value).toFixed(1); save(); }
});
app.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.t && M.cfg) { M.cfg.types[t.dataset.t] = t.checked; return; }
  if (t.id === 'autoSpeak') { S.settings.autoSpeak = t.checked; save(); return; }
  if (t.id === 'wordsfile' && t.files && t.files[0]) {
    const f = t.files[0]; t.value = '';
    if (f.size > 20 * 1024 * 1024) { toast('Файл слишком большой'); return; }
    f.text().then(loadWords).catch(() => toast('Не удалось прочитать файл'));
    return;
  }
  if (t.id === 'exfile' && t.files && t.files[0]) {
    const f = t.files[0]; t.value = '';
    if (f.size > 20 * 1024 * 1024) { toast('Файл слишком большой'); return; }
    f.text().then(txt => {
      let o; try { o = JSON.parse(txt); } catch (err) { toast('Это не файл примеров'); return; }
      if (!o || o.app !== 'ururu-examples' || !Array.isArray(o.items)) { toast('Это не файл примеров Уруру'); return; }
      const seen = new Set();
      for (const it of o.items.slice(0, 20000)) {
        if (!it || typeof it !== 'object' || typeof it.t !== 'string') continue;
        const key = exKey(it.t).slice(0, 200), list = cleanExList(it.ex);
        if (!key || key === '__proto__' || !list.length) continue;
        S.examples[key] = list; seen.add(key);          // у слова примеры заменяются, остальные остаются
      }
      if (!seen.size) { toast('В файле нет подходящих примеров'); return; }
      save(); render(); toast('Примеры добавлены: ' + plural(seen.size, 'слово', 'слова', 'слов'));
    }).catch(() => toast('Не удалось прочитать файл'));
    return;
  }
  if (t.id === 'restore' && t.files && t.files[0]) {
    const f = t.files[0]; t.value = '';
    if (f.size > 20 * 1024 * 1024) { toast('Файл слишком большой'); return; }
    f.text().then(txt => {
      let o; try { o = JSON.parse(txt); } catch (err) { toast('Это не файл резервной копии'); return; }
      if (!o || o.app !== 'kartochki' || !Array.isArray(o.sets)) { toast('Это не файл резервной копии этого приложения'); return; }
      const data = sanitize(o);
      dialog('Восстановить копию?', `В файле ${plural(data.sets.length, 'набор', 'набора', 'наборов')}.`, [
        { label: 'Добавить к моим наборам', fn: () => { for (const s of data.sets) { s.id = uid(); s.cards.forEach(c => { c.id = uid(); }); S.sets.push(s); } save(); render(); toast('Наборы добавлены'); } },
        { label: 'Заменить все данные', cls: 'red', fn: () => { S = data; save(); render(); toast('Копия восстановлена'); } },
        { label: 'Отмена', cls: 'ghost' }]);
    }).catch(() => toast('Не удалось прочитать файл'));
  }
});
app.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.form === 'learnWrite' && M.q && !M.q.done) {
    const v = document.getElementById('wa').value;
    if (!v.trim()) { toast('Напиши ответ или нажми «Не знаю»'); return; }
    learnAnswer(v.trim(), check(v, ans(M.q.it.c)));
  }
  if (e.target.dataset.form === 'exWrite' && M.items && M.items[M.i] && !M.items[M.i].done) {
    const v = document.getElementById('wa').value;
    if (!v.trim()) { toast('Впиши пропущенное слово'); return; }
    exAnswer(v.trim(), check(v, M.items[M.i].e.gap));
  }
});
/* без масштаба пальцами и двойным касанием (как в «Кармане»); прокрутка и смахивание карточек (.flash — pan-y) работают */
['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
let lastTouchEnd = 0;
document.addEventListener('touchend', e => {
  const n = Date.now(), t = e.target;
  if (n - lastTouchEnd < 350 && !(t && t.closest && t.closest('button,a,input,textarea,select,label,summary,[data-a],[data-i]'))) e.preventDefault();
  lastTouchEnd = n;
}, { passive: false });
// смахивание карточек
let sx = 0, sy = 0, swipeBlock = 0;
app.addEventListener('touchstart', e => { if (e.target.closest('#flash')) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
app.addEventListener('touchend', e => {
  if (!e.target.closest('#flash') || cur().v !== 'cards') return;
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { swipeBlock = Date.now() + 400; cardMark(dx > 0); }
}, { passive: true });
// клавиатура (для iPad с клавиатурой)
document.addEventListener('keydown', e => {
  if (!dlg.hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  const v = cur().v;
  if (v === 'cards' && M.list && M.i < M.list.length) {
    if (e.key === ' ') { e.preventDefault(); const f = document.getElementById('flash'); if (f) { M.fl = !M.fl; f.classList.toggle('fl', M.fl); } }
    if (e.key === 'ArrowRight') cardMark(true);
    if (e.key === 'ArrowLeft') cardMark(false);
  }
  if (v === 'learn' && M.q && M.q.done && e.key === 'Enter') { e.preventDefault(); learnApply(); }
  if (v === 'learn' && M.q && !M.q.done && M.q.type === 'mc' && /^[1-4]$/.test(e.key)) { const b = app.querySelectorAll('.opt')[+e.key - 1]; b && b.click(); }
});

render(true);

/* ---------- офлайн-режим ---------- */
if ('serviceWorker' in navigator && window.isSecureContext) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
