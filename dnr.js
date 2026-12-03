// Reguły paska adresu (declarativeNetRequest) budowane z rules.js i ustawień.
// Czysta funkcja – używana w tle (background.js) i w testach.
//
// Każda reguła:
//  - dotyczy tylko otwieranych stron (main_frame) z http(s),
//  - przekierowuje TYLKO gdy w adresie jest co najmniej jeden parametr z jej listy (regexFilter)
//    i usuwa dokładnie te parametry – po przekierowaniu reguła już nie pasuje, więc nie ma pętli,
//  - omija domeny z wyjątków oraz api.github.com.
(() => {
  'use strict';

  const RULES = globalThis.CL_RULES ||
    (typeof require === 'function' ? require('./rules.js') : null);
  if (!RULES) return;

  const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');

  // „amazon.*” → amazon.pl, amazon.de… (requestDomains nie zna symboli wieloznacznych)
  function expandDomains(domains) {
    const out = [];
    for (const d of domains || []) {
      if (d.endsWith('.*')) {
        const name = d.slice(0, -2);
        for (const t of RULES.TLDS[name] || ['com']) out.push(name + '.' + t);
      } else out.push(d);
    }
    return [...new Set(out)];
  }

  // dokładne nazwy (params + znane rozwinięcia prefiksów), bez chronionych przy regułach ogólnych
  function names(rule, skipProtected) {
    const prot = new Set(RULES.protectedParams);
    const list = [...(rule.params || []), ...(rule.known || [])];
    return [...new Set(list)].filter((n) => !(skipProtected && prot.has(n)));
  }

  // Przeglądarka ogranicza wyrażenie regularne do 2 KB pamięci po kompilacji, więc długą listę
  // dzielimy na kawałki: każda reguła pasuje po kilku nazwach, ale usuwa CAŁĄ listę parametrów.
  // Dopasowanie gwarantuje, że coś zostanie usunięte – przekierowanie nigdy nie wskazuje na ten sam adres.
  const CHUNK = 6;
  function paramRules(params, requestDomains, excluded, priority) {
    const out = [];
    for (let i = 0; i < params.length; i += CHUNK) {
      const part = params.slice(i, i + CHUNK);
      const condition = {
        regexFilter: '^https?://[^?#]*\\?(?:[^#]*&)?(?:' + part.map(esc).join('|') + ')=',
        isUrlFilterCaseSensitive: true,
        resourceTypes: ['main_frame'],
        excludedRequestDomains: excluded
      };
      if (requestDomains) condition.requestDomains = requestDomains;
      out.push({
        id: 0,
        priority,
        action: { type: 'redirect', redirect: { transform: { queryTransform: { removeParams: params } } } },
        condition
      });
    }
    return out;
  }

  function regexRule(id, regexFilter, regexSubstitution, requestDomains, excluded, priority) {
    return {
      id,
      priority,
      action: { type: 'redirect', redirect: { regexSubstitution } },
      condition: { regexFilter, requestDomains, excludedRequestDomains: excluded, resourceTypes: ['main_frame'] }
    };
  }

  function buildDnrRules(settings) {
    const s = Object.assign({ enabled: true, addressBar: true, referrals: true, amazonVariants: false, exceptions: [] }, settings || {});
    if (!s.enabled || !s.addressBar) return [];
    const excluded = [...new Set([...(RULES.neverTouch || []),
      ...(Array.isArray(s.exceptions) ? s.exceptions : []).map((d) => String(d).toLowerCase().replace(/^www\./, '')).filter(Boolean)])];
    const out = [];
    let id = 1;
    const push = (r) => { for (const x of [].concat(r || [])) { x.id = id++; out.push(x); } };

    // Amazon: najpierw ścieżka (wyższy priorytet), potem parametry w kolejnym przejściu
    const amazon = RULES.sites.find((r) => r.amazon);
    if (amazon) {
      const doms = expandDomains(amazon.domains);
      // /Nazwa-Produktu/dp/ASIN/… → /dp/ASIN
      push(regexRule(0, '^(https?://[^/?#]+)/[^/?#]+/(?:dp|gp/product)/([A-Za-z0-9]{10})[^?#]*(.*)$', '\\1/dp/\\2\\3', doms, excluded, 3));
      // /dp/ASIN/ref=… → /dp/ASIN
      push(regexRule(0, '^(https?://[^/?#]+)/dp/([A-Za-z0-9]{10})/[^?#]*(.*)$', '\\1/dp/\\2\\3', doms, excluded, 3));
      // /gp/product/ASIN… → /dp/ASIN
      push(regexRule(0, '^(https?://[^/?#]+)/gp/product/([A-Za-z0-9]{10})[^?#]*(.*)$', '\\1/dp/\\2\\3', doms, excluded, 3));
      // inne strony: usuń „/ref=…” ze ścieżki
      push(regexRule(0, '^(https?://[^/?#]+[^?#]*?)/ref=[^/?#]*(.*)$', '\\1\\2', doms, excluded, 2));
    }

    // ogólne – wszędzie
    push(paramRules(names(RULES.global, true), null, excluded, 1));
    if (s.referrals) push(paramRules(names(RULES.referral.global, true), null, excluded, 1));

    // per strona
    for (const site of RULES.sites) {
      const list = names(site, false);
      if (site.amazon && s.amazonVariants) list.push(...RULES.amazonVariants);
      push(paramRules(list, expandDomains(site.domains), excluded, 1));
    }
    if (s.referrals) {
      for (const site of RULES.referral.sites) push(paramRules(names(site, false), expandDomains(site.domains), excluded, 1));
    }
    return out;
  }

  const api = { buildDnrRules, expandDomains };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.CL_DNR = api;
})();
