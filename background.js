// ClearLink – tło (service worker, a w Firefoksie strona tła): reguły paska adresu, menu „Kopiuj czysty link”, licznik,
// sprawdzanie aktualizacji (GitHub Releases) i samo-przeładowanie wtyczki wgranej z folderu.
// W Firefoksie te pliki wczytuje manifest (background.scripts) – patrz tools/build-firefox.js.
if (typeof importScripts === 'function') importScripts('rules.js', 'clean.js', 'dnr.js');

const IS_FIREFOX = chrome.runtime.getURL('').startsWith('moz-extension:');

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

const getSettings = () => chrome.storage.sync.get(DEFAULTS);

// ===== Pasek adresu: dynamiczne reguły declarativeNetRequest =====
let dnrQueue = Promise.resolve();
function rebuildDnr() {
  dnrQueue = dnrQueue.then(async () => {
    try {
      const s = await getSettings();
      let rules = CL_DNR.buildDnrRules(s);
      // na wszelki wypadek pomijamy wyrażenia, których przeglądarka nie obsłuży
      const ok = [];
      for (const r of rules) {
        if (r.condition.regexFilter && chrome.declarativeNetRequest.isRegexSupported) {
          const res = await chrome.declarativeNetRequest.isRegexSupported({
            regex: r.condition.regexFilter, isCaseSensitive: !!r.condition.isUrlFilterCaseSensitive
          });
          if (!res.isSupported) { console.warn('ClearLink: pominięto regułę', r.id, res.reason); continue; }
        }
        ok.push(r);
      }
      rules = ok;
      const old = await chrome.declarativeNetRequest.getDynamicRules();
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: old.map((r) => r.id),
        addRules: rules
      });
    } catch (e) {
      console.warn('ClearLink: nie udało się ustawić reguł paska adresu', e);
    }
  });
  return dnrQueue;
}

let rebuildTimer;
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  const keys = ['enabled', 'addressBar', 'referrals', 'amazonVariants', 'exceptions'];
  if (!keys.some((k) => k in changes)) return;
  clearTimeout(rebuildTimer);
  rebuildTimer = setTimeout(rebuildDnr, 150);
});

// ===== Licznik wyczyszczonych linków (tylko gdy coś się faktycznie zmieniło) =====
let countQueue = Promise.resolve();
function addCount(n) {
  n = Math.max(0, Math.min(50, Math.floor(Number(n) || 0)));
  if (!n) return countQueue;
  countQueue = countQueue.then(async () => {
    const { clCount = 0 } = await chrome.storage.local.get('clCount');
    await chrome.storage.local.set({ clCount: clCount + n });
  });
  return countQueue;
}
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'cl-cleaned') addCount(msg.n);
});

// ===== Menu kontekstowe „Kopiuj czysty link” =====
function setupMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'cl-copy-clean',
      title: chrome.i18n.getMessage('menuCopyClean') || 'Copy clean link',
      contexts: ['link', 'page']
    });
  });
}

// Zapis do schowka w tle wymaga dokumentu offscreen (service worker nie ma dostępu do schowka).
// Firefox nie zna offscreen, ale jego strona tła zapisuje do schowka sama (uprawnienie clipboardWrite).
async function copyFromBackground(text) {
  if (!chrome.offscreen) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const url = chrome.runtime.getURL('offscreen.html');
  const has = chrome.runtime.getContexts
    ? (await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'], documentUrls: [url] })).length > 0
    : false;
  if (!has) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: [chrome.offscreen.Reason.CLIPBOARD],
      justification: 'Zapis wyczyszczonego linku do schowka'
    });
  }
  const res = await chrome.runtime.sendMessage({ type: 'cl-offscreen-copy', target: 'offscreen', text });
  try { await chrome.offscreen.closeDocument(); } catch (_) {}
  return !!(res && res.ok);
}

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== 'cl-copy-clean') return;
  const raw = info.linkUrl || info.pageUrl || '';
  if (!raw) return;
  const s = await getSettings();
  // świadome polecenie użytkownika: czyścimy także przy wyłączonej wtyczce i na stronach z wyjątków
  const r = ClearLink.cleanUrlDetailed(raw, { ...s, enabled: true, exceptions: [] });
  const ok = await copyFromBackground(r.url).catch(() => false);
  if (ok && r.changed) addCount(1);
});

// ===== Sprawdzanie aktualizacji (GitHub Releases) =====
// Wtyczka wgrana z folderu nie aktualizuje się sama, więc raz na kilka godzin pytamy GitHuba
// o numer najnowszego wydania. Wysyłane jest tylko zwykłe zapytanie o publiczne dane repozytorium.
const RELEASES_API = 'https://api.github.com/repos/Grayekk/clearlink/releases/latest';
const UPDATE_EVERY = 12 * 60 * 60 * 1000;

function isNewer(remote, local) {
  const a = String(remote).replace(/^v/i, '').split('.').map(Number);
  const b = String(local).split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] || 0, y = b[i] || 0;
    if (Number.isNaN(x)) return false;
    if (x !== y) return x > y;
  }
  return false;
}

async function showUpdateBadge() {
  const { clUpdate } = await chrome.storage.local.get('clUpdate');
  const has = !!(clUpdate && isNewer(clUpdate.version, chrome.runtime.getManifest().version));
  await chrome.action.setBadgeText({ text: has ? 'NEW' : '' });
  if (has) await chrome.action.setBadgeBackgroundColor({ color: '#d42f26' });
  if (has && chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: '#ffffff' });
  await chrome.action.setTitle({ title: has ? 'ClearLink – dostępna wersja ' + clUpdate.version : 'ClearLink' });
}

async function checkUpdate(force) {
  const { clUpdateAt = 0 } = await chrome.storage.local.get('clUpdateAt');
  if (!force && Date.now() - clUpdateAt < UPDATE_EVERY) return showUpdateBadge();
  try {
    const r = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const rel = await r.json();
    // .zip jest dla Chromium; w Firefoksie prowadzimy na stronę wydania (kliknięcie .xpi od razu próbuje go zainstalować)
    const zip = !IS_FIREFOX && (rel.assets || []).find((a) => /\.zip$/i.test(a.name));
    await chrome.storage.local.set({
      clUpdateAt: Date.now(),
      clUpdateErr: false,
      clUpdate: {
        version: String(rel.tag_name || '').replace(/^v/i, ''),
        page: rel.html_url,
        zip: zip ? zip.browser_download_url : rel.html_url
      }
    });
  } catch (_) {
    // brak sieci / limit GitHuba – spróbujemy przy następnej okazji
    await chrome.storage.local.set({ clUpdateAt: Date.now() - UPDATE_EVERY + 60 * 60 * 1000, clUpdateErr: true });
  }
  return showUpdateBadge();
}

// ===== Samo-przeładowanie wtyczki wgranej z folderu =====
// Gdy w folderze wtyczki pojawi się inna wersja w manifest.json (rozpakowana nowa paczka, git pull,
// zmiany autora), wtyczka przeładowuje się sama – bez klikania ↻ na stronie rozszerzeń.
// Działa tylko dla wtyczek wgranych przez „Załaduj rozpakowane” (tylko one czytają pliki prosto z dysku).
async function reloadIfFolderChanged() {
  try {
    const self = await chrome.management.getSelf();
    if (self.installType !== 'development') return;
    const r = await fetch(chrome.runtime.getURL('manifest.json') + '?t=' + Date.now(), { cache: 'no-store' });
    const disk = await r.json();
    if (disk.version && disk.version !== chrome.runtime.getManifest().version) chrome.runtime.reload();
  } catch (_) {
    // plik w trakcie podmiany albo chwilowo nieczytelny – spróbujemy przy następnym sprawdzeniu
  }
}

function setupAlarms() {
  chrome.alarms.create('cl-update', { periodInMinutes: 6 * 60 });
  chrome.alarms.create('cl-selfreload', { periodInMinutes: 0.5 });
}
chrome.runtime.onInstalled.addListener(() => {
  setupAlarms();
  setupMenus();
  rebuildDnr();
  checkUpdate(true);
});
chrome.runtime.onStartup.addListener(() => {
  setupAlarms();
  rebuildDnr();
  checkUpdate(false);
  reloadIfFolderChanged();
});
chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === 'cl-update') checkUpdate(false);
  else if (a.name === 'cl-selfreload') reloadIfFolderChanged();
});
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'cl-check-update') return;
  reloadIfFolderChanged();
  checkUpdate(!!msg.force).then(async () => {
    const { clUpdate, clUpdateErr } = await chrome.storage.local.get(['clUpdate', 'clUpdateErr']);
    const has = !!(clUpdate && isNewer(clUpdate.version, chrome.runtime.getManifest().version));
    // ok = wiemy na pewno (ostatnie sprawdzenie się udało albo znamy już nowszą wersję)
    sendResponse({ ok: has || (!!clUpdate && !clUpdateErr), update: has ? clUpdate : null });
  });
  return true;
});
