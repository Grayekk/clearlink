// ClearLink w świecie strony (world: "MAIN").
// Przyciski „Udostępnij → Kopiuj link” zapisują do schowka przez navigator.clipboard, co NIE wywołuje
// zdarzenia copy – dlatego opakowujemy writeText() i write() (text/plain) i przepuszczamy tekst przez cleanText.
// Ustawienia przychodzą z content.js (świat izolowany) przez CustomEvent i aktualizują się na żywo.
(() => {
  'use strict';
  const C = window.ClearLink;
  // sprzątamy globalne nazwy, żeby strona ich nie widziała (funkcje mamy już w domknięciu)
  try { delete window.ClearLink; delete window.CL_RULES; } catch (_) {}
  if (!C || window.__clearlinkMain) return;
  Object.defineProperty(window, '__clearlinkMain', { value: true });

  let active = false; // do czasu otrzymania ustawień nic nie zmieniamy
  let S = {};
  window.addEventListener('clearlink:settings', (e) => {
    try {
      const d = JSON.parse(e.detail);
      active = !!d.active;
      S = d.settings || {};
    } catch (_) {}
  });
  window.dispatchEvent(new CustomEvent('clearlink:hello'));

  function clean(text) {
    if (!active || typeof text !== 'string' || !text) return text;
    try {
      const r = C.cleanTextDetailed(text, S);
      if (!r.count) return text;
      window.dispatchEvent(new CustomEvent('clearlink:cleaned', { detail: String(r.count) }));
      return r.text;
    } catch (_) {
      return text;
    }
  }

  const proto = window.Clipboard && window.Clipboard.prototype;
  if (!proto) return;

  const origWriteText = proto.writeText;
  if (typeof origWriteText === 'function') {
    const writeText = {
      writeText(data) {
        return origWriteText.call(this, typeof data === 'string' ? clean(data) : data);
      }
    }.writeText;
    Object.defineProperty(proto, 'writeText', { value: writeText, writable: true, configurable: true, enumerable: true });
  }

  const origWrite = proto.write;
  if (typeof origWrite === 'function' && typeof window.ClipboardItem === 'function') {
    const write = {
      write(items) {
        if (!active || !Array.isArray(items)) return origWrite.call(this, items);
        let out;
        try {
          out = items.map((it) => {
            if (!(it instanceof ClipboardItem) || !it.types.includes('text/plain')) return it;
            const data = {};
            for (const type of it.types) {
              data[type] = type === 'text/plain'
                ? it.getType(type).then((b) => b.text()).then((t) => new Blob([clean(t)], { type: 'text/plain' }))
                : it.getType(type);
            }
            return new ClipboardItem(data, it.presentationStyle ? { presentationStyle: it.presentationStyle } : undefined);
          });
        } catch (_) {
          return origWrite.call(this, items);
        }
        return origWrite.call(this, out);
      }
    }.write;
    Object.defineProperty(proto, 'write', { value: write, writable: true, configurable: true, enumerable: true });
  }
})();
