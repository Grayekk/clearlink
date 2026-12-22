// Składa wersję ClearLink dla Firefoksa w folderze dist/firefox.
// Uruchom: node tools/build-firefox.js
//
// Kod jest wspólny dla wszystkich przeglądarek – różni się tylko manifest:
//  - tło: Firefox nie ma service workerów wtyczek, używa zwykłej strony tła (background.scripts),
//  - schowek: zamiast dokumentu offscreen wystarcza uprawnienie clipboardWrite,
//  - Firefox wymaga stałego ID wtyczki i deklaracji o zbieranych danych.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist', 'firefox');
const CHROME_ONLY = ['offscreen.html', 'offscreen.js'];

function firefoxManifest(chromeManifest) {
  const m = structuredClone(chromeManifest);
  m.background = { scripts: ['rules.js', 'clean.js', 'dnr.js', 'background.js'] };
  m.permissions = m.permissions.map((p) => (p === 'offscreen' ? 'clipboardWrite' : p));
  delete m.options_page;
  m.options_ui = { page: 'popup.html?view=full', open_in_tab: true };
  m.browser_specific_settings = {
    gecko: {
      // nie zmieniać: po ID Firefox rozpoznaje wtyczkę przy aktualizacji
      id: 'clearlink@grayekk.github.io',
      // 128 = pierwsza wersja ze skryptami w świecie strony (world: "MAIN")
      strict_min_version: '128.0',
      data_collection_permissions: { required: ['none'] }
    }
  };
  return m;
}

function build() {
  const manifest = firefoxManifest(JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')));
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(ROOT)) {
    if (/\.(js|html|css)$/.test(f) && !CHROME_ONLY.includes(f)) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
  }
  for (const d of ['icons', '_locales']) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log('ClearLink v' + manifest.version + ' dla Firefoksa: ' + OUT);
}

module.exports = { firefoxManifest };
if (require.main === module) build();
