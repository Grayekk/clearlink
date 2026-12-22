// Tłumaczenia interfejsu ClearLink. Kluczem jest tekst polski (język źródłowy).
// Wszystko, co pojawia się w okienku – także później (listy, komunikaty) – tłumaczy się samo.
// Kolejność tłumaczeń w tablicach: en, de, es, fr, pt, it, uk, ru.
(() => {
  'use strict';
  const LANGS = ['pl', 'en', 'de', 'es', 'fr', 'pt', 'it', 'uk', 'ru'];
  const NAMES = { pl: 'Polski', en: 'English', de: 'Deutsch', es: 'Español', fr: 'Français',
                  pt: 'Português', it: 'Italiano', uk: 'Українська', ru: 'Русский' };
  const LOCALES = { pl: 'pl-PL', en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR',
                    pt: 'pt-BR', it: 'it-IT', uk: 'uk-UA', ru: 'ru-RU' };
  const TARGETS = ['en', 'de', 'es', 'fr', 'pt', 'it', 'uk', 'ru'];

  const SRC = {
    'Szukaj ustawienia… (np. amazon, reflinki, schowek)': ['Search settings… (e.g. amazon, referral, clipboard)', 'Einstellung suchen… (z. B. amazon, Empfehlung, Zwischenablage)', 'Buscar ajuste… (p. ej. amazon, referidos, portapapeles)', 'Rechercher un réglage… (ex. amazon, parrainage, presse-papiers)', 'Buscar configuração… (ex.: amazon, indicação, área de transferência)', 'Cerca impostazione… (es. amazon, referral, appunti)', 'Шукати налаштування… (напр. amazon, реферальні, буфер)', 'Искать настройку… (напр. amazon, рефералы, буфер)'],
    'Szukaj ustawienia': ['Search settings', 'Einstellung suchen', 'Buscar ajuste', 'Rechercher un réglage', 'Buscar configuração', 'Cerca impostazione', 'Шукати налаштування', 'Искать настройку'],
    'Zapisano ✓': ['Saved ✓', 'Gespeichert ✓', 'Guardado ✓', 'Enregistré ✓', 'Salvo ✓', 'Salvato ✓', 'Збережено ✓', 'Сохранено ✓'],
    'Otwiera wszystkie ustawienia wtyczki w nowej karcie przeglądarki': ['Opens all extension settings in a new browser tab', 'Öffnet alle Einstellungen der Erweiterung in einem neuen Tab', 'Abre todos los ajustes de la extensión en una pestaña nueva', 'Ouvre tous les réglages de l’extension dans un nouvel onglet', 'Abre todas as configurações da extensão em uma nova aba', 'Apre tutte le impostazioni dell’estensione in una nuova scheda', 'Відкриває всі налаштування розширення в новій вкладці', 'Открывает все настройки расширения в новой вкладке'],
    'Pełne ustawienia': ['All settings', 'Alle Einstellungen', 'Todos los ajustes', 'Tous les réglages', 'Todas as configurações', 'Tutte le impostazioni', 'Усі налаштування', 'Все настройки'],
    'Dostępna nowa wersja': ['New version available', 'Neue Version verfügbar', 'Nueva versión disponible', 'Nouvelle version disponible', 'Nova versão disponível', 'Nuova versione disponibile', 'Доступна нова версія', 'Доступна новая версия'],
    'Pobierz': ['Download', 'Herunterladen', 'Descargar', 'Télécharger', 'Baixar', 'Scarica', 'Завантажити', 'Скачать'],
    'Co nowego': ["What's new", 'Neuigkeiten', 'Novedades', 'Nouveautés', 'Novidades', 'Novità', 'Що нового', 'Что нового'],
    'Strona rozszerzeń': ['Extensions page', 'Erweiterungsseite', 'Página de extensiones', 'Page des extensions', 'Página de extensões', 'Pagina estensioni', 'Сторінка розширень', 'Страница расширений'],
    'Na stronie wydania pobierz plik dla Firefoksa (.xpi) i zainstaluj go w miejsce poprzedniej wersji.': ['On the release page, download the Firefox file (.xpi) and install it over the previous version.', 'Lade auf der Release-Seite die Datei für Firefox (.xpi) herunter und installiere sie über die vorherige Version.', 'En la página de la versión, descarga el archivo para Firefox (.xpi) e instálalo sobre la versión anterior.', 'Sur la page de la version, téléchargez le fichier pour Firefox (.xpi) et installez-le par-dessus la version précédente.', 'Na página da versão, baixe o arquivo para Firefox (.xpi) e instale-o por cima da versão anterior.', 'Nella pagina della versione scarica il file per Firefox (.xpi) e installalo sopra la versione precedente.', 'На сторінці випуску завантажте файл для Firefox (.xpi) і встановіть його поверх попередньої версії.', 'На странице выпуска скачайте файл для Firefox (.xpi) и установите его поверх предыдущей версии.'],
    'Rozpakuj paczkę do folderu, z którego wgrana jest wtyczka (podmień pliki). Wtyczka przeładuje się sama w ciągu pół minuty, a ustawienia zostaną zachowane.': [
      'Unzip the package into the folder the extension is loaded from (replace the files). The extension reloads itself within half a minute and your settings are kept.',
      'Entpacke das Paket in den Ordner, aus dem die Erweiterung geladen ist (Dateien ersetzen). Die Erweiterung lädt sich innerhalb einer halben Minute selbst neu, deine Einstellungen bleiben erhalten.',
      'Descomprime el paquete en la carpeta desde la que se cargó la extensión (reemplaza los archivos). La extensión se recargará sola en medio minuto y los ajustes se conservarán.',
      'Décompressez le paquet dans le dossier d’où l’extension est chargée (remplacez les fichiers). L’extension se recharge seule en une demi-minute et vos réglages sont conservés.',
      'Descompacte o pacote na pasta de onde a extensão foi carregada (substitua os arquivos). A extensão se recarrega sozinha em meio minuto e as configurações são mantidas.',
      'Estrai il pacchetto nella cartella da cui è caricata l’estensione (sostituisci i file). L’estensione si ricarica da sola entro mezzo minuto e le impostazioni restano.',
      'Розпакуйте архів у теку, з якої завантажено розширення (замініть файли). Розширення саме перезавантажиться протягом пів хвилини, налаштування збережуться.',
      'Распакуйте архив в папку, из которой загружено расширение (замените файлы). Расширение само перезагрузится в течение полуминуты, настройки сохранятся.'],
    'Wszystkie ustawienia wtyczki w jednym miejscu. Zmiany zapisują się od razu i działają na otwartych kartach – nie trzeba nic odświeżać.': [
      'All extension settings in one place. Changes are saved instantly and apply to open tabs – no refresh needed.',
      'Alle Einstellungen an einem Ort. Änderungen werden sofort gespeichert und gelten in offenen Tabs – kein Neuladen nötig.',
      'Todos los ajustes en un solo lugar. Los cambios se guardan al instante y funcionan en las pestañas abiertas, sin recargar.',
      'Tous les réglages au même endroit. Les modifications sont enregistrées immédiatement et s’appliquent aux onglets ouverts – sans recharger.',
      'Todas as configurações em um só lugar. As alterações são salvas na hora e valem nas abas abertas – sem recarregar.',
      'Tutte le impostazioni in un unico posto. Le modifiche si salvano subito e valgono nelle schede aperte, senza ricaricare.',
      'Усі налаштування в одному місці. Зміни зберігаються одразу й діють у відкритих вкладках – нічого не треба оновлювати.',
      'Все настройки в одном месте. Изменения сохраняются сразу и работают в открытых вкладках – ничего обновлять не нужно.'],
    'Sekcje ustawień': ['Settings sections', 'Einstellungsbereiche', 'Secciones de ajustes', 'Sections des réglages', 'Seções de configurações', 'Sezioni impostazioni', 'Розділи налаштувань', 'Разделы настроек'],
    'Ogólne': ['General', 'Allgemein', 'General', 'Général', 'Geral', 'Generale', 'Загальні', 'Общие'],
    'ClearLink włączony': ['ClearLink on', 'ClearLink aktiv', 'ClearLink activado', 'ClearLink activé', 'ClearLink ativado', 'ClearLink attivo', 'ClearLink увімкнено', 'ClearLink включён'],
    'Czyści linki przy kopiowaniu i otwieraniu stron': ['Cleans links when you copy them and open pages', 'Bereinigt Links beim Kopieren und beim Öffnen von Seiten', 'Limpia los enlaces al copiarlos y al abrir páginas', 'Nettoie les liens à la copie et à l’ouverture des pages', 'Limpa links ao copiar e ao abrir páginas', 'Pulisce i link quando li copi e quando apri le pagine', 'Очищує посилання під час копіювання та відкриття сторінок', 'Очищает ссылки при копировании и открытии страниц'],
    'Ta strona:': ['This site:', 'Diese Seite:', 'Este sitio:', 'Ce site :', 'Este site:', 'Questo sito:', 'Цей сайт:', 'Этот сайт:'],
    'Wyłącz na tej stronie': ['Turn off on this site', 'Auf dieser Seite ausschalten', 'Desactivar en este sitio', 'Désactiver sur ce site', 'Desativar neste site', 'Disattiva su questo sito', 'Вимкнути на цьому сайті', 'Отключить на этом сайте'],
    'Włącz na tej stronie': ['Turn on on this site', 'Auf dieser Seite einschalten', 'Activar en este sitio', 'Activer sur ce site', 'Ativar neste site', 'Attiva su questo sito', 'Увімкнути на цьому сайті', 'Включить на этом сайте'],
    'Na tej stronie ClearLink jest wyłączony.': ['ClearLink is off on this site.', 'ClearLink ist auf dieser Seite aus.', 'ClearLink está desactivado en este sitio.', 'ClearLink est désactivé sur ce site.', 'O ClearLink está desativado neste site.', 'ClearLink è disattivato su questo sito.', 'На цьому сайті ClearLink вимкнено.', 'На этом сайте ClearLink отключён.'],
    'Cały ClearLink jest wyłączony.': ['ClearLink is turned off everywhere.', 'ClearLink ist komplett ausgeschaltet.', 'ClearLink está desactivado por completo.', 'ClearLink est entièrement désactivé.', 'O ClearLink está totalmente desativado.', 'ClearLink è disattivato ovunque.', 'ClearLink повністю вимкнено.', 'ClearLink полностью отключён.'],
    'Gdzie czyścić': ['Where to clean', 'Wo bereinigen', 'Dónde limpiar', 'Où nettoyer', 'Onde limpar', 'Dove pulire', 'Де очищувати', 'Где очищать'],
    'Kopiowanie zaznaczonego tekstu': ['Copying selected text', 'Kopieren von markiertem Text', 'Copiar texto seleccionado', 'Copie du texte sélectionné', 'Copiar texto selecionado', 'Copia del testo selezionato', 'Копіювання виділеного тексту', 'Копирование выделенного текста'],
    'Ctrl+C i „Kopiuj” – linki w zaznaczeniu trafiają do schowka bez śmieci': ['Ctrl+C and “Copy” – links in the selection reach the clipboard without junk', 'Strg+C und „Kopieren“ – Links in der Auswahl landen ohne Ballast in der Zwischenablage', 'Ctrl+C y «Copiar»: los enlaces de la selección llegan al portapapeles sin basura', 'Ctrl+C et « Copier » – les liens de la sélection arrivent propres dans le presse-papiers', 'Ctrl+C e “Copiar” – os links da seleção vão para a área de transferência sem lixo', 'Ctrl+C e «Copia»: i link nella selezione arrivano negli appunti senza spazzatura', 'Ctrl+C і «Копіювати» – посилання з виділення потрапляють у буфер без сміття', 'Ctrl+C и «Копировать» – ссылки из выделения попадают в буфер без мусора'],
    'Przyciski „Udostępnij → Kopiuj link”': ['“Share → Copy link” buttons', 'Schaltflächen „Teilen → Link kopieren“', 'Botones «Compartir → Copiar enlace»', 'Boutons « Partager → Copier le lien »', 'Botões “Compartilhar → Copiar link”', 'Pulsanti «Condividi → Copia link»', 'Кнопки «Поділитися → Копіювати посилання»', 'Кнопки «Поделиться → Копировать ссылку»'],
    'Przyciski na stronach, które same wpisują link do schowka (YouTube, Spotify, Instagram…)': ['Buttons on sites that put a link in the clipboard themselves (YouTube, Spotify, Instagram…)', 'Schaltflächen, die selbst einen Link in die Zwischenablage legen (YouTube, Spotify, Instagram…)', 'Botones de sitios que copian un enlace por sí mismos (YouTube, Spotify, Instagram…)', 'Boutons des sites qui copient eux-mêmes un lien (YouTube, Spotify, Instagram…)', 'Botões de sites que copiam um link sozinhos (YouTube, Spotify, Instagram…)', 'Pulsanti dei siti che copiano da soli un link (YouTube, Spotify, Instagram…)', 'Кнопки на сайтах, які самі копіюють посилання (YouTube, Spotify, Instagram…)', 'Кнопки на сайтах, которые сами копируют ссылку (YouTube, Spotify, Instagram…)'],
    'Pasek adresu': ['Address bar', 'Adressleiste', 'Barra de direcciones', 'Barre d’adresse', 'Barra de endereço', 'Barra degli indirizzi', 'Адресний рядок', 'Адресная строка'],
    'Otwierane strony od razu tracą parametry śledzące (np. ?utm_source=…)': ['Opened pages lose tracking parameters right away (e.g. ?utm_source=…)', 'Geöffnete Seiten verlieren sofort Tracking-Parameter (z. B. ?utm_source=…)', 'Las páginas que abres pierden al instante los parámetros de rastreo (p. ej. ?utm_source=…)', 'Les pages ouvertes perdent aussitôt les paramètres de pistage (ex. ?utm_source=…)', 'As páginas abertas perdem na hora os parâmetros de rastreamento (ex.: ?utm_source=…)', 'Le pagine aperte perdono subito i parametri di tracciamento (es. ?utm_source=…)', 'Відкриті сторінки одразу втрачають параметри стеження (напр. ?utm_source=…)', 'Открытые страницы сразу теряют параметры слежки (напр. ?utm_source=…)'],
    'Linki na stronie (prawy przycisk)': ['Links on the page (right click)', 'Links auf der Seite (Rechtsklick)', 'Enlaces de la página (clic derecho)', 'Liens de la page (clic droit)', 'Links na página (botão direito)', 'Link nella pagina (clic destro)', 'Посилання на сторінці (правий клік)', 'Ссылки на странице (правый клик)'],
    '„Kopiuj adres linku” daje od razu czysty adres': ['“Copy link address” gives you a clean address right away', '„Linkadresse kopieren“ liefert sofort eine saubere Adresse', '«Copiar dirección del enlace» da directamente una dirección limpia', '« Copier l’adresse du lien » donne directement une adresse propre', '“Copiar endereço do link” já entrega um endereço limpo', '«Copia indirizzo link» dà subito un indirizzo pulito', '«Копіювати адресу посилання» одразу дає чисту адресу', '«Копировать адрес ссылки» сразу даёт чистый адрес'],
    'Na każdym linku i na stronie masz też w menu prawego przycisku polecenie „Kopiuj czysty link”.': ['On any link or page, the right-click menu also has “Copy clean link”.', 'Auf jedem Link und jeder Seite gibt es im Rechtsklick-Menü auch „Sauberen Link kopieren“.', 'En cualquier enlace o página, el menú del clic derecho también tiene «Copiar enlace limpio».', 'Sur chaque lien et chaque page, le menu du clic droit propose aussi « Copier le lien propre ».', 'Em qualquer link ou página, o menu do botão direito também tem “Copiar link limpo”.', 'Su ogni link e pagina, il menu del clic destro ha anche «Copia link pulito».', 'На будь-якому посиланні й сторінці в меню правої кнопки є також «Копіювати чисте посилання».', 'На любой ссылке и странице в меню правой кнопки есть также «Копировать чистую ссылку».'],
    'Reguły': ['Rules', 'Regeln', 'Reglas', 'Règles', 'Regras', 'Regole', 'Правила', 'Правила'],
    'Usuwaj reflinki': ['Remove referral links', 'Empfehlungslinks entfernen', 'Quitar enlaces de referido', 'Retirer les liens de parrainage', 'Remover links de indicação', 'Rimuovi link referral', 'Видаляти реферальні коди', 'Удалять реферальные коды'],
    'Kody polecające i afiliacyjne (np. tag= na Amazonie). Polecający nie dostanie wtedy prowizji od Twojego zakupu.': [
      'Referral and affiliate codes (e.g. tag= on Amazon). The person who shared the link will then not earn a commission on your purchase.',
      'Empfehlungs- und Affiliate-Codes (z. B. tag= bei Amazon). Wer den Link geteilt hat, bekommt dann keine Provision für deinen Kauf.',
      'Códigos de referido y afiliado (p. ej. tag= en Amazon). Quien compartió el enlace no recibirá comisión por tu compra.',
      'Codes de parrainage et d’affiliation (ex. tag= sur Amazon). La personne qui a partagé le lien ne touchera alors pas de commission sur votre achat.',
      'Códigos de indicação e afiliado (ex.: tag= na Amazon). Quem compartilhou o link não receberá comissão pela sua compra.',
      'Codici referral e di affiliazione (es. tag= su Amazon). Chi ha condiviso il link non riceverà la commissione sul tuo acquisto.',
      'Реферальні й партнерські коди (напр. tag= на Amazon). Той, хто поділився посиланням, не отримає комісію з вашої покупки.',
      'Реферальные и партнёрские коды (напр. tag= на Amazon). Тот, кто поделился ссылкой, не получит комиссию с вашей покупки.'],
    'Usuwaj wybór wariantu na Amazonie': ['Remove variant selection on Amazon', 'Variantenauswahl bei Amazon entfernen', 'Quitar la variante elegida en Amazon', 'Retirer le choix de variante sur Amazon', 'Remover a variante escolhida na Amazon', 'Rimuovi la variante scelta su Amazon', 'Видаляти вибір варіанта на Amazon', 'Удалять выбор варианта на Amazon'],
    'Parametry th i psc (rozmiar, kolor). Domyślnie zostają, żeby link prowadził do tego samego wariantu.': [
      'The th and psc parameters (size, colour). Kept by default so the link opens the same variant.',
      'Die Parameter th und psc (Größe, Farbe). Bleiben standardmäßig, damit der Link dieselbe Variante öffnet.',
      'Los parámetros th y psc (talla, color). Se mantienen por defecto para que el enlace abra la misma variante.',
      'Les paramètres th et psc (taille, couleur). Conservés par défaut pour que le lien ouvre la même variante.',
      'Os parâmetros th e psc (tamanho, cor). Mantidos por padrão para o link abrir a mesma variante.',
      'I parametri th e psc (taglia, colore). Restano per impostazione predefinita, così il link apre la stessa variante.',
      'Параметри th і psc (розмір, колір). Типово залишаються, щоб посилання відкривало той самий варіант.',
      'Параметры th и psc (размер, цвет). По умолчанию остаются, чтобы ссылка открывала тот же вариант.'],
    'Skracaj linki YouTube': ['Shorten YouTube links', 'YouTube-Links kürzen', 'Acortar enlaces de YouTube', 'Raccourcir les liens YouTube', 'Encurtar links do YouTube', 'Accorcia i link di YouTube', 'Скорочувати посилання YouTube', 'Сокращать ссылки YouTube'],
    'youtube.com/watch?v=… → youtu.be/… (czas t= zostaje)': ['youtube.com/watch?v=… → youtu.be/… (the t= time is kept)', 'youtube.com/watch?v=… → youtu.be/… (Zeit t= bleibt)', 'youtube.com/watch?v=… → youtu.be/… (se conserva el tiempo t=)', 'youtube.com/watch?v=… → youtu.be/… (le temps t= est conservé)', 'youtube.com/watch?v=… → youtu.be/… (o tempo t= é mantido)', 'youtube.com/watch?v=… → youtu.be/… (il tempo t= resta)', 'youtube.com/watch?v=… → youtu.be/… (час t= залишається)', 'youtube.com/watch?v=… → youtu.be/… (время t= сохраняется)'],
    'Strony z własnymi regułami': ['Sites with their own rules', 'Seiten mit eigenen Regeln', 'Sitios con reglas propias', 'Sites avec leurs propres règles', 'Sites com regras próprias', 'Siti con regole proprie', 'Сайти з власними правилами', 'Сайты со своими правилами'],
    'Oprócz nich na każdej stronie znikają m.in. utm_*, fbclid, gclid, msclkid i igshid. Parametry potrzebne do działania strony (np. v, t, list, q, page, token) zostają zawsze.': [
      'On top of these, utm_*, fbclid, gclid, msclkid, igshid and more are removed everywhere. Parameters a site needs to work (e.g. v, t, list, q, page, token) always stay.',
      'Zusätzlich verschwinden überall u. a. utm_*, fbclid, gclid, msclkid und igshid. Parameter, die eine Seite zum Funktionieren braucht (z. B. v, t, list, q, page, token), bleiben immer.',
      'Además, en todos los sitios se eliminan utm_*, fbclid, gclid, msclkid, igshid y otros. Los parámetros que un sitio necesita (p. ej. v, t, list, q, page, token) se conservan siempre.',
      'En plus, utm_*, fbclid, gclid, msclkid, igshid, etc. disparaissent partout. Les paramètres nécessaires au site (ex. v, t, list, q, page, token) restent toujours.',
      'Além disso, utm_*, fbclid, gclid, msclkid, igshid e outros somem em todos os sites. Parâmetros de que o site precisa (ex.: v, t, list, q, page, token) sempre ficam.',
      'Inoltre, ovunque spariscono utm_*, fbclid, gclid, msclkid, igshid e altri. I parametri necessari al sito (es. v, t, list, q, page, token) restano sempre.',
      'Крім того, на всіх сайтах зникають utm_*, fbclid, gclid, msclkid, igshid тощо. Параметри, потрібні сайту (напр. v, t, list, q, page, token), залишаються завжди.',
      'Кроме того, на всех сайтах исчезают utm_*, fbclid, gclid, msclkid, igshid и др. Параметры, нужные сайту (напр. v, t, list, q, page, token), остаются всегда.'],
    'Test linku': ['Test a link', 'Link testen', 'Probar enlace', 'Tester un lien', 'Testar link', 'Prova un link', 'Перевірка посилання', 'Проверка ссылки'],
    'Wklej link (albo tekst z linkami)…': ['Paste a link (or text with links)…', 'Link einfügen (oder Text mit Links)…', 'Pega un enlace (o texto con enlaces)…', 'Collez un lien (ou un texte avec des liens)…', 'Cole um link (ou texto com links)…', 'Incolla un link (o un testo con link)…', 'Вставте посилання (або текст із посиланнями)…', 'Вставьте ссылку (или текст со ссылками)…'],
    'Link do sprawdzenia': ['Link to check', 'Zu prüfender Link', 'Enlace a comprobar', 'Lien à vérifier', 'Link para verificar', 'Link da verificare', 'Посилання для перевірки', 'Ссылка для проверки'],
    'Kopiuj czysty': ['Copy clean', 'Sauber kopieren', 'Copiar limpio', 'Copier propre', 'Copiar limpo', 'Copia pulito', 'Копіювати чисте', 'Копировать чистую'],
    'Wyjątki': ['Exceptions', 'Ausnahmen', 'Excepciones', 'Exceptions', 'Exceções', 'Eccezioni', 'Винятки', 'Исключения'],
    'Na tych stronach ClearLink nic nie robi, a linki do nich nie są czyszczone (także w pasku adresu). Subdomeny są obejmowane automatycznie.': [
      'ClearLink does nothing on these sites, and links to them are not cleaned (in the address bar too). Subdomains are included automatically.',
      'Auf diesen Seiten tut ClearLink nichts, und Links dorthin werden nicht bereinigt (auch nicht in der Adressleiste). Subdomains sind automatisch eingeschlossen.',
      'En estos sitios ClearLink no hace nada y los enlaces hacia ellos no se limpian (tampoco en la barra de direcciones). Los subdominios se incluyen automáticamente.',
      'Sur ces sites, ClearLink ne fait rien et les liens vers eux ne sont pas nettoyés (barre d’adresse comprise). Les sous-domaines sont inclus automatiquement.',
      'Nesses sites o ClearLink não faz nada, e os links para eles não são limpos (nem na barra de endereço). Subdomínios são incluídos automaticamente.',
      'Su questi siti ClearLink non fa nulla e i link verso di essi non vengono puliti (anche nella barra degli indirizzi). I sottodomini sono inclusi automaticamente.',
      'На цих сайтах ClearLink нічого не робить, а посилання на них не очищуються (і в адресному рядку). Піддомени враховуються автоматично.',
      'На этих сайтах ClearLink ничего не делает, а ссылки на них не очищаются (и в адресной строке). Поддомены учитываются автоматически.'],
    'np. example.com': ['e.g. example.com', 'z. B. example.com', 'p. ej. example.com', 'ex. example.com', 'ex.: example.com', 'es. example.com', 'напр. example.com', 'напр. example.com'],
    'Domena do wyjątków': ['Domain to exclude', 'Auszunehmende Domain', 'Dominio a excluir', 'Domaine à exclure', 'Domínio a excluir', 'Dominio da escludere', 'Домен для винятків', 'Домен для исключений'],
    'Dodaj': ['Add', 'Hinzufügen', 'Añadir', 'Ajouter', 'Adicionar', 'Aggiungi', 'Додати', 'Добавить'],
    'Kopia i reset ustawień': ['Backup & reset', 'Sicherung & Zurücksetzen', 'Copia y restablecimiento', 'Sauvegarde et réinitialisation', 'Backup e redefinição', 'Backup e ripristino', 'Резервна копія і скидання', 'Резервная копия и сброс'],
    'Eksportuj do pliku': ['Export to file', 'In Datei exportieren', 'Exportar a archivo', 'Exporter dans un fichier', 'Exportar para arquivo', 'Esporta su file', 'Експортувати у файл', 'Экспортировать в файл'],
    'Importuj z pliku': ['Import from file', 'Aus Datei importieren', 'Importar desde archivo', 'Importer depuis un fichier', 'Importar de arquivo', 'Importa da file', 'Імпортувати з файлу', 'Импортировать из файла'],
    'Przywracanie ustawień domyślnych': ['Restore default settings', 'Standardeinstellungen wiederherstellen', 'Restablecer ajustes predeterminados', 'Restaurer les réglages par défaut', 'Restaurar configurações padrão', 'Ripristina impostazioni predefinite', 'Відновлення типових налаштувань', 'Восстановление настроек по умолчанию'],
    'Przywróć domyślne': ['Restore defaults', 'Standard wiederherstellen', 'Restablecer', 'Restaurer', 'Restaurar padrão', 'Ripristina predefinite', 'Відновити типові', 'Восстановить по умолчанию'],
    'Wyzeruj licznik': ['Reset counter', 'Zähler zurücksetzen', 'Poner contador a cero', 'Remettre le compteur à zéro', 'Zerar contador', 'Azzera contatore', 'Обнулити лічильник', 'Обнулить счётчик'],
    'Więcej opcji w pełnych ustawieniach': ['More options in all settings', 'Mehr Optionen in allen Einstellungen', 'Más opciones en todos los ajustes', 'Plus d’options dans tous les réglages', 'Mais opções em todas as configurações', 'Altre opzioni in tutte le impostazioni', 'Більше опцій у всіх налаштуваннях', 'Больше опций во всех настройках'],
    'Wyjątki, warianty Amazona, skracanie YouTube, kopia ustawień': ['Exceptions, Amazon variants, YouTube shortening, settings backup', 'Ausnahmen, Amazon-Varianten, YouTube-Kürzung, Sicherung', 'Excepciones, variantes de Amazon, acortar YouTube, copia de ajustes', 'Exceptions, variantes Amazon, liens YouTube courts, sauvegarde', 'Exceções, variantes da Amazon, encurtar YouTube, backup', 'Eccezioni, varianti Amazon, accorciare YouTube, backup', 'Винятки, варіанти Amazon, скорочення YouTube, резервна копія', 'Исключения, варианты Amazon, сокращение YouTube, резервная копия'],
    'Otwórz →': ['Open →', 'Öffnen →', 'Abrir →', 'Ouvrir →', 'Abrir →', 'Apri →', 'Відкрити →', 'Открыть →'],
    'Otwiera formularz zgłoszenia na GitHubie z wpisaną wersją wtyczki i przeglądarki': ['Opens a report form on GitHub with the extension and browser version filled in', 'Öffnet ein Meldeformular auf GitHub mit eingetragener Erweiterungs- und Browserversion', 'Abre un formulario en GitHub con la versión de la extensión y del navegador ya rellenadas', 'Ouvre un formulaire sur GitHub avec la version de l’extension et du navigateur déjà remplies', 'Abre um formulário no GitHub com as versões da extensão e do navegador preenchidas', 'Apre un modulo su GitHub con la versione dell’estensione e del browser già compilate', 'Відкриває форму звіту на GitHub із заповненою версією розширення й браузера', 'Открывает форму отчёта на GitHub с заполненной версией расширения и браузера'],
    'Coś nie działa? Zgłoś problem': ['Something broken? Report a problem', 'Etwas kaputt? Problem melden', '¿Algo no funciona? Informar de un problema', 'Un souci ? Signaler un problème', 'Algo não funciona? Relatar problema', 'Qualcosa non va? Segnala un problema', 'Щось не працює? Повідомити про проблему', 'Что-то не работает? Сообщить о проблеме'],
    'Sprawdź aktualizacje': ['Check for updates', 'Nach Updates suchen', 'Buscar actualizaciones', 'Rechercher des mises à jour', 'Verificar atualizações', 'Controlla aggiornamenti', 'Перевірити оновлення', 'Проверить обновления'],
    'Język': ['Language', 'Sprache', 'Idioma', 'Langue', 'Idioma', 'Lingua', 'Мова', 'Язык'],
    'Język interfejsu wtyczki': ['Extension interface language', 'Sprache der Oberfläche', 'Idioma de la interfaz', 'Langue de l’interface', 'Idioma da interface', 'Lingua dell’interfaccia', 'Мова інтерфейсу', 'Язык интерфейса'],
    'Automatycznie (jak przeglądarka)': ['Automatic (like the browser)', 'Automatisch (wie Browser)', 'Automático (como el navegador)', 'Automatique (comme le navigateur)', 'Automático (como o navegador)', 'Automatico (come il browser)', 'Автоматично (як браузер)', 'Автоматически (как браузер)'],
    'Brak wyjątków – ClearLink działa wszędzie.': ['No exceptions – ClearLink works everywhere.', 'Keine Ausnahmen – ClearLink arbeitet überall.', 'Sin excepciones: ClearLink funciona en todas partes.', 'Aucune exception – ClearLink fonctionne partout.', 'Sem exceções – o ClearLink funciona em todo lugar.', 'Nessuna eccezione: ClearLink funziona ovunque.', 'Винятків немає – ClearLink працює всюди.', 'Исключений нет – ClearLink работает везде.'],
    'Usuń': ['Remove', 'Entfernen', 'Quitar', 'Retirer', 'Remover', 'Rimuovi', 'Видалити', 'Удалить'],
    'To nie wygląda na domenę (np. example.com).': ["That doesn't look like a domain (e.g. example.com).", 'Das sieht nicht nach einer Domain aus (z. B. example.com).', 'Eso no parece un dominio (p. ej. example.com).', 'Cela ne ressemble pas à un domaine (ex. example.com).', 'Isso não parece um domínio (ex.: example.com).', 'Non sembra un dominio (es. example.com).', 'Це не схоже на домен (напр. example.com).', 'Это не похоже на домен (напр. example.com).'],
    'Ta domena już jest na liście.': ['This domain is already on the list.', 'Diese Domain steht schon auf der Liste.', 'Este dominio ya está en la lista.', 'Ce domaine est déjà dans la liste.', 'Este domínio já está na lista.', 'Questo dominio è già nell’elenco.', 'Цей домен уже є в списку.', 'Этот домен уже в списке.'],
    'Ten link jest już czysty.': ['This link is already clean.', 'Dieser Link ist schon sauber.', 'Este enlace ya está limpio.', 'Ce lien est déjà propre.', 'Este link já está limpo.', 'Questo link è già pulito.', 'Це посилання вже чисте.', 'Эта ссылка уже чистая.'],
    'To nie wygląda na link.': ["That doesn't look like a link.", 'Das sieht nicht nach einem Link aus.', 'Eso no parece un enlace.', 'Cela ne ressemble pas à un lien.', 'Isso não parece um link.', 'Non sembra un link.', 'Це не схоже на посилання.', 'Это не похоже на ссылку.'],
    'rozwinięto przekierowanie': ['redirect unwrapped', 'Weiterleitung aufgelöst', 'redirección desenvuelta', 'redirection dépliée', 'redirecionamento desfeito', 'reindirizzamento risolto', 'розгорнуто переадресацію', 'раскрыто перенаправление'],
    'skrócono adres': ['address shortened', 'Adresse gekürzt', 'dirección acortada', 'adresse raccourcie', 'endereço encurtado', 'indirizzo accorciato', 'адресу скорочено', 'адрес сокращён'],
    'usunięto:': ['removed:', 'entfernt:', 'eliminado:', 'retiré :', 'removido:', 'rimosso:', 'видалено:', 'удалено:'],
    'Wszystkie linki są już czyste.': ['All links are already clean.', 'Alle Links sind schon sauber.', 'Todos los enlaces ya están limpios.', 'Tous les liens sont déjà propres.', 'Todos os links já estão limpos.', 'Tutti i link sono già puliti.', 'Усі посилання вже чисті.', 'Все ссылки уже чистые.'],
    'Skopiowano ✓': ['Copied ✓', 'Kopiert ✓', 'Copiado ✓', 'Copié ✓', 'Copiado ✓', 'Copiato ✓', 'Скопійовано ✓', 'Скопировано ✓'],
    'Nie udało się skopiować': ["Couldn't copy", 'Kopieren fehlgeschlagen', 'No se pudo copiar', 'Copie impossible', 'Não foi possível copiar', 'Copia non riuscita', 'Не вдалося скопіювати', 'Не удалось скопировать'],
    'Wszystkie': ['All', 'Alle', 'Todo', 'Tout', 'Tudo', 'Tutte', 'Усі', 'Все'],
    'ClearLink – ustawienia': ['ClearLink – settings', 'ClearLink – Einstellungen', 'ClearLink – ajustes', 'ClearLink – réglages', 'ClearLink – configurações', 'ClearLink – impostazioni', 'ClearLink – налаштування', 'ClearLink – настройки'],
    'Zapisano plik clearlink-ustawienia.json': ['Saved clearlink-ustawienia.json', 'Datei clearlink-ustawienia.json gespeichert', 'Archivo clearlink-ustawienia.json guardado', 'Fichier clearlink-ustawienia.json enregistré', 'Arquivo clearlink-ustawienia.json salvo', 'File clearlink-ustawienia.json salvato', 'Файл clearlink-ustawienia.json збережено', 'Файл clearlink-ustawienia.json сохранён'],
    'zły format': ['wrong format', 'falsches Format', 'formato incorrecto', 'format incorrect', 'formato inválido', 'formato errato', 'неправильний формат', 'неверный формат'],
    'brak ustawień ClearLink w pliku': ['no ClearLink settings in the file', 'keine ClearLink-Einstellungen in der Datei', 'el archivo no contiene ajustes de ClearLink', 'aucun réglage ClearLink dans le fichier', 'nenhuma configuração do ClearLink no arquivo', 'nessuna impostazione ClearLink nel file', 'у файлі немає налаштувань ClearLink', 'в файле нет настроек ClearLink'],
    'Na pewno? Kliknij ponownie': ['Sure? Click again', 'Sicher? Nochmal klicken', '¿Seguro? Haz clic otra vez', 'Sûr ? Cliquez à nouveau', 'Tem certeza? Clique de novo', 'Sicuro? Clicca di nuovo', 'Точно? Натисніть ще раз', 'Точно? Нажмите ещё раз'],
    'Licznik wyzerowany ✓': ['Counter reset ✓', 'Zähler zurückgesetzt ✓', 'Contador a cero ✓', 'Compteur remis à zéro ✓', 'Contador zerado ✓', 'Contatore azzerato ✓', 'Лічильник обнулено ✓', 'Счётчик обнулён ✓'],
    'Przywrócono ustawienia domyślne ✓': ['Default settings restored ✓', 'Standardeinstellungen wiederhergestellt ✓', 'Ajustes predeterminados restablecidos ✓', 'Réglages par défaut restaurés ✓', 'Configurações padrão restauradas ✓', 'Impostazioni predefinite ripristinate ✓', 'Типові налаштування відновлено ✓', 'Настройки по умолчанию восстановлены ✓'],
    'Ustawienia wczytane ✓': ['Settings loaded ✓', 'Einstellungen geladen ✓', 'Ajustes cargados ✓', 'Réglages chargés ✓', 'Configurações carregadas ✓', 'Impostazioni caricate ✓', 'Налаштування завантажено ✓', 'Настройки загружены ✓'],
    'Kliknij „Importuj z pliku” i wybierz plik z ustawieniami.': ['Click “Import from file” and choose the settings file.', 'Klicke auf „Aus Datei importieren“ und wähle die Einstellungsdatei.', 'Haz clic en «Importar desde archivo» y elige el archivo de ajustes.', 'Cliquez sur « Importer depuis un fichier » et choisissez le fichier de réglages.', 'Clique em “Importar de arquivo” e escolha o arquivo de configurações.', 'Fai clic su «Importa da file» e scegli il file delle impostazioni.', 'Натисніть «Імпортувати з файлу» й виберіть файл налаштувань.', 'Нажмите «Импортировать из файла» и выберите файл настроек.'],
    'Kliknij, żeby zwinąć lub rozwinąć': ['Click to collapse or expand', 'Klicken zum Ein- oder Ausklappen', 'Haz clic para contraer o expandir', 'Cliquez pour replier ou déplier', 'Clique para recolher ou expandir', 'Clicca per comprimere o espandere', 'Натисніть, щоб згорнути чи розгорнути', 'Нажмите, чтобы свернуть или развернуть'],
    'Rozwiń wszystko': ['Expand all', 'Alle ausklappen', 'Expandir todo', 'Tout déplier', 'Expandir tudo', 'Espandi tutto', 'Розгорнути все', 'Развернуть всё'],
    'Zwiń wszystko': ['Collapse all', 'Alle einklappen', 'Contraer todo', 'Tout replier', 'Recolher tudo', 'Comprimi tutto', 'Згорнути все', 'Свернуть всё'],
    'Liczba przy sekcji = ile opcji jest włączonych.': ['Number next to a section = how many options are on.', 'Zahl neben einem Bereich = Anzahl aktiver Optionen.', 'Número junto a la sección = opciones activadas.', 'Nombre à côté d’une section = options activées.', 'Número ao lado da seção = opções ativadas.', 'Numero accanto alla sezione = opzioni attive.', 'Число біля розділу = скільки опцій увімкнено.', 'Число у раздела = сколько опций включено.'],
    'Nic nie znaleziono. Spróbuj innego słowa.': ['Nothing found. Try another word.', 'Nichts gefunden. Versuche ein anderes Wort.', 'No se encontró nada. Prueba otra palabra.', 'Rien trouvé. Essayez un autre mot.', 'Nada encontrado. Tente outra palavra.', 'Nessun risultato. Prova un’altra parola.', 'Нічого не знайдено. Спробуйте інше слово.', 'Ничего не найдено. Попробуйте другое слово.'],
    'Nowa wersja': ['New version', 'Neue Version', 'Nueva versión', 'Nouvelle version', 'Nova versão', 'Nuova versione', 'Нова версія', 'Новая версия'],
    'Aktualna': ['Up to date', 'Aktuell', 'Actualizada', 'À jour', 'Atualizada', 'Aggiornata', 'Актуальна', 'Актуальна'],
    'Nie sprawdzono': ['Not checked', 'Nicht geprüft', 'Sin comprobar', 'Non vérifié', 'Não verificado', 'Non verificato', 'Не перевірено', 'Не проверено'],
    'Masz najnowszą wersję – kliknij, aby sprawdzić ponownie': ['You have the latest version – click to check again', 'Du hast die neueste Version – klicken, um erneut zu prüfen', 'Tienes la última versión: haz clic para comprobar de nuevo', 'Vous avez la dernière version – cliquez pour revérifier', 'Você tem a versão mais recente – clique para verificar de novo', 'Hai l’ultima versione: clicca per ricontrollare', 'У вас найновіша версія – натисніть, щоб перевірити знову', 'У вас последняя версия – нажмите, чтобы проверить снова'],
    'Nie udało się sprawdzić – kliknij, aby spróbować ponownie': ["Couldn't check – click to try again", 'Prüfung fehlgeschlagen – klicken für neuen Versuch', 'No se pudo comprobar: haz clic para reintentar', 'Vérification impossible – cliquez pour réessayer', 'Não foi possível verificar – clique para tentar de novo', 'Controllo non riuscito: clicca per riprovare', 'Не вдалося перевірити – натисніть, щоб спробувати знову', 'Не удалось проверить – нажмите, чтобы повторить'],
    'Sprawdzam…': ['Checking…', 'Prüfe…', 'Comprobando…', 'Vérification…', 'Verificando…', 'Controllo…', 'Перевіряю…', 'Проверяю…'],
    'Nie udało się sprawdzić': ["Couldn't check", 'Prüfung fehlgeschlagen', 'No se pudo comprobar', 'Vérification impossible', 'Não foi possível verificar', 'Controllo non riuscito', 'Не вдалося перевірити', 'Не удалось проверить'],
    'Jest nowa wersja': ['New version available', 'Neue Version verfügbar', 'Hay una nueva versión', 'Nouvelle version disponible', 'Há uma nova versão', 'C’è una nuova versione', 'Є нова версія', 'Есть новая версия'],
    'Masz najnowszą wersję': ["You're up to date", 'Du bist auf dem neuesten Stand', 'Tienes la última versión', 'Vous êtes à jour', 'Você está atualizado', 'Sei aggiornato', 'У вас найновіша версія', 'У вас последняя версия']
  };

  const DICT = {};
  TARGETS.forEach((l, i) => {
    DICT[l] = {};
    for (const [k, v] of Object.entries(SRC)) DICT[l][k] = v[i];
  });

  const PATTERNS = [
    ['^(\\d+) wł\\.$', ['$1 on', '$1 an', '$1 act.', '$1 act.', '$1 ativ.', '$1 att.', '$1 увімк.', '$1 вкл.']],
    ['^(\\d+) elem\\.$', ['$1 items', '$1 Elemente', '$1 elem.', '$1 élém.', '$1 itens', '$1 elem.', '$1 елем.', '$1 элем.']],
    ['^Nie udało się wczytać pliku: (.*)$', ["Couldn't read the file: $1", 'Datei konnte nicht gelesen werden: $1', 'No se pudo leer el archivo: $1', 'Impossible de lire le fichier : $1', 'Não foi possível ler o arquivo: $1', 'Impossibile leggere il file: $1', 'Не вдалося прочитати файл: $1', 'Не удалось прочитать файл: $1']],
    ['^Błąd zapisu: (.*)$', ['Save error: $1', 'Speicherfehler: $1', 'Error al guardar: $1', "Erreur d'enregistrement : $1", 'Erro ao salvar: $1', 'Errore di salvataggio: $1', 'Помилка збереження: $1', 'Ошибка сохранения: $1']]
  ].map(([re, out]) => [new RegExp(re), out]);

  // Liczebniki: {n} zostaje zastąpione liczbą. Formy wg Intl.PluralRules.
  const PLURALS = {
    cleaned: {
      pl: { one: 'Wyczyszczono {n} link', few: 'Wyczyszczono {n} linki', many: 'Wyczyszczono {n} linków', other: 'Wyczyszczono {n} linku' },
      en: { one: '{n} link cleaned', other: '{n} links cleaned' },
      de: { one: '{n} Link bereinigt', other: '{n} Links bereinigt' },
      es: { one: '{n} enlace limpiado', other: '{n} enlaces limpiados' },
      fr: { one: '{n} lien nettoyé', other: '{n} liens nettoyés' },
      pt: { one: '{n} link limpo', other: '{n} links limpos' },
      it: { one: '{n} link pulito', other: '{n} link puliti' },
      uk: { one: 'Очищено {n} посилання', few: 'Очищено {n} посилання', many: 'Очищено {n} посилань', other: 'Очищено {n} посилання' },
      ru: { one: 'Очищена {n} ссылка', few: 'Очищено {n} ссылки', many: 'Очищено {n} ссылок', other: 'Очищено {n} ссылки' }
    }
  };

  function effective(setting) {
    if (setting && setting !== 'auto' && LANGS.includes(setting)) return setting;
    const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return LANGS.includes(nav) ? nav : 'en';
  }

  let lang = 'pl';
  function t(text) {
    if (lang === 'pl' || !text) return text;
    const d = DICT[lang];
    if (d && d[text] != null) return d[text];
    const idx = TARGETS.indexOf(lang);
    for (const [re, outs] of PATTERNS) {
      const m = text.match(re);
      if (m) return outs[idx].replace('$1', d && d[m[1]] != null ? d[m[1]] : m[1]);
    }
    return text;
  }

  function plural(key, n) {
    const forms = (PLURALS[key] || {})[lang] || (PLURALS[key] || {}).en || { other: '{n}' };
    let cat = 'other';
    try { cat = new Intl.PluralRules(LOCALES[lang]).select(Number(n) || 0); } catch (_) {}
    return forms[cat] || forms.other;
  }

  const ATTRS = ['placeholder', 'title', 'aria-label'];
  function translateText(node) {
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if (!trimmed) return;
    const tr = t(trimmed);
    if (tr !== trimmed) node.nodeValue = raw.replace(trimmed, tr);
  }
  function translateEl(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const tr = t(v); if (tr !== v) el.setAttribute(a, tr); }
    }
  }
  function translateTree(root) {
    if (lang === 'pl') return;
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1) return;
    if (root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    translateEl(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { if (n.parentElement && n.parentElement.tagName !== 'SCRIPT') translateText(n); }
      else translateEl(n);
    }
  }
  let observer = null;
  function apply(newLang) {
    lang = newLang;
    document.documentElement.lang = lang;
    translateTree(document.body);
    if (!observer && lang !== 'pl') {
      observer = new MutationObserver((muts) => {
        for (const m of muts) {
          if (m.type === 'characterData') translateText(m.target);
          else if (m.type === 'attributes') translateEl(m.target);
          else m.addedNodes.forEach(translateTree);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ATTRS });
    }
  }

  window.CL_I18N = { LANGS, NAMES, LOCALES, effective, apply, t, plural, get lang() { return lang; } };
})();
