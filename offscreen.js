// Dokument offscreen: jedyne miejsce, z którego tło może zapisać tekst do schowka
// (polecenie „Kopiuj czysty link” z menu kontekstowego).
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== 'cl-offscreen-copy' || msg.target !== 'offscreen') return;
  const ta = document.getElementById('buf');
  ta.value = String(msg.text || '');
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
  ta.value = '';
  sendResponse({ ok });
});
