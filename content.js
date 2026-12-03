// ClearLink na stronie (świat izolowany rozszerzenia):
//  1) Ctrl+C / „Kopiuj” – linki w zaznaczeniu trafiają do schowka wyczyszczone,
//  2) prawy przycisk na linku – podmieniamy href, więc „Kopiuj adres linku” daje czysty adres,
//  3) most ustawień do main.js (świat strony), który pilnuje przycisków „Udostępnij → Kopiuj link”.
(() => {
  'use strict';
  const C = globalThis.ClearLink;
  if (!C || window.__clearlinkIsolated) return;
  window.__clearlinkIsolated = true;

  const DEFAULTS = {
    enabled: true, copyClean: true, shareClean: true, addressBar: true, pageLinks: true,
    referrals: true, amazonVariants: false, ytShorten: false, exceptions: []
  };
  let S = { ...DEFAULTS };
  let excluded = false;

  function computeExcluded() {
    const host = (location.hostname || '').toLowerCase();
    const ex = (S.exceptions || []).map(C.normDomain).filter(Boolean);
    excluded = !S.enabled || (!!host && ex.length > 0 && C.hostMatches(host, ex));
  }

  function report(n) {
    if (!n) return;
    try { chrome.runtime.sendMessage({ type: 'cl-cleaned', n }, () => void chrome.runtime.lastError); } catch (_) {
      // wtyczka przeładowana – ta karta wymaga odświeżenia
    }
  }

  // ===== most do main.js (CustomEvent; przekazujemy tylko to, czego potrzebuje czyszczenie) =====
  function pushToMain() {
    const detail = JSON.stringify({
      active: !excluded && !!S.shareClean,
      settings: { referrals: S.referrals, amazonVariants: S.amazonVariants, ytShorten: S.ytShorten, exceptions: S.exceptions }
    });
    window.dispatchEvent(new CustomEvent('clearlink:settings', { detail }));
  }
  window.addEventListener('clearlink:hello', pushToMain);
  window.addEventListener('clearlink:cleaned', (e) => {
    const n = Math.min(20, Math.max(0, parseInt(e.detail, 10) || 0));
    report(n);
  });

  function load() {
    chrome.storage.sync.get(DEFAULTS, (s) => {
      S = s;
      computeExcluded();
      pushToMain();
    });
  }
  load();
  chrome.storage.onChanged.addListener((_c, area) => { if (area === 'sync') load(); });

  // ===== 1) Kopiowanie zaznaczenia =====
  function selectedText() {
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'TEXTAREA' || (ae.tagName === 'INPUT' && /^(text|url|search|)$/i.test(ae.type || '')))) {
      try { return { text: ae.value.slice(ae.selectionStart, ae.selectionEnd), html: null }; } catch (_) { return { text: '', html: null }; }
    }
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return { text: '', html: null };
    const box = document.createElement('div');
    for (let i = 0; i < sel.rangeCount; i++) box.appendChild(sel.getRangeAt(i).cloneContents());
    return { text: sel.toString(), html: box };
  }

  // czyści linki i tekst w skopiowanym fragmencie HTML; zwraca liczbę zmienionych adresów
  function cleanHtml(box) {
    let n = 0;
    box.querySelectorAll('a[href]').forEach((a) => {
      const href = a.href;
      if (typeof href !== 'string' || !/^https?:/i.test(href)) return;
      const r = C.cleanUrlDetailed(href, S);
      if (r.changed) { a.setAttribute('href', r.url); n++; }
    });
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    let t;
    while ((t = w.nextNode())) {
      const r = C.cleanTextDetailed(t.nodeValue, S);
      if (r.count) { t.nodeValue = r.text; n += r.count; }
    }
    return n;
  }

  function onCopyLate(e) {
    if (!S.copyClean || excluded || !e.clipboardData) return;
    try {
      let text, html = null, htmlStr = null;
      if (e.defaultPrevented) {
        // strona sama ustawiła zawartość schowka – czyścimy to, co wpisała
        text = e.clipboardData.getData('text/plain');
        htmlStr = e.clipboardData.getData('text/html') || null;
        // DOMParser tworzy dokument „martwy” – nic z tego HTML-a się nie wykona ani nie załaduje
        if (htmlStr) html = new DOMParser().parseFromString(htmlStr, 'text/html').body;
      } else {
        ({ text, html } = selectedText());
      }
      if (!text) return;
      const r = C.cleanTextDetailed(text, S);
      const hn = html ? cleanHtml(html) : 0;
      if (!r.count && !hn) return;
      e.clipboardData.setData('text/plain', r.text);
      if (html) e.clipboardData.setData('text/html', html.innerHTML);
      e.preventDefault();
      report(Math.max(r.count, hn));
    } catch (_) { /* w razie błędu zostaje zwykłe kopiowanie */ }
  }
  // Nasz właściwy handler dopinamy w trakcie zdarzenia, żeby zadziałał PO handlerach strony.
  window.addEventListener('copy', () => {
    if (!S.copyClean || excluded) return;
    window.addEventListener('copy', onCopyLate, { once: true });
  }, true);

  // ===== 2) Prawy przycisk na linku → czysty href =====
  function swapHref(e) {
    if (!S.pageLinks || excluded) return;
    if (e.type === 'mousedown' && e.button !== 2) return;
    const path = e.composedPath ? e.composedPath() : [e.target];
    const a = path.find((n) => n && n.tagName && n.tagName.toUpperCase() === 'A' && typeof n.href === 'string' && n.href);
    if (!a) return;
    const href = a.href;
    if (!/^https?:/i.test(href)) return; // javascript:, mailto:, blob: itp. zostają w spokoju
    const r = C.cleanUrlDetailed(href, S);
    if (!r.changed) return;
    a.setAttribute('href', r.url);
    report(1);
  }
  window.addEventListener('mousedown', swapHref, true);
  window.addEventListener('contextmenu', swapHref, true);
})();
