# Lista zmian

Wszystkie ważniejsze zmiany w ClearLink. Format oparty na [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/).

> **Jak dopisywać:** zmiany zapisuj w sekcji **[Nieopublikowane]**. Przy wydaniu zmień jej nagłówek na `## [X.Y] – RRRR-MM-DD`
> (taki sam numer jak `"version"` w `manifest.json`) i dodaj nad nią nową, pustą sekcję **[Nieopublikowane]**.
> Opis z tej sekcji trafi automatycznie do wydania na GitHubie.
>
> Kategorie: **Dodano** · **Zmieniono** · **Naprawiono** (w tym „strona zmieniła linki”) · **Usunięto**.

## [Nieopublikowane]

## [1.2] – 2026-12-22

### Dodano
- **Firefox (128 i nowsze):** ClearLink działa też w Firefoksie, ze wszystkimi funkcjami. Do wydania dołączana jest osobna paczka `clearlink-firefox-vX.Y.xpi`.

## [1.1] – 2026-12-03

### Naprawiono
- **Amazon:** linki ze strony głównej i z reklam sponsorowanych zostawały z `ie=UTF8`, `sloctc` i `sp_csd`. Teraz te parametry znikają, razem z `spLa`, `sp_cr`, `dchild`, `qsid`, `sres`, `cv_ct_cx`, `aaxitk`, `hsa_cr_id` i `pd_rd_plhdr`.

## [1.0] – 2026-12-03

Pierwsza wersja.

### Dodano
- **Czyszczenie przy kopiowaniu (Ctrl+C / „Kopiuj”)** – linki w zaznaczonym tekście trafiają do schowka bez parametrów śledzących (także w wersji HTML, np. przy wklejaniu do Worda).
- **Przyciski „Udostępnij → Kopiuj link”** – YouTube, Spotify, Instagram, TikTok i inne strony, które same wpisują link do schowka, dostają czystą wersję.
- **Prawy przycisk → „Kopiuj adres linku”** daje od razu czysty adres.
- **Pasek adresu** – otwierane strony tracą `utm_*`, `fbclid`, `gclid` i podobne; linki Amazona skracają się do `/dp/ASIN`.
- **Menu „Kopiuj czysty link”** na każdym linku i na stronie.
- **Reguły:** ogólne (utm_*, fbclid, gclid, msclkid, igshid, mc_cid, _hsenc…) oraz dla YouTube, Spotify, Instagrama, TikToka, X/Twittera, Facebooka, Reddita, Amazona, AliExpress, Allegro, eBaya i LinkedIna.
- **Rozwijanie przekierowań** – l.facebook.com, lm.facebook.com, l.instagram.com, google.*/url, youtube.com/redirect, out.reddit.com.
- **Usuwanie reflinków** (domyślnie włączone, z osobnym przełącznikiem) – tag= na Amazonie, aff_* na AliExpress, kody partnerskie eBaya i inne.
- Opcje: usuwanie wariantów Amazona (`th`, `psc`), skracanie `youtube.com/watch?v=` do `youtu.be`.
- **Okienko:** duży przełącznik, licznik wyczyszczonych linków, „Wyłącz na tej stronie”, test linku z podświetleniem usuniętych parametrów.
- **Pełny panel ustawień** z wyszukiwarką i zwijanymi sekcjami, lista wyjątków, eksport/import do pliku, przywracanie domyślnych.
- **9 języków**: polski, angielski, niemiecki, hiszpański, francuski, portugalski, włoski, ukraiński, rosyjski.
- **Aktualizacje jak w TubeControl:** status wersji w nagłówku, znaczek **NEW** na ikonie, pasek „Dostępna nowa wersja” z przyciskiem *Pobierz* oraz samo-przeładowanie po rozpakowaniu nowej paczki.
- **„Coś nie działa? Zgłoś problem”** – formularz na GitHubie z wpisaną wersją, przeglądarką i linkiem z pola testowego.
- Testy funkcji czyszczącej (`node --test`).

[Nieopublikowane]: https://github.com/Grayekk/clearlink/compare/v1.2...HEAD
[1.2]: https://github.com/Grayekk/clearlink/compare/v1.1...v1.2
[1.1]: https://github.com/Grayekk/clearlink/compare/v1.0...v1.1
[1.0]: https://github.com/Grayekk/clearlink/releases/tag/v1.0
