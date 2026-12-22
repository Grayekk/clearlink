<div align="center">

<img src="icons/icon128.png" width="96" alt="ClearLink">

# ClearLink

**Kopiujesz link – do schowka trafia czysta wersja.**

Bez `?si=`, `utm_source`, `fbclid`, reflinków i długich ogonów Amazona. Przy Ctrl+C, z przycisków „Udostępnij”, z prawego przycisku i w pasku adresu.

[![Wersja](https://img.shields.io/github/v/release/Grayekk/clearlink?label=wersja&color=2ecc71)](https://github.com/Grayekk/clearlink/releases/latest)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4)
![Przeglądarki](https://img.shields.io/badge/Brave%20%7C%20Chrome%20%7C%20Edge%20%7C%20Firefox-obsługiwane-2ea44f)
![Języki](https://img.shields.io/badge/języki-9-blueviolet)

[**⬇️ Pobierz najnowszą wersję**](https://github.com/Grayekk/clearlink/releases/latest) · [Instalacja](#-instalacja) · [Lista zmian](CHANGELOG.md) · [Zgłoś problem](https://github.com/Grayekk/clearlink/issues/new?template=bug_report.yml)

<br>

<!-- TODO: zrzut okienka – docs/screenshots/popup-pl.png -->
<img src="docs/screenshots/popup-pl.png" width="300" alt="Okienko wtyczki ClearLink">

</div>

---

## 🔗 Przed i po

| Skopiowany link | Trafia do schowka |
|---|---|
| `youtu.be/dQw4w9WgXcQ?si=Ab3xYz` | `youtu.be/dQw4w9WgXcQ` |
| `open.spotify.com/track/ID?si=abc` | `open.spotify.com/track/ID` |
| `instagram.com/reel/C1abc/?igsh=MWx0` | `instagram.com/reel/C1abc/` |
| `sklep.pl/produkt?utm_source=fb&utm_medium=cpc&fbclid=IwAR` | `sklep.pl/produkt` |
| `amazon.pl/Nazwa-Produktu/dp/B0CB6Y5Q8W/ref=sr_1_3?crid=X&keywords=Y&qid=1&sprefix=Z&sr=8-3&tag=ktos-21` | `amazon.pl/dp/B0CB6Y5Q8W` |
| `l.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2F%3Futm_source%3Dfb&h=AT0` | `example.com/` |
| `youtube.com/watch?v=dQw4w9WgXcQ&t=42s&pp=ygU` | `youtube.com/watch?v=dQw4w9WgXcQ&t=42s` |

Parametry potrzebne do działania strony **zawsze zostają**: `v`, `t`, `list` na YouTube, `q`, `page`, `sort` w wyszukiwarkach, `token`, `code`, `state`, `key`, `id` przy logowaniu i plikach. ClearLink usuwa tylko to, co jest na liście znanych śmieci – nieznany parametr zostaje.

---

## ✨ Funkcje

### 📋 Gdzie czyści
- **Kopiowanie zaznaczonego tekstu** (Ctrl+C, „Kopiuj”) – wszystkie linki w zaznaczeniu, także w wersji HTML (np. przy wklejaniu do Worda czy maila).
- **Przyciski „Udostępnij → Kopiuj link”** na YouTube, Spotify, Instagramie, TikToku i innych stronach, które same wpisują link do schowka.
- **Prawy przycisk → „Kopiuj adres linku”** – daje od razu czysty adres.
- **Pasek adresu** – otwierana strona od razu traci `?utm_source=…` i podobne, linki Amazona skracają się do `/dp/ASIN`.
- **„Kopiuj czysty link”** w menu prawego przycisku – na każdym linku i na stronie.

### 🧹 Co usuwa
- **Wszędzie:** `utm_*`, `fbclid`, `gclid`, `gclsrc`, `dclid`, `gbraid`, `wbraid`, `msclkid`, `yclid`, `twclid`, `ttclid`, `igshid`, `igsh`, `mc_cid`, `mc_eid`, `_hsenc`, `_hsmi`, `mkt_tok`, `srsltid` i inne.
- **Na konkretnych stronach:** YouTube, Spotify, Instagram, TikTok, X/Twitter, Facebook, Reddit, Amazon (wszystkie kraje), AliExpress, Allegro, eBay, LinkedIn.
- **Przekierowania:** z `l.facebook.com`, `l.instagram.com`, `google.*/url`, `youtube.com/redirect` i `out.reddit.com` wyciąga prawdziwy adres – i też go czyści.
- **Reflinki** (osobny przełącznik, domyślnie włączony): `tag=` na Amazonie, `aff_*` na AliExpress, kody partnerskie eBaya, ogólne `aff_id`, `affiliate`… Uwaga: polecający nie dostanie wtedy prowizji od Twojego zakupu.
- Opcje: usuwanie wybranego wariantu na Amazonie (`th`, `psc` – domyślnie zostają) i skracanie `youtube.com/watch?v=…` do `youtu.be/…` (z zachowaniem czasu `t`).

### ⚙️ Okienko i ustawienia
- Duży przełącznik, licznik **„Wyczyszczono X linków”** (liczy tylko linki, które faktycznie się zmieniły) i **„Wyłącz na tej stronie”**.
- **Test linku** – wklej link i zobacz czystą wersję z przekreślonymi usuniętymi parametrami.
- **Pełny panel ustawień** z wyszukiwarką i zwijanymi sekcjami, **lista wyjątków** (domeny), **eksport / import** do pliku i **przywracanie domyślnych**.
- **9 języków**: polski, angielski, niemiecki, hiszpański, francuski, portugalski, włoski, ukraiński, rosyjski.

### 🔄 Aktualizacje i zgłoszenia
- **Status wersji w nagłówku** – zielone **✓** albo czerwona kropka, gdy na GitHubie jest nowsza wersja (wtedy też **NEW** na ikonie).
- **Pasek „Dostępna nowa wersja”** z przyciskami *Pobierz*, *Co nowego* i *Strona rozszerzeń*.
- **Samo-przeładowanie** – po rozpakowaniu nowej paczki do folderu wtyczka przeładuje się sama w ciągu pół minuty.
- **„Coś nie działa? Zgłoś problem”** – formularz na GitHubie z wpisaną wersją wtyczki, przeglądarki i linkiem z pola testowego.

---

## 📸 Jak to wygląda

<!-- TODO: zrzuty ekranu do zrobienia ręcznie i zapisania w docs/screenshots/ -->

<table align="center">
  <tr>
    <td align="center"><img src="docs/screenshots/popup-pl.png" width="300" alt="Okienko wtyczki"></td>
    <td align="center"><img src="docs/screenshots/test-pl.png" width="300" alt="Test linku z podświetleniem usuniętych parametrów"></td>
  </tr>
  <tr>
    <td align="center"><sub>Okienko wtyczki</sub></td>
    <td align="center"><sub>Test linku – usunięte parametry są przekreślone</sub></td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/settings-pl.png" width="820" alt="Pełny panel ustawień"></p>

---

## 📦 Instalacja

### Brave, Chrome, Edge

1. Pobierz najnowszy plik **`clearlink-vX.Y.zip`** z zakładki [**Releases**](https://github.com/Grayekk/clearlink/releases/latest) i rozpakuj go do folderu.
2. Otwórz stronę rozszerzeń:
   - Brave: `brave://extensions`
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. Włącz **Tryb programisty** (prawy górny róg).
4. Kliknij **Załaduj rozpakowane** i wskaż rozpakowany folder.
5. Gotowe – przypnij ikonę ClearLink na pasku i skopiuj dowolny link.

> 💡 Możesz też sklonować repozytorium (`git clone https://github.com/Grayekk/clearlink.git`) i załadować folder bezpośrednio.
> Karty otwarte przed instalacją trzeba raz odświeżyć (F5), żeby czyszczenie przy kopiowaniu zaczęło na nich działać.

### Firefox (128 lub nowszy)

Firefox instaluje na stałe tylko wtyczki **podpisane przez Mozillę**. Paczka `clearlink-firefox-vX.Y.xpi` z [**Releases**](https://github.com/Grayekk/clearlink/releases/latest) nie jest podpisana, więc są dwie drogi:

**Na próbę (do zamknięcia przeglądarki):**
1. Pobierz plik `.xpi` (prawy przycisk → „Zapisz element docelowy jako…”; zwykłe kliknięcie od razu próbuje go zainstalować i kończy się błędem).
2. Otwórz `about:debugging#/runtime/this-firefox` i kliknij **Tymczasowo wczytaj dodatek…**
3. Wskaż pobrany plik. Po ponownym uruchomieniu Firefoksa trzeba to powtórzyć.

**Na stałe:** podpisz paczkę na darmowym koncie na [addons.mozilla.org](https://addons.mozilla.org/developers/addon/submit/distribution) – wybierz **On your own**, wyślij plik `.xpi`, a potem pobierz podpisaną wersję i otwórz ją w Firefoksie. ID wtyczki jest przypisane do konta autora, więc własna kopia wymaga zmiany `id` w [`tools/build-firefox.js`](tools/build-firefox.js).

### Aktualizacja
Dotyczy Brave, Chrome i Edge. W Firefoksie pobierz ze strony wydania nowy plik `.xpi` i zainstaluj go tak samo jak poprzedni.

1. Gdy wyjdzie nowa wersja, na ikonie pojawi się **NEW**, a w okienku pasek z przyciskiem **Pobierz**.
2. Rozpakuj pobraną paczkę **do tego samego folderu** i podmień pliki.
3. To wszystko – wtyczka zauważy nowe pliki i **przeładuje się sama** w ciągu pół minuty. Ustawienia zostają zachowane.

> W pełni automatyczna aktualizacja (bez pobierania) jest możliwa tylko dla wtyczek ze sklepu Chrome Web Store.

---

## 🐞 Coś przestało działać?

Strony co jakiś czas zmieniają swoje linki – czasem pojawi się nowy śmieć, a czasem reguła usunie za dużo. Wklej problematyczny link w pole **„Test linku”**, a potem kliknij **„Coś nie działa? Zgłoś problem”** na dole okienka – otworzy się [formularz zgłoszenia](https://github.com/Grayekk/clearlink/issues/new?template=bug_report.yml) z wpisaną wersją wtyczki, przeglądarki i tym linkiem. Brakuje reguły dla jakiejś strony? [Zaproponuj ją](https://github.com/Grayekk/clearlink/issues/new?template=feature_request.yml).

Do czasu poprawki możesz dodać stronę do **wyjątków** (albo kliknąć **„Wyłącz na tej stronie”**). Co się zmieniło w kolejnych wersjach – zobacz [**CHANGELOG.md**](CHANGELOG.md).

---

## 🔒 Prywatność

- Wtyczka **nie zbiera żadnych danych** i niczego nie wysyła. Linki są czyszczone lokalnie, w Twojej przeglądarce.
- Jedyne połączenie z internetem to pytanie GitHuba o numer najnowszej wersji (`api.github.com`, mniej więcej co 6–12 godzin) – nie jest przy tym wysyłane nic o Tobie ani o odwiedzanych stronach.
- Ustawienia i licznik trzymane są w pamięci przeglądarki (`chrome.storage`).
- **Po co dostęp do wszystkich stron (`<all_urls>`)?** Linki kopiujesz na dowolnej stronie, więc skrypt czyszczący musi na niej działać (zdarzenie kopiowania, przyciski „Udostępnij”, prawy przycisk), a reguły paska adresu muszą móc przekierować na czysty adres. Wtyczka nie wysyła ani nie zapisuje treści stron ani historii – zagląda tylko w to, co właśnie kopiujesz.
- Uprawnienia: `storage` (ustawienia), `alarms` (okresowe sprawdzanie wersji i samo-przeładowanie), `declarativeNetRequestWithHostAccess` (pasek adresu), `contextMenus` (menu „Kopiuj czysty link”), `offscreen` (zapis do schowka z tego menu; w Firefoksie zamiast niego `clipboardWrite`).

---

## ⚠️ Ograniczenia

- **Strony przeglądarki i sklep z rozszerzeniami** (`chrome://`, `brave://`, `edge://`, `about:`, Chrome Web Store, addons.mozilla.org) – przeglądarka nie pozwala tam działać żadnej wtyczce.
- **Linki skopiowane poza przeglądarką** (w aplikacji Discorda, Spotify, w systemie) – ClearLink ich nie widzi. Wklej taki link w pole „Test linku” i skopiuj czystą wersję.
- **`t.co` i inne skracacze** – prawdziwy adres zna tylko ich serwer, a ClearLink nie łączy się z siecią, więc zostają bez zmian.
- Pasek adresu nie rozwija przekierowań (np. `l.facebook.com`) – robi to kopiowanie i menu „Kopiuj czysty link”.

---

## ➕ Jak dodać regułę

Wszystkie reguły są w jednym pliku [`rules.js`](rules.js):

1. Dopisz stronę do listy `sites` (śledzenie) albo `referral.sites` (reflinki):
   ```js
   { id: 'sklep', name: 'Sklep', domains: ['sklep.example.com'], params: ['track', 'src'], prefixes: ['cmp_'] }
   ```
   `domains` obejmuje też subdomeny, a `nazwa.*` – każdą końcówkę kraju (`amazon.*`). Parametry z `prefixes` dopisz też w `known`, żeby działały w pasku adresu.
2. Dopisz przypadek w [`test/clean.test.js`](test/clean.test.js) i uruchom `node --test`.
3. Podbij `"version"` w `manifest.json`, dopisz zmianę w `CHANGELOG.md` i wyślij (`aktualizuj.bat`).

---

## 🗂️ Struktura projektu

| Plik | Rola |
|---|---|
| `manifest.json` | Opis wtyczki (Manifest V3) |
| `rules.js` | Wszystkie reguły czyszczenia (łatwe do dopisywania) |
| `clean.js` | Funkcja czyszcząca `cleanUrl` / `cleanText` – bez API przeglądarki, wspólna dla stron, tła, okienka i testów |
| `dnr.js` | Reguły paska adresu (declarativeNetRequest) budowane z `rules.js` i ustawień |
| `content.js` | Na stronie: kopiowanie, prawy przycisk, most ustawień do `main.js` |
| `main.js` | W świecie strony: przyciski „Udostępnij → Kopiuj link” (`navigator.clipboard`) |
| `background.js` | Tło (service worker, w Firefoksie strona tła): reguły paska adresu, menu „Kopiuj czysty link”, licznik, sprawdzanie aktualizacji, samo-przeładowanie |
| `offscreen.html` / `offscreen.js` | Zapis do schowka z menu kontekstowego (tylko Chromium) |
| `popup.html` / `popup.js` / `styles.css` | Okienko i pełny panel ustawień |
| `i18n.js`, `_locales/` | Tłumaczenia |
| `tools/build-firefox.js` | Składa wersję dla Firefoksa w `dist/firefox` |
| `test/` | Testy (`node --test`) |
| `CHANGELOG.md` | Lista zmian w kolejnych wersjach |
| `docs/` | Zrzuty ekranu do tego opisu |
| `.github/` | Automatyczne wydania (Actions) i szablony zgłoszeń |

---

## 🚀 Dla autora: publikowanie zmian

Po wprowadzeniu poprawek uruchom testy (`node --test`), a potem kliknij dwukrotnie **`aktualizuj.bat`** – skrypt pokaże zmienione pliki, zapyta o krótki opis i wyśle wszystko na GitHub.

Gdy dodatkowo podbijesz `"version"` w `manifest.json`, GitHub Actions **samo uruchomi testy i utworzy nowe wydanie** z gotowymi paczkami: `.zip` (Brave, Chrome, Edge) i `.xpi` (Firefox).
Opis wydania jest brany z sekcji o tym numerze w [`CHANGELOG.md`](CHANGELOG.md) – dopisuj tam zmiany na bieżąco w sekcji „Nieopublikowane”.

Wtyczka wgrana z tego folderu **przeładuje się u Ciebie sama** w ciągu pół minuty od zmiany `"version"` – nie trzeba klikać ↻. Drobne poprawki bez zmiany wersji nadal wymagają ↻.

**Firefox:** uruchom `node tools/build-firefox.js`, a potem w `about:debugging` wczytaj `dist/firefox/manifest.json`. Po każdej zmianie w kodzie zbuduj wersję ponownie.

---

<details>
<summary><b>🇬🇧 In English</b></summary>

<br>

**ClearLink** is a lightweight extension for Brave, Chrome, Edge and Firefox 128+ (Manifest V3): when you copy a link, a clean version lands in your clipboard – no `?si=`, `utm_*`, `fbclid`, referral codes or long Amazon tails. The interface is available in 9 languages, including English – pick it at the bottom of the popup.

**Where it cleans:** Ctrl+C / Copy (plain text and HTML), “Share → Copy link” buttons (YouTube, Spotify, Instagram, TikTok…), right-click → “Copy link address”, the address bar, and a “Copy clean link” context-menu item. It unwraps Facebook, Instagram, Google, YouTube and Reddit redirects. Parameters sites need (`v`, `t`, `list`, `q`, `page`, `token`, `code`…) always stay – only known junk is removed.

**Install:** download `clearlink-vX.Y.zip` from [Releases](https://github.com/Grayekk/clearlink/releases/latest), unzip it, open `brave://extensions` / `chrome://extensions` / `edge://extensions`, turn on **Developer mode** and click **Load unpacked**. **Firefox:** save `clearlink-firefox-vX.Y.xpi`, open `about:debugging#/runtime/this-firefox` and click **Load Temporary Add-on…** (it stays until you close Firefox; a permanent install requires a package signed by Mozilla).

**Update (Brave, Chrome, Edge):** when the icon shows **NEW**, click **Download** in the popup and unzip the package into the same folder – the extension reloads itself within half a minute.

**Privacy:** links are cleaned locally; nothing is collected or sent. The only network request is a version check on GitHub every few hours. `<all_urls>` is needed because you copy links on any site.

**Limits:** browser pages and the Chrome Web Store, links copied outside the browser, and `t.co` short links (only Twitter's server knows the target).

**Something broken?** Paste the link into **“Test a link”** and click **“Something broken? Report a problem”** in the popup, or [open an issue](https://github.com/Grayekk/clearlink/issues/new?template=bug_report.yml) – English is fine.

</details>

---

<div align="center">

ClearLink nie jest powiązany z żadnym z wymienionych serwisów. Licencja [MIT](LICENSE). Rodzeństwo wtyczki [TubeControl](https://github.com/Grayekk/tubecontrol).

</div>
