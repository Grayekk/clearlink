// Jedna funkcja czyszcząca ClearLink – bez API przeglądarki.
// Ładowana w skryptach stron (ISOLATED i MAIN), w tle, w okienku i w testach (node --test).
//
//   cleanUrl(url, settings)  -> czysty adres (albo TEN SAM string, gdy nic do zmiany)
//   cleanText(text, settings) -> tekst z wyczyszczonymi wszystkimi adresami
//   cleanUrlDetailed / cleanTextDetailed -> to samo + co zostało usunięte (do okienka i licznika)
(() => {
  'use strict';

  const RULES = globalThis.CL_RULES ||
    (typeof require === 'function' ? require('./rules.js') : null);
  if (!RULES) return;

  const DEFAULTS = { enabled: true, referrals: true, amazonVariants: false, ytShorten: false, exceptions: [] };

  // ---------- domeny ----------
  function domainRe(pattern) {
    const p = String(pattern).toLowerCase().replace(/^\*?\.+/, '');
    if (p.endsWith('.*')) {
      const name = p.slice(0, -2).replace(/[.\\]/g, '\\$&');
      return new RegExp('(^|\\.)' + name + '\\.(?:com?\\.)?[a-z]{2,3}$');
    }
    return new RegExp('(^|\\.)' + p.replace(/[.\\]/g, '\\$&') + '$');
  }
  const reCache = new Map();
  function hostMatches(host, domains) {
    for (const d of domains || []) {
      let re = reCache.get(d);
      if (!re) { re = domainRe(d); reCache.set(d, re); }
      if (re.test(host)) return true;
    }
    return false;
  }

  // ---------- przygotowanie reguł ----------
  const low = (a) => (a || []).map((x) => String(x).toLowerCase());
  const prep = (r) => ({ ...r, P: new Set(low(r.params)), X: low(r.prefixes) });
  const GLOBAL = prep(RULES.global);
  const SITES = RULES.sites.map(prep);
  const REF_GLOBAL = prep(RULES.referral.global);
  const REF_SITES = RULES.referral.sites.map(prep);
  const PROTECTED = new Set(low(RULES.protectedParams));
  const VARIANTS = new Set(low(RULES.amazonVariants));
  const REDIRECTS = RULES.redirects.map((r) => ({ ...r, re: new RegExp(r.path || '') }));

  const inRule = (r, name) => r.P.has(name) || r.X.some((x) => name.startsWith(x));

  function normSettings(s) {
    const o = Object.assign({}, DEFAULTS, s || {});
    o.exceptions = Array.isArray(o.exceptions) ? o.exceptions.map(normDomain).filter(Boolean) : [];
    return o;
  }
  function normDomain(d) {
    let x = String(d || '').trim().toLowerCase();
    x = x.replace(/^[a-z]+:\/\//, '').replace(/[/?#:].*$/, '').replace(/^\*?\.+/, '').replace(/^www\./, '');
    return /^[a-z0-9.-]+\.[a-z0-9-]+$/.test(x) ? x : '';
  }

  function safeDecode(s) {
    try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (_) { return s; }
  }

  // Czy usunąć parametr `name` (już zdekodowany, małymi literami)? ctx = reguły pasujące do hosta.
  function removalReason(name, ctx) {
    const s = ctx.s;
    if (ctx.sites.some((r) => inRule(r, name))) return 'site';
    if (s.amazonVariants && VARIANTS.has(name) && ctx.sites.some((r) => r.amazon)) return 'site';
    if (s.referrals && ctx.refSites.some((r) => inRule(r, name))) return 'referral';
    if (PROTECTED.has(name)) return null;
    if (inRule(GLOBAL, name)) return 'global';
    if (s.referrals && inRule(REF_GLOBAL, name)) return 'referral';
    return null;
  }

  const SCHEME_RE = /^https?:\/\//i;
  const BARE_RE = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i;

  function unchanged(input) {
    return { url: input, changed: false, removed: [], unwrapped: null, pathChanged: false };
  }

  function cleanUrlDetailed(input, settings, _depth) {
    if (typeof input !== 'string' || !input) return unchanged(input);
    const s = normSettings(settings);
    if (s.enabled === false) return unchanged(input);
    const depth = _depth || 0;

    let noScheme = false;
    if (!SCHEME_RE.test(input)) {
      if (!BARE_RE.test(input)) return unchanged(input); // mailto:, javascript:, blob:, względne…
      noScheme = true;
    }
    let u;
    try { u = new URL(noScheme ? 'https://' + input : input); } catch (_) { return unchanged(input); }
    const host = u.hostname.toLowerCase();
    if (!host || hostMatches(host, RULES.neverTouch)) return unchanged(input);
    if (s.exceptions.length && hostMatches(host, s.exceptions)) return unchanged(input);

    // 4. przekierowania: l.facebook.com/l.php?u=…, google.*/url?q=… itd.
    if (depth < 3) {
      for (const r of REDIRECTS) {
        if (!hostMatches(host, r.domains) || !r.re.test(u.pathname)) continue;
        for (const p of r.params) {
          const target = u.searchParams.get(p);
          if (target && SCHEME_RE.test(target)) {
            let ok = true;
            try { new URL(target); } catch (_) { ok = false; }
            if (!ok) continue;
            const inner = cleanUrlDetailed(target, s, depth + 1);
            return { url: inner.url, changed: true, removed: inner.removed, unwrapped: target, pathChanged: inner.pathChanged };
          }
        }
      }
    }

    // podział surowego tekstu (zachowujemy kodowanie, kolejność i fragment #…)
    const hashAt = input.indexOf('#');
    const beforeHash = hashAt >= 0 ? input.slice(0, hashAt) : input;
    const frag = hashAt >= 0 ? input.slice(hashAt) : '';
    const qAt = beforeHash.indexOf('?');
    const base = qAt >= 0 ? beforeHash.slice(0, qAt) : beforeHash;
    const query = qAt >= 0 ? beforeHash.slice(qAt + 1) : null;
    const m = base.match(/^((?:https?:\/\/)?[^/]*)(.*)$/i);
    const hostPart = m[1];
    let path = m[2];
    const origPath = path;

    const ctx = {
      s,
      sites: SITES.filter((r) => hostMatches(host, r.domains)),
      refSites: REF_SITES.filter((r) => hostMatches(host, r.domains))
    };
    const isAmazon = ctx.sites.some((r) => r.amazon);
    if (isAmazon) {
      const pm = path.match(/\/(?:dp|gp\/product|gp\/aw\/d|exec\/obidos\/asin)\/([A-Z0-9]{10})(?=\/|$)/i);
      if (pm) path = '/dp/' + pm[1];
      else if (/\/ref=/i.test(path)) path = path.replace(/\/ref=[^/]*/gi, '') || '/';
    }

    const removed = [];
    let kept = [];
    if (query !== null) {
      for (const piece of query.split('&')) {
        if (piece === '') continue;
        const eq = piece.indexOf('=');
        const name = safeDecode(eq >= 0 ? piece.slice(0, eq) : piece).toLowerCase();
        if (removalReason(name, ctx)) removed.push(safeDecode(eq >= 0 ? piece.slice(0, eq) : piece));
        else kept.push(piece);
      }
    }

    let outHost = hostPart;
    // opcja: youtube.com/watch?v=ID → youtu.be/ID (czas t zostaje)
    if (s.ytShorten && /^(?:www\.|m\.)?youtube\.com$/.test(host) && /^\/watch\/?$/.test(path)) {
      const vPiece = kept.find((p) => /^v=[\w-]{11}$/.test(p));
      if (vPiece) {
        const scheme = (hostPart.match(/^https?:\/\//i) || [''])[0];
        outHost = scheme + 'youtu.be';
        path = '/' + vPiece.slice(2);
        kept = kept.filter((p) => p !== vPiece);
      }
    }

    if (!removed.length && path === origPath && outHost === hostPart) return unchanged(input);
    const out = outHost + path + (kept.length ? '?' + kept.join('&') : '') + frag;
    if (out === input) return unchanged(input);
    return { url: out, changed: true, removed, unwrapped: null, pathChanged: path !== origPath || outHost !== hostPart };
  }

  function cleanUrl(url, settings) {
    return cleanUrlDetailed(url, settings).url;
  }

  // Adresy w zwykłym tekście: z http(s)://, z www. albo „domena.pl/ścieżka?parametry”.
  const URL_IN_TEXT = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+|\b(?:[a-z0-9-]+\.)+[a-z]{2,}\/[^\s<>"'`]*\?[^\s<>"'`]+/gi;

  function trimTrailing(u) {
    let tail = '';
    for (;;) {
      const last = u.slice(-1);
      if (/[.,;:!?'"]/.test(last)) { tail = last + tail; u = u.slice(0, -1); continue; }
      const pairs = { ')': '(', ']': '[', '}': '{' };
      if (pairs[last]) {
        const open = (u.match(new RegExp('\\' + pairs[last], 'g')) || []).length;
        const close = (u.match(new RegExp('\\' + last, 'g')) || []).length;
        if (close > open) { tail = last + tail; u = u.slice(0, -1); continue; }
      }
      return [u, tail];
    }
  }

  function cleanTextDetailed(text, settings) {
    if (typeof text !== 'string' || !text) return { text, count: 0 };
    const s = normSettings(settings);
    if (s.enabled === false) return { text, count: 0 };
    let count = 0;
    const out = text.replace(URL_IN_TEXT, (match) => {
      const [u, tail] = trimTrailing(match);
      const r = cleanUrlDetailed(u, s);
      if (!r.changed) return match;
      count++;
      return r.url + tail;
    });
    return { text: count ? out : text, count };
  }

  function cleanText(text, settings) {
    return cleanTextDetailed(text, settings).text;
  }

  const api = { cleanUrl, cleanText, cleanUrlDetailed, cleanTextDetailed, hostMatches, normDomain, DEFAULTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.ClearLink = api;
})();
