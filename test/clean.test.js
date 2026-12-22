// Testy funkcji czyszczącej ClearLink. Uruchom: node --test
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanUrl, cleanText, cleanUrlDetailed, cleanTextDetailed } = require('../clean.js');
const { buildDnrRules } = require('../dnr.js');
const { firefoxManifest } = require('../tools/build-firefox.js');

const eq = (input, expected, settings) => assert.equal(cleanUrl(input, settings), expected);
const same = (input, settings) => assert.equal(cleanUrl(input, settings), input);

// ---------- przykłady z opisu projektu ----------
test('YouTube youtu.be: usuwa si', () => eq('https://youtu.be/dQw4w9WgXcQ?si=Ab3xYz', 'https://youtu.be/dQw4w9WgXcQ'));
test('Spotify: usuwa si', () => eq('https://open.spotify.com/track/ID?si=abc', 'https://open.spotify.com/track/ID'));
test('Instagram: usuwa igsh, zostawia ukośnik', () => eq('https://www.instagram.com/reel/C1abc/?igsh=MWx0', 'https://www.instagram.com/reel/C1abc/'));
test('sklep: usuwa utm_* i fbclid', () => eq('https://sklep.pl/produkt?utm_source=fb&utm_medium=cpc&fbclid=IwAR', 'https://sklep.pl/produkt'));
test('Amazon z wyszukiwania: skraca do /dp/ASIN i usuwa śledzenie oraz tag', () =>
  eq('https://www.amazon.pl/Nazwa-Produktu/dp/B0CB6Y5Q8W/ref=sr_1_3?crid=X&keywords=Y&qid=1&sprefix=Z&sr=8-3&tag=ktos-21',
     'https://www.amazon.pl/dp/B0CB6Y5Q8W'));
test('Facebook l.php: rozwija przekierowanie i czyści cel', () =>
  eq('https://l.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2F%3Futm_source%3Dfb&h=AT0', 'https://example.com/'));
test('adres bez http(s)://', () => eq('youtu.be/dQw4w9WgXcQ?si=Ab3xYz', 'youtu.be/dQw4w9WgXcQ'));

// ---------- reguły per strona ----------
test('YouTube: usuwa pp, feature, ab_channel; zostawia v, t, list, index', () =>
  eq('https://www.youtube.com/watch?v=dQw4w9WgXcQ&pp=ygU&t=42s&feature=share&list=PL1&index=3&ab_channel=Rick',
     'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&list=PL1&index=3'));
test('YouTube: start zostaje', () => same('https://www.youtube.com/embed/dQw4w9WgXcQ?start=30'));
test('Spotify: usuwa context i nd', () => eq('https://open.spotify.com/album/X?si=1&context=spotify%3Aalbum&nd=1', 'https://open.spotify.com/album/X'));
test('Instagram: usuwa igshid', () => eq('https://www.instagram.com/p/ABC/?igshid=xyz', 'https://www.instagram.com/p/ABC/'));
test('TikTok: usuwa _t, _r, is_from_webapp, sender_device i share_*', () =>
  eq('https://www.tiktok.com/@user/video/123?_t=8x&_r=1&is_from_webapp=1&sender_device=pc&share_app_id=1233&share_item_id=9',
     'https://www.tiktok.com/@user/video/123'));
test('X: usuwa s i t', () => eq('https://x.com/user/status/1?s=20&t=abcDEF', 'https://x.com/user/status/1'));
test('Twitter: usuwa s i t', () => eq('https://twitter.com/user/status/1?s=46&t=xyz', 'https://twitter.com/user/status/1'));
test('Facebook: usuwa mibextid, rdid, share_url', () =>
  eq('https://www.facebook.com/share/p/abc/?mibextid=WC7FNe&rdid=1&share_url=x', 'https://www.facebook.com/share/p/abc/'));
test('Reddit: usuwa share_id, zostawia context', () =>
  eq('https://www.reddit.com/r/x/comments/1/t/?share_id=abc&context=3', 'https://www.reddit.com/r/x/comments/1/t/?context=3'));
test('Amazon: /gp/product/ASIN → /dp/ASIN', () => eq('https://www.amazon.de/gp/product/B0CB6Y5Q8W/ref=ppx_yo', 'https://www.amazon.de/dp/B0CB6Y5Q8W'));
test('Amazon: usuwa pd_rd_* i pf_rd_*', () =>
  eq('https://www.amazon.co.uk/dp/B0CB6Y5Q8W?pd_rd_w=a&pf_rd_p=b&pd_rd_r=c&content-id=d', 'https://www.amazon.co.uk/dp/B0CB6Y5Q8W'));
test('Amazon: /ref= w ścieżce wyszukiwania znika, k zostaje', () =>
  eq('https://www.amazon.com/s/ref=nb_sb_noss?k=kabel&crid=1', 'https://www.amazon.com/s?k=kabel'));
test('Amazon: th i psc domyślnie zostają', () =>
  eq('https://www.amazon.pl/dp/B0CB6Y5Q8W?th=1&psc=1&qid=5', 'https://www.amazon.pl/dp/B0CB6Y5Q8W?th=1&psc=1'));
test('Amazon ze strony głównej / sponsorowany: ie, sloctc, sp_csd znikają, psc domyślnie zostaje', () => {
  const u = 'https://www.amazon.pl/dp/B0CXPLHNVF?ie=UTF8&sloctc=1&sp_csd=d2lkZ2V0TmFtZT1zcF9ob21lcGFnZV9ibGVuZGVk&psc=1';
  eq(u, 'https://www.amazon.pl/dp/B0CXPLHNVF?psc=1');
  eq(u, 'https://www.amazon.pl/dp/B0CXPLHNVF', { amazonVariants: true });
});
test('Amazon: dchild, qsid, sres, spLa', () =>
  eq('https://www.amazon.de/dp/B0CXPLHNVF?dchild=1&qsid=1&sres=2&spLa=abc', 'https://www.amazon.de/dp/B0CXPLHNVF'));
test('Amazon: s (sortowanie wyszukiwania) zostaje', () =>
  eq('https://www.amazon.pl/s?k=kabel&s=price-asc-rank&ie=UTF8', 'https://www.amazon.pl/s?k=kabel&s=price-asc-rank'));
test('Amazon: th i psc znikają przy włączonej opcji', () =>
  eq('https://www.amazon.pl/dp/B0CB6Y5Q8W?th=1&psc=1', 'https://www.amazon.pl/dp/B0CB6Y5Q8W', { amazonVariants: true }));
test('AliExpress: usuwa spm, scm, algo_*, pdp_*', () =>
  eq('https://pl.aliexpress.com/item/100.html?spm=a2g0o&scm=1007&algo_pvid=x&pdp_npi=4&gatewayAdapt=glo2pol', 'https://pl.aliexpress.com/item/100.html'));
test('Allegro: usuwa reco_id, sid, bi_*', () =>
  eq('https://allegro.pl/oferta/tv-123?reco_id=a&sid=b&bi_s=c&bi_m=d', 'https://allegro.pl/oferta/tv-123'));
test('eBay: usuwa _trkparms, _trksid, hash, amdata', () =>
  eq('https://www.ebay.com/itm/123?_trkparms=a&_trksid=p1&hash=item1&amdata=x', 'https://www.ebay.com/itm/123'));
test('LinkedIn: usuwa trk, trackingId, lipi', () =>
  eq('https://www.linkedin.com/posts/x?trk=public_post&trackingId=abc&lipi=1', 'https://www.linkedin.com/posts/x'));
test('reguła strony nie działa na innych domenach (si na zwykłej stronie zostaje)', () =>
  same('https://example.com/page?si=1&s=2&t=3'));

// ---------- ogólne ----------
test('ogólne: gclid, msclkid, mc_cid, _hsenc, srsltid', () =>
  eq('https://example.com/a?gclid=1&msclkid=2&mc_cid=3&mc_eid=4&_hsenc=5&_hsmi=6&srsltid=7', 'https://example.com/a'));
test('ogólne: dowolny utm_*', () => eq('https://example.com/?utm_whatever=1&x=2', 'https://example.com/?x=2'));
test('ogólne: wielkość liter bez znaczenia', () => eq('https://example.com/?UTM_SOURCE=a&FBCLID=b', 'https://example.com/'));
test('zakodowana nazwa parametru też jest rozpoznana', () => eq('https://example.com/?utm%5Fsource=a&ok=1', 'https://example.com/?ok=1'));

// ---------- parametry, które MUSZĄ zostać ----------
test('zostają: q, page, sort, p na wyszukiwarce', () => same('https://example.com/search?q=kot&page=2&sort=new&p=3'));
test('zostają: token, code, state (logowanie OAuth)', () =>
  eq('https://example.com/callback?code=abc&state=xyz&token=t&utm_source=mail', 'https://example.com/callback?code=abc&state=xyz&token=t'));
test('zostają: key, signature, auth, id', () => same('https://cdn.example.com/f?id=7&key=k&signature=s&auth=a'));
test('kolejność pozostałych parametrów zachowana', () =>
  eq('https://example.com/?b=2&utm_source=x&a=1&fbclid=y&c=3', 'https://example.com/?b=2&a=1&c=3'));
test('kodowanie pozostałych wartości bez zmian', () =>
  eq('https://example.com/?q=a%20b+c&utm_medium=x', 'https://example.com/?q=a%20b+c'));

// ---------- reflinki ----------
test('reflinki (domyślnie włączone): Amazon tag, linkCode, ascsubtag', () =>
  eq('https://www.amazon.com/dp/B0CB6Y5Q8W?tag=abc-20&linkCode=ll1&ascsubtag=x&linkId=1', 'https://www.amazon.com/dp/B0CB6Y5Q8W'));
test('reflinki wyłączone: tag na Amazonie zostaje', () =>
  eq('https://www.amazon.com/dp/B0CB6Y5Q8W?tag=abc-20&qid=1', 'https://www.amazon.com/dp/B0CB6Y5Q8W?tag=abc-20', { referrals: false }));
test('reflinki: ogólne aff_id i affiliate', () => eq('https://shop.example/x?aff_id=9&affiliate=me&color=red', 'https://shop.example/x?color=red'));
test('reflinki wyłączone: aff_id zostaje', () => same('https://shop.example/x?aff_id=9', { referrals: false }));
test('reflinki: AliExpress aff_*', () =>
  eq('https://www.aliexpress.com/item/1.html?aff_fcid=a&aff_platform=b&sk=c', 'https://www.aliexpress.com/item/1.html?sk=c'));
test('ref usuwany tylko na domenach z reflinkami', () => {
  eq('https://www.binance.com/register?ref=ABC123', 'https://www.binance.com/register');
  same('https://github.com/user/repo/blob/x?ref=main');
});

// ---------- przekierowania ----------
test('Google /url?q=', () =>
  eq('https://www.google.com/url?sa=t&q=https%3A%2F%2Fexample.org%2Fa%3Fgclid%3D1%26x%3D2&ved=0', 'https://example.org/a?x=2'));
test('Google /url?url= (inna domena krajowa)', () =>
  eq('https://www.google.pl/url?url=https%3A%2F%2Fexample.org%2F&usg=x', 'https://example.org/'));
test('YouTube /redirect?q=', () =>
  eq('https://www.youtube.com/redirect?event=video_description&q=https%3A%2F%2Fexample.com%2F%3Futm_campaign%3Dyt&v=x', 'https://example.com/'));
test('l.instagram.com/?u=', () => eq('https://l.instagram.com/?u=https%3A%2F%2Fshop.example%2Fp%3Figshid%3Dx&e=AT', 'https://shop.example/p'));
test('lm.facebook.com', () => eq('https://lm.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2Fx', 'https://example.com/x'));
test('out.reddit.com', () => eq('https://out.reddit.com/t3_abc?url=https%3A%2F%2Fexample.com%2Fy%3Futm_source%3Dreddit&token=z', 'https://example.com/y'));
test('t.co zostaje bez zmian', () => same('https://t.co/AbCdEf123'));
test('przekierowanie z celem nie-http zostaje', () => same('https://www.google.com/url?q=javascript%3Aalert(1)'));

// ---------- fragmenty, „?” i linki bez zmian ----------
test('fragment #… zostaje', () => eq('https://example.com/a?utm_source=x#sekcja', 'https://example.com/a#sekcja'));
test('fragment z parametrami w środku nie jest ruszany', () => same('https://example.com/app#/view?utm_source=x'));
test('gdy nic nie zostało, znika „?”', () => eq('https://example.com/?fbclid=1', 'https://example.com/'));
test('czysty link – ten sam string (===)', () => {
  const u = 'https://example.com/a?b=1';
  assert.equal(cleanUrl(u), u);
  assert.equal(cleanUrlDetailed(u).changed, false);
});
test('nieznany parametr zostaje', () => same('https://example.com/?foo=bar&baz'));

// ---------- niepoprawne adresy ----------
test('niepoprawne URL-e i inne schematy wracają bez zmian', () => {
  for (const u of ['', 'nie link', 'http://', 'https://exa mple.com/?utm_source=1', 'mailto:a@b.pl?subject=utm_source',
                   'javascript:void(0)', 'blob:https://x.com/1', '/relative?utm_source=1']) {
    assert.equal(cleanUrl(u), u, u);
  }
  assert.equal(cleanUrl(null), null);
  assert.equal(cleanUrl(undefined), undefined);
});

// ---------- ustawienia ----------
test('wyjątki: domena z listy nie jest czyszczona (także subdomeny)', () => {
  same('https://shop.example.com/?utm_source=x', { exceptions: ['example.com'] });
  eq('https://other.com/?utm_source=x', 'https://other.com/', { exceptions: ['example.com'] });
});
test('wyłączona wtyczka nic nie zmienia', () => same('https://example.com/?utm_source=x', { enabled: false }));
test('api.github.com nigdy nie jest ruszane', () => same('https://api.github.com/repos/Grayekk/clearlink/releases/latest?utm_source=x'));
test('skracanie YouTube (opcja): watch?v= → youtu.be z zachowaniem t', () => {
  eq('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&si=x', 'https://youtu.be/dQw4w9WgXcQ?t=42s', { ytShorten: true });
  eq('https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=x', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
});
test('cleanUrlDetailed podaje usunięte parametry', () => {
  const r = cleanUrlDetailed('https://example.com/?a=1&utm_source=x&fbclid=y');
  assert.deepEqual(r.removed, ['utm_source', 'fbclid']);
  assert.equal(r.changed, true);
});

// ---------- tekst z wieloma linkami ----------
test('cleanText: kilka linków w tekście, interpunkcja zostaje', () => {
  const input = 'Zobacz https://youtu.be/dQw4w9WgXcQ?si=Ab3, a tu (https://sklep.pl/x?utm_source=fb). Czysty: https://example.com/a?b=1.';
  const expected = 'Zobacz https://youtu.be/dQw4w9WgXcQ, a tu (https://sklep.pl/x). Czysty: https://example.com/a?b=1.';
  assert.equal(cleanText(input), expected);
  assert.equal(cleanTextDetailed(input).count, 2);
});
test('cleanText: tekst bez linków – ten sam string', () => {
  const s = 'Zwykły tekst bez adresów, utm_source=x.';
  assert.equal(cleanText(s), s);
});
test('cleanText: www. i adres bez schematu', () =>
  assert.equal(cleanText('www.example.com/a?fbclid=1 i open.spotify.com/track/X?si=y'), 'www.example.com/a i open.spotify.com/track/X'));
test('cleanText: przekierowanie Facebooka w tekście', () =>
  assert.equal(cleanText('Link: https://l.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2Fp&h=AT0\nkoniec'), 'Link: https://example.com/p\nkoniec'));

// ---------- reguły paska adresu (declarativeNetRequest) ----------
function simulate(rule, url) {
  const c = rule.condition;
  const re = new RegExp(c.regexFilter, c.isUrlFilterCaseSensitive ? '' : 'i');
  if (!re.test(url)) return null;
  if (rule.action.redirect.regexSubstitution) {
    return url.replace(re, rule.action.redirect.regexSubstitution.replace(/\\(\d)/g, '$$$1'));
  }
  const u = new URL(url);
  for (const p of rule.action.redirect.transform.queryTransform.removeParams) u.searchParams.delete(p);
  return u.toString();
}
test('DNR: reguły poprawne, unikalne id, tylko main_frame, wyjątki i api.github.com wykluczone', () => {
  const rules = buildDnrRules({ exceptions: ['example.org'] });
  assert.ok(rules.length > 10);
  assert.equal(new Set(rules.map((r) => r.id)).size, rules.length);
  for (const r of rules) {
    assert.deepEqual(r.condition.resourceTypes, ['main_frame']);
    assert.ok(r.condition.excludedRequestDomains.includes('api.github.com'));
    assert.ok(r.condition.excludedRequestDomains.includes('example.org'));
    assert.ok(/^\^\(?https\?:\/\//.test(r.condition.regexFilter), r.condition.regexFilter); // tylko http(s), nigdy strony rozszerzenia
    new RegExp(r.condition.regexFilter); // musi się kompilować
  }
});
test('DNR: wyłączony pasek adresu = brak reguł', () => {
  assert.equal(buildDnrRules({ addressBar: false }).length, 0);
  assert.equal(buildDnrRules({ enabled: false }).length, 0);
});
test('DNR: po przekierowaniu reguła już nie pasuje (brak pętli)', () => {
  const rules = buildDnrRules({});
  const urls = [
    'https://www.amazon.pl/Nazwa/dp/B0CB6Y5Q8W/ref=sr_1_3?crid=X&qid=1&tag=a-21',
    'https://www.amazon.de/gp/product/B0CB6Y5Q8W?pd_rd_w=1',
    'https://www.amazon.com/s/ref=nb_sb_noss?k=kabel',
    'https://sklep.pl/produkt?utm_source=fb&utm_medium=cpc&fbclid=IwAR&x=1',
    'https://youtu.be/dQw4w9WgXcQ?si=Ab3xYz'
  ];
  for (let url of urls) {
    for (let hop = 0; hop < 10; hop++) {
      const r = rules.filter((x) => {
        const d = x.condition.requestDomains;
        const host = new URL(url).hostname;
        return (!d || d.some((dd) => host === dd || host.endsWith('.' + dd))) && simulate(x, url) !== null;
      }).sort((a, b) => b.priority - a.priority)[0];
      if (!r) break;
      const next = simulate(r, url);
      assert.notEqual(next, url, 'przekierowanie w miejscu (pętla): ' + url);
      url = next;
      assert.ok(hop < 9, 'za dużo przekierowań');
    }
    assert.ok(!/utm_|fbclid|crid|qid|tag=|ref=|si=|pd_rd/.test(url), 'zostały śmieci: ' + url);
  }
});
test('DNR: chronione parametry nie trafiają do reguł ogólnych', () => {
  const rules = buildDnrRules({});
  const general = rules.filter((r) => !r.condition.requestDomains);
  for (const r of general) {
    const names = r.action.redirect.transform.queryTransform.removeParams;
    for (const p of ['v', 't', 'q', 'list', 'page', 'token', 'code', 'id']) assert.ok(!names.includes(p), p);
  }
});

// ---------- wersja dla Firefoksa ----------
test('Firefox: manifest ma stronę tła i ID, bez rzeczy tylko dla Chromium', () => {
  const chromeManifest = require('../manifest.json');
  const m = firefoxManifest(chromeManifest);
  assert.equal(m.version, chromeManifest.version);
  assert.equal(m.background.service_worker, undefined);
  assert.equal(m.background.scripts.at(-1), 'background.js');
  assert.ok(m.permissions.includes('clipboardWrite') && !m.permissions.includes('offscreen'));
  assert.ok(m.browser_specific_settings.gecko.id);
  // manifest dla Chromium zostaje nietknięty
  assert.equal(chromeManifest.background.service_worker, 'background.js');
  assert.ok(chromeManifest.permissions.includes('offscreen'));
});
test('Firefox: strona tła wczytuje te same pliki co service worker', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../background.js'), 'utf8');
  const imported = src.match(/importScripts\(([^)]*)\)/)[1].match(/[\w.-]+\.js/g);
  assert.deepEqual(firefoxManifest(require('../manifest.json')).background.scripts, [...imported, 'background.js']);
});
