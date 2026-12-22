// ClearLink – okienko i pełny panel ustawień.
const DEFAULTS = {
  enabled: true,
  copyClean: true,
  shareClean: true,
  addressBar: true,
  pageLinks: true,
  referrals: true,
  amazonVariants: false,
  ytShorten: false,
  exceptions: [],
  uiLang: 'auto'
};
const TOGGLES = ['enabled', 'copyClean', 'shareClean', 'addressBar', 'pageLinks', 'referrals', 'amazonVariants', 'ytShorten'];
const $ = (id) => document.getElementById(id);
const IS_FIREFOX = location.protocol === 'moz-extension:';
const T = (s) => (window.CL_I18N ? CL_I18N.t(s) : s);

// język interfejsu: najpierw z pamięci podręcznej (bez mrugania), potem z ustawień
let cachedLang = 'auto';
try { cachedLang = localStorage.getItem('cl-lang') || 'auto'; } catch (_) {}
const LANG = CL_I18N.effective(cachedLang);
CL_I18N.apply(LANG);
(() => {
  const sel = $('uiLang');
  const auto = document.createElement('option');
  auto.value = 'auto';
  auto.textContent = 'Automatycznie (jak przeglądarka)';
  sel.appendChild(auto);
  for (const l of CL_I18N.LANGS) {
    const o = document.createElement('option');
    o.value = l;
    o.textContent = CL_I18N.NAMES[l];
    sel.appendChild(o);
  }
  sel.value = cachedLang;
  sel.addEventListener('change', () => {
    try { localStorage.setItem('cl-lang', sel.value); } catch (_) {}
    chrome.storage.sync.set({ uiLang: sel.value }, () => location.reload());
  });
})();

// tryb pełnego okna: osobna karta ustawień / import
const isFull = /view=full/.test(location.search) || /import/.test(location.hash) || window.innerWidth > 500;
if (isFull) document.body.classList.add('full');
$('ver').textContent = 'v' + chrome.runtime.getManifest().version;

let S = { ...DEFAULTS };
let savedTimer;
function save(patch) {
  Object.assign(S, patch);
  chrome.storage.sync.set(patch, () => {
    $('saved').textContent = T('Zapisano ✓');
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => ($('saved').textContent = ''), 1200);
  });
}

// ===== Przełączniki =====
function paintHero() {
  $('hero').classList.toggle('on', !!S.enabled);
}
for (const id of TOGGLES) {
  $(id).addEventListener('change', () => {
    save({ [id]: $(id).checked });
    if (id === 'enabled') { paintHero(); paintSite(); }
    runTest();
  });
}

function applySettings(s) {
  S = s;
  for (const id of TOGGLES) $(id).checked = !!s[id];
  paintHero();
  renderExceptions();
  paintSite();
  runTest();
}

chrome.storage.sync.get(DEFAULTS, (s) => {
  if (s.uiLang !== cachedLang) {
    try { localStorage.setItem('cl-lang', s.uiLang); } catch (_) {}
    $('uiLang').value = s.uiLang;
    if (CL_I18N.effective(s.uiLang) !== LANG) { location.reload(); return; }
  }
  applySettings(s);
});
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync') chrome.storage.sync.get(DEFAULTS, applySettings);
  if (area === 'local' && changes.clCount) showCount(changes.clCount.newValue || 0);
});

// ===== Licznik =====
function showCount(n) {
  const box = $('counter');
  box.textContent = '';
  const parts = CL_I18N.plural('cleaned', n).split('{n}');
  box.append(parts[0]);
  const b = document.createElement('b');
  b.textContent = Number(n).toLocaleString(CL_I18N.LOCALES[LANG]);
  box.append(b, parts[1] || '');
}
chrome.storage.local.get({ clCount: 0 }, (r) => showCount(r.clCount));

// ===== „Wyłącz na tej stronie” =====
let tabHost = '';
function exceptionsFor(host) {
  return (S.exceptions || []).filter((e) => ClearLink.hostMatches(host, [e]));
}
function paintSite() {
  if (!tabHost) return;
  const off = exceptionsFor(tabHost).length > 0;
  $('siteToggle').textContent = T(off ? 'Włącz na tej stronie' : 'Wyłącz na tej stronie');
  $('siteToggle').setAttribute('aria-pressed', String(off));
  $('siteNote').textContent = off ? T('Na tej stronie ClearLink jest wyłączony.') : (!S.enabled ? T('Cały ClearLink jest wyłączony.') : '');
}
if (!isFull && chrome.tabs) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const url = tabs && tabs[0] && tabs[0].url;
    if (!url || !/^https?:/i.test(url)) return;
    try { tabHost = new URL(url).hostname.toLowerCase(); } catch (_) { return; }
    $('siteHost').textContent = tabHost.replace(/^www\./, '');
    $('siteBox').hidden = false;
    paintSite();
  });
}
$('siteToggle').addEventListener('click', () => {
  if (!tabHost) return;
  const hit = exceptionsFor(tabHost);
  const list = hit.length
    ? S.exceptions.filter((e) => !hit.includes(e))
    : [...S.exceptions, ClearLink.normDomain(tabHost)].filter(Boolean);
  save({ exceptions: list });
  renderExceptions();
  paintSite();
});

// ===== Wyjątki =====
function renderExceptions() {
  const box = $('exList');
  box.textContent = '';
  const list = S.exceptions || [];
  if (!list.length) {
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = T('Brak wyjątków – ClearLink działa wszędzie.');
    box.appendChild(e);
    return;
  }
  for (const d of list) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    const lbl = document.createElement('span');
    lbl.textContent = d;
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'x-btn';
    x.textContent = '✕';
    x.setAttribute('aria-label', T('Usuń') + ' ' + d);
    x.title = T('Usuń');
    x.addEventListener('click', () => {
      save({ exceptions: S.exceptions.filter((e) => e !== d) });
      renderExceptions();
    });
    chip.append(lbl, x);
    box.appendChild(chip);
  }
}
function addException() {
  const d = ClearLink.normDomain($('exAdd').value);
  const msg = $('exMsg');
  if (!d) { msg.textContent = T('To nie wygląda na domenę (np. example.com).'); msg.className = 'msg err'; return; }
  if ((S.exceptions || []).includes(d)) { msg.textContent = T('Ta domena już jest na liście.'); msg.className = 'msg'; return; }
  save({ exceptions: [...(S.exceptions || []), d] });
  $('exAdd').value = '';
  msg.textContent = '';
  renderExceptions();
}
$('exAddBtn').addEventListener('click', addException);
$('exAdd').addEventListener('keydown', (e) => { if (e.key === 'Enter') addException(); });

// ===== Strony z własnymi regułami =====
(() => {
  const box = $('siteChips');
  const names = [...new Set(CL_RULES.sites.map((r) => r.name))];
  for (const n of names) {
    const c = document.createElement('span');
    c.className = 'chip plain';
    c.textContent = n;
    box.appendChild(c);
  }
})();

// ===== Test linku =====
let lastClean = '';
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
// oryginalny adres z przekreślonymi usuniętymi kawałkami
function renderOriginal(box, input, r) {
  box.textContent = '';
  if (r.unwrapped) {
    box.append(el('del', '', input));
    return;
  }
  const hashAt = input.indexOf('#');
  const before = hashAt >= 0 ? input.slice(0, hashAt) : input;
  const frag = hashAt >= 0 ? input.slice(hashAt) : '';
  const qAt = before.indexOf('?');
  const base = qAt >= 0 ? before.slice(0, qAt) : before;
  const query = qAt >= 0 ? before.slice(qAt + 1) : null;
  const m = base.match(/^((?:https?:\/\/)?[^/]*)(.*)$/i);
  box.append(m[1]);
  if (r.pathChanged && m[2]) box.append(el('del', '', m[2])); else box.append(m[2]);
  if (query !== null) {
    const removed = new Set(r.removed.map((x) => x.toLowerCase()));
    const pieces = query.split('&');
    const allGone = pieces.every((p) => !p || removed.has(decodeName(p)));
    box.append(allGone ? el('del', '', '?') : '?');
    pieces.forEach((p, i) => {
      const sep = i ? '&' : '';
      if (removed.has(decodeName(p))) box.append(el('del', '', sep + p));
      else box.append(sep + p);
    });
  }
  box.append(frag);
}
function decodeName(piece) {
  const k = piece.split('=')[0];
  try { return decodeURIComponent(k.replace(/\+/g, ' ')).toLowerCase(); } catch (_) { return k.toLowerCase(); }
}
function runTest() {
  const raw = $('testIn').value.trim();
  const out = $('testOut');
  if (!raw) { out.hidden = true; lastClean = ''; return; }
  out.hidden = false;
  const settings = { ...S, enabled: true };
  const msg = $('testMsg');
  if (!/\s/.test(raw)) {
    const r = ClearLink.cleanUrlDetailed(raw, settings);
    lastClean = r.url;
    renderOriginal($('testOrig'), raw, r);
    $('testClean').textContent = r.url;
    if (!r.changed) {
      const isUrl = /^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}/i.test(raw);
      msg.textContent = T(isUrl ? 'Ten link jest już czysty.' : 'To nie wygląda na link.');
      msg.className = 'msg';
    } else {
      const bits = [];
      if (r.unwrapped) bits.push(T('rozwinięto przekierowanie'));
      if (r.pathChanged) bits.push(T('skrócono adres'));
      if (r.removed.length) bits.push(T('usunięto:') + ' ' + r.removed.join(', '));
      msg.textContent = bits.join(' · ');
      msg.className = 'msg ok';
    }
  } else {
    const r = ClearLink.cleanTextDetailed(raw, settings);
    lastClean = r.text;
    $('testOrig').textContent = raw;
    $('testClean').textContent = r.text;
    msg.textContent = r.count ? CL_I18N.plural('cleaned', r.count).replace('{n}', r.count) : T('Wszystkie linki są już czyste.');
    msg.className = r.count ? 'msg ok' : 'msg';
  }
}
$('testIn').addEventListener('input', runTest);
$('testCopy').addEventListener('click', async () => {
  if (!lastClean) return;
  try {
    await navigator.clipboard.writeText(lastClean);
    $('testCopy').textContent = T('Skopiowano ✓');
  } catch (_) {
    $('testCopy').textContent = T('Nie udało się skopiować');
  }
  setTimeout(() => ($('testCopy').textContent = T('Kopiuj czysty')), 1500);
});

// ===== Pełny panel =====
const NAV_ICONS = {
  all: 'M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z',
  'sec-main': 'M13 2 4 14h7l-1 8 9-12h-7l1-8z',
  'sec-where': 'M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z',
  'sec-rules': 'M3 5h18v2H3V5zm0 6h12v2H3v-2zm0 6h18v2H3v-2z',
  'sec-test': 'M9 2h6v2h-1v5.3l5.6 9.7A2 2 0 0 1 17.9 22H6.1a2 2 0 0 1-1.7-3L10 9.3V4H9V2zm3 9.5L8.3 18h7.4L12 11.5z',
  'sec-except': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 0 1 6.32 12.9L7.1 5.68A7.96 7.96 0 0 1 12 4zM4 12c0-1.85.63-3.55 1.68-4.9L16.9 18.32A8 8 0 0 1 4 12z',
  'sec-save': 'M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 2v4h8V5H7zm5 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'
};

function openFullWindow(hash = '') {
  chrome.tabs.create({ url: chrome.runtime.getURL('popup.html?view=full' + hash) });
  window.close();
}
$('openFull').addEventListener('click', () => openFullWindow());
$('openFull2').addEventListener('click', () => openFullWindow());

if (isFull) {
  const nav = $('nav');
  const secs = [...document.querySelectorAll('.section')];
  const items = [{ id: 'all', label: 'Wszystkie' }, ...secs.map((s) => ({ id: s.id, label: s.querySelector('h2').textContent }))];
  const show = (id) => {
    document.body.classList.toggle('single', id !== 'all');
    secs.forEach((s) => (s.hidden = id !== 'all' && s.id !== id));
    nav.querySelectorAll('a').forEach((a) => {
      a.classList.toggle('on', a.dataset.id === id);
      if (a.dataset.id === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0 });
    window.__lastTab = id;
    document.querySelectorAll('.section.collapsed').forEach((s) => { if (id !== 'all' && s.id === id) s.classList.add('force-open'); });
    document.querySelectorAll('.section.force-open').forEach((s) => { if (id === 'all' || s.id !== id) s.classList.remove('force-open'); });
    try { sessionStorage.setItem('cl-tab', id); } catch (_) {}
  };
  const NS = 'http://www.w3.org/2000/svg';
  for (const it of items) {
    const a = document.createElement('a');
    a.href = '#';
    a.dataset.id = it.id;
    const ico = document.createElementNS(NS, 'svg');
    ico.setAttribute('viewBox', '0 0 24 24');
    ico.setAttribute('class', 'nav-ico');
    ico.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', NAV_ICONS[it.id] || NAV_ICONS.all);
    ico.appendChild(path);
    const lbl = document.createElement('span');
    lbl.textContent = it.label;
    a.append(ico, lbl);
    a.addEventListener('click', (e) => { e.preventDefault(); show(it.id); });
    nav.appendChild(a);
    if (it.id === 'all') {
      const sep = document.createElement('div');
      sep.className = 'nav-sep';
      nav.appendChild(sep);
    }
  }
  window.__showTab = show;
  let start = 'all';
  try { start = sessionStorage.getItem('cl-tab') || 'all'; } catch (_) {}
  const fromHash = location.hash.match(/tab=([\w-]+)/);
  if (fromHash) start = fromHash[1];
  if (/import/.test(location.hash)) start = 'sec-save';
  show(items.some((i) => i.id === start) ? start : 'all');
  document.title = T('ClearLink – ustawienia');
}

// ===== Eksport / import =====
function ioMsg(text, kind) {
  $('ioMsg').textContent = text;
  $('ioMsg').className = 'msg' + (kind ? ' ' + kind : '');
}
$('exportBtn').addEventListener('click', () => {
  chrome.storage.sync.get(DEFAULTS, (s) => {
    const data = {
      app: 'clearlink',
      version: chrome.runtime.getManifest().version,
      exportedAt: new Date().toISOString(),
      settings: s
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'clearlink-ustawienia.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    ioMsg(T('Zapisano plik clearlink-ustawienia.json'), 'ok');
  });
});
$('importBtn').addEventListener('click', () => {
  // Okno wyboru pliku zamyka małe okienko wtyczki, więc import robimy w osobnej karcie
  if (!isFull) { openFullWindow('#import'); return; }
  $('importFile').click();
});
$('importFile').addEventListener('change', async () => {
  const file = $('importFile').files[0];
  $('importFile').value = '';
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const src = data && typeof data.settings === 'object' ? data.settings : data;
    if (!src || typeof src !== 'object') throw new Error(T('zły format'));
    const clean = {};
    for (const [k, def] of Object.entries(DEFAULTS)) {
      if (!(k in src)) continue;
      const v = src[k];
      if (Array.isArray(def)) {
        if (Array.isArray(v)) clean[k] = v.map((x) => ClearLink.normDomain(x)).filter(Boolean);
      } else if (typeof v === typeof def) clean[k] = v;
    }
    if (!Object.keys(clean).length) throw new Error(T('brak ustawień ClearLink w pliku'));
    chrome.storage.sync.set(clean, () => {
      if (chrome.runtime.lastError) { ioMsg(T('Błąd zapisu: ' + chrome.runtime.lastError.message), 'err'); return; }
      location.hash = 'import-ok';
      location.reload();
    });
  } catch (e) {
    ioMsg(T('Nie udało się wczytać pliku: ' + e.message), 'err');
  }
});

// ===== Przywracanie domyślnych (dwa kliknięcia, żeby nie skasować przypadkiem) =====
let resetArmed = null;
$('resetBtn').addEventListener('click', () => {
  const btn = $('resetBtn');
  if (!resetArmed) {
    btn.classList.add('confirm');
    btn.textContent = T('Na pewno? Kliknij ponownie');
    resetArmed = setTimeout(() => {
      resetArmed = null;
      btn.classList.remove('confirm');
      btn.textContent = T('Przywróć domyślne');
    }, 4000);
    return;
  }
  clearTimeout(resetArmed);
  resetArmed = null;
  const keepLang = S.uiLang;
  chrome.storage.sync.clear(() => {
    chrome.storage.sync.set({ uiLang: keepLang }, () => { location.hash = 'reset-ok'; location.reload(); });
  });
});
$('resetCount').addEventListener('click', () => {
  chrome.storage.local.set({ clCount: 0 }, () => {
    $('resetMsg').textContent = T('Licznik wyzerowany ✓');
    $('resetMsg').className = 'msg ok';
  });
});
if (location.hash === '#reset-ok') {
  $('resetMsg').textContent = T('Przywrócono ustawienia domyślne ✓');
  $('resetMsg').className = 'msg ok';
}
if (location.hash === '#import-ok') ioMsg(T('Ustawienia wczytane ✓'), 'ok');
else if (location.hash === '#import') ioMsg(T('Kliknij „Importuj z pliku” i wybierz plik z ustawieniami.'), '');

// ===== Pełny panel: liczniki, zwijanie sekcji, wyszukiwarka =====
function sectionCount(sec) {
  if (sec.id === 'sec-except') return (S.exceptions || []).length;
  if (sec.id === 'sec-save' || sec.id === 'sec-test') return 0;
  let n = 0;
  sec.querySelectorAll('input[type=checkbox]').forEach((c) => { if (c.checked) n++; });
  return n;
}
function refreshBadges() {
  if (!isFull) return;
  document.querySelectorAll('.section').forEach((sec) => {
    const n = sectionCount(sec);
    const a = document.querySelector(`#nav a[data-id="${sec.id}"] .nbadge`);
    if (a) { a.textContent = n || ''; a.hidden = !n; }
    const hb = sec.querySelector(':scope > h2 .hbadge');
    if (hb) {
      hb.textContent = n ? (sec.id === 'sec-except' ? n + ' elem.' : n + ' wł.') : '';
      hb.hidden = !n;
    }
  });
}

if (isFull) {
  let collapsed = new Set();
  try { collapsed = new Set(JSON.parse(localStorage.getItem('cl-collapsed') || '[]')); } catch (_) {}
  const persist = () => { try { localStorage.setItem('cl-collapsed', JSON.stringify([...collapsed])); } catch (_) {} };
  document.querySelectorAll('.section').forEach((sec) => {
    const h2 = sec.querySelector(':scope > h2');
    const title = document.createElement('span');
    title.textContent = h2.textContent;
    h2.textContent = '';
    const hb = document.createElement('span');
    hb.className = 'hbadge';
    hb.hidden = true;
    const chev = document.createElement('span');
    chev.className = 'chev';
    chev.setAttribute('aria-hidden', 'true');
    chev.textContent = '›';
    h2.append(title, hb, chev);
    h2.title = 'Kliknij, żeby zwinąć lub rozwinąć';
    h2.setAttribute('role', 'button');
    h2.tabIndex = 0;
    if (collapsed.has(sec.id)) sec.classList.add('collapsed');
    const sync = () => h2.setAttribute('aria-expanded', String(!sec.classList.contains('collapsed') || sec.classList.contains('force-open')));
    const toggle = () => {
      if (document.body.classList.contains('single')) return;
      sec.classList.toggle('collapsed');
      if (sec.classList.contains('collapsed')) collapsed.add(sec.id); else collapsed.delete(sec.id);
      persist();
      sync();
    };
    h2.addEventListener('click', toggle);
    h2.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    sync();
  });

  document.querySelectorAll('#nav a').forEach((a) => {
    if (a.dataset.id === 'all') return;
    const b = document.createElement('span');
    b.className = 'nbadge';
    b.hidden = true;
    a.appendChild(b);
  });
  const tools = document.createElement('div');
  tools.className = 'nav-tools';
  const mk = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'link-btn'; b.textContent = txt; b.addEventListener('click', fn); return b; };
  tools.append(
    mk('Rozwiń wszystko', () => { document.querySelectorAll('.section').forEach((s) => s.classList.remove('collapsed')); collapsed.clear(); persist(); document.querySelectorAll('details.grp').forEach((d) => (d.open = true)); }),
    mk('Zwiń wszystko', () => { document.querySelectorAll('.section').forEach((s) => { s.classList.add('collapsed'); collapsed.add(s.id); }); persist(); })
  );
  $('nav').appendChild(tools);
  const hint = document.createElement('div');
  hint.className = 'nav-hint';
  hint.textContent = 'Liczba przy sekcji = ile opcji jest włączonych.';
  $('nav').appendChild(hint);

  // wyszukiwarka ustawień
  const ITEMS = 'label.row, .hero, .add-row, .btn-row, .reset-box, .test-box, details.grp, .ch-hint';
  const norm = (x) => (x || '').toLocaleLowerCase();
  $('search').addEventListener('input', () => {
    const q = norm($('search').value.trim());
    const words = q.split(/\s+/).filter(Boolean);
    document.body.classList.toggle('searching', !!q);
    document.querySelectorAll('.srch-hide').forEach((e) => e.classList.remove('srch-hide'));
    document.querySelectorAll('.srch-hit').forEach((e) => e.classList.remove('srch-hit'));
    if (!q) { if (window.__showTab) window.__showTab(window.__lastTab || 'all'); return; }
    document.body.classList.remove('single');
    const matches = (ctx) => words.every((w) => ctx.includes(w));
    let any = false;
    document.querySelectorAll('.section').forEach((sec) => {
      sec.hidden = false;
      const secTitle = norm(sec.querySelector('h2').textContent);
      let hits = 0;
      sec.querySelectorAll(ITEMS).forEach((it) => {
        if (it.parentElement.closest(ITEMS)) return; // tylko najbardziej zewnętrzne
        const ok = matches(secTitle + ' ' + norm(it.textContent));
        it.classList.toggle('srch-hide', !ok);
        if (ok) { hits++; if (it.matches('label.row')) it.classList.add('srch-hit'); if (it.tagName === 'DETAILS') it.open = true; }
      });
      sec.classList.toggle('srch-hide', !hits);
      if (hits) any = true;
    });
    $('noResults').hidden = any;
  });
  const nr = document.createElement('div');
  nr.id = 'noResults';
  nr.className = 'no-results';
  nr.hidden = true;
  nr.textContent = 'Nic nie znaleziono. Spróbuj innego słowa.';
  $('sections').prepend(nr);

  document.addEventListener('change', () => setTimeout(refreshBadges, 0));
  document.addEventListener('click', () => setTimeout(refreshBadges, 50));
  setTimeout(refreshBadges, 300);
}

// „Coś nie działa? Zgłoś problem” – formularz na GitHubie z wpisaną wersją, przeglądarką
// i (opcjonalnie) linkiem z pola testowego. Dane trafiają tylko do adresu strony, którą
// użytkownik sam otwiera i może przejrzeć przed wysłaniem.
(() => {
  const a = $('reportBug');
  if (!a) return;
  const ua = navigator.userAgentData;
  const brands = ua && ua.brands ? ua.brands.filter((b) => !/Not.?A.?Brand|Chromium/i.test(b.brand)) : [];
  const brand = brands.length ? brands.map((b) => b.brand + ' ' + b.version).join(', ') : '';
  const chromeVer = (navigator.userAgent.match(/Chrome\/([\d.]+)/) || [])[1] || '';
  const firefoxVer = (navigator.userAgent.match(/Firefox\/([\d.]+)/) || [])[1] || '';
  const os = (ua && ua.platform) || navigator.platform || '';
  const browser = [brand || (navigator.brave ? 'Brave' : ''), chromeVer && 'Chromium ' + chromeVer, firefoxVer && 'Firefox ' + firefoxVer, os].filter(Boolean).join(' / ');
  const build = () => {
    const p = new URLSearchParams({
      template: 'bug_report.yml',
      version: chrome.runtime.getManifest().version,
      browser
    });
    const link = $('testIn').value.trim();
    if (link && !/\s/.test(link) && link.length < 1500) p.set('url', link);
    a.href = 'https://github.com/Grayekk/clearlink/issues/new?' + p.toString();
  };
  build();
  a.addEventListener('mousedown', build);
  a.addEventListener('focus', build);
  a.addEventListener('click', build);
})();

// Status wersji w nagłówku („✓ Aktualna” / „● Nowa wersja”) + pasek z pobieraniem
(() => {
  const bar = $('updateBar');
  const btn = $('updCheck');
  const pill = $('updStatus');
  // w małym okienku brakuje miejsca w nagłówku: sam znaczek, pełny opis w dymku
  const compact = !document.body.classList.contains('full');
  const setPill = (cls, text, title) => {
    pill.className = 'upd-status ' + cls + (compact ? ' compact' : '');
    pill.textContent = compact ? '' : T(text);
    pill.title = T(title);
    pill.setAttribute('aria-label', T(title));
    pill.hidden = false;
  };
  const show = (r) => {
    const u = r && r.update;
    if (u) {
      $('updVer').textContent = 'v' + u.version;
      $('updZip').href = u.zip;
      $('updPage').href = u.page;
      bar.hidden = false;
      setPill('new', 'Nowa wersja', 'Dostępna nowa wersja');
      if (!compact) pill.textContent = T('Nowa wersja') + ' v' + u.version;
      pill.title = T('Dostępna nowa wersja') + ' v' + u.version;
    } else {
      bar.hidden = true;
      if (r && r.ok) setPill('ok', 'Aktualna', 'Masz najnowszą wersję – kliknij, aby sprawdzić ponownie');
      else setPill('err', 'Nie sprawdzono', 'Nie udało się sprawdzić – kliknij, aby spróbować ponownie');
    }
  };
  const check = (force) => new Promise((res) => {
    if (force) setPill('busy', 'Sprawdzam…', 'Sprawdzam…');
    chrome.runtime.sendMessage({ type: 'cl-check-update', force }, (r) => {
      void chrome.runtime.lastError;
      show(r);
      res(r);
    });
  });
  if (IS_FIREFOX) {
    // Firefox nie pozwala wtyczce otworzyć about:addons, a paczki nie podmienia się w folderze
    $('updExt').hidden = true;
    $('updHelp').textContent = T('Na stronie wydania pobierz plik dla Firefoksa (.xpi) i zainstaluj go w miejsce poprzedniej wersji.');
  }
  $('updExt').addEventListener('click', () => {
    chrome.tabs.create({ url: 'chrome://extensions/?id=' + chrome.runtime.id });
  });
  pill.addEventListener('click', () => {
    if (!bar.hidden) { bar.scrollIntoView({ block: 'nearest' }); return; }
    check(true);
  });
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = T('Sprawdzam…');
    const r = await check(true);
    btn.textContent = T(!(r && r.ok) ? 'Nie udało się sprawdzić' : r.update ? 'Jest nowa wersja' : 'Masz najnowszą wersję');
    setTimeout(() => { btn.textContent = T('Sprawdź aktualizacje'); btn.disabled = false; }, 2500);
  });
  check(false);
})();
