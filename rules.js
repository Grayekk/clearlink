// Reguły czyszczenia linków ClearLink.
// Działamy WYŁĄCZNIE na liście znanych śmieci (denylista) – parametr, którego tu nie ma, zostaje.
//
// Jak dopisać regułę dla nowej strony: dodaj obiekt do `sites` (śledzenie) albo do `referral.sites`
// (reflinki/afiliacja), dopisz test w test/clean.test.js i uruchom `node --test`.
//
//  domains  – domeny; subdomeny pasują same (youtube.com obejmuje m.youtube.com).
//             „nazwa.*” = każda końcówka kraju (amazon.* → amazon.pl, amazon.co.uk…).
//  params   – dokładne nazwy parametrów (wielkość liter bez znaczenia).
//  prefixes – początki nazw (np. „pd_rd_” usuwa pd_rd_w, pd_rd_r…).
//  known    – znane rozwinięcia prefiksów; potrzebne regułom paska adresu
//             (declarativeNetRequest umie usuwać tylko dokładne nazwy).
//
// Plik nie korzysta z API przeglądarki: ładuje go strona (content script), tło, okienko i testy.
(() => {
  'use strict';

  // Końcówki krajowe dla „nazwa.*” – używane przez reguły paska adresu (tam nie ma symboli wieloznacznych).
  const TLDS = {
    amazon: ['com', 'pl', 'de', 'co.uk', 'fr', 'it', 'es', 'nl', 'se', 'com.be', 'com.tr', 'ca', 'com.mx',
             'com.br', 'co.jp', 'in', 'com.au', 'ae', 'sa', 'sg', 'eg', 'cn'],
    aliexpress: ['com', 'us', 'ru'],
    ebay: ['com', 'pl', 'de', 'co.uk', 'fr', 'it', 'es', 'nl', 'at', 'ch', 'be', 'ie', 'ca', 'com.au'],
    google: ['com', 'pl', 'de', 'co.uk', 'fr', 'it', 'es', 'nl', 'com.br', 'ca', 'com.au', 'co.in', 'ru',
             'com.ua', 'at', 'ch', 'be', 'se', 'cz', 'sk', 'pt', 'com.mx', 'co.jp']
  };

  // 1. Ogólne – usuwane na każdej stronie.
  const global = {
    params: ['fbclid', 'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'msclkid', 'yclid', 'twclid', 'ttclid',
             'igshid', 'igsh', 'mc_cid', 'mc_eid', '_hsenc', '_hsmi', 'mkt_tok', 'oly_anon_id', 'oly_enc_id',
             'vero_id', 'rb_clickid', 's_cid', 'srsltid', 'ref_src', 'ref_url'],
    prefixes: ['utm_'],
    known: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'utm_name',
            'utm_cid', 'utm_reader', 'utm_referrer', 'utm_social', 'utm_social-type', 'utm_brand', 'utm_place',
            'utm_pubreferrer', 'utm_swu', 'utm_viz_id', 'utm_source_platform', 'utm_creative_format',
            'utm_marketing_tactic']
  };

  // 2. Per strona – tylko na tych domenach.
  const sites = [
    { id: 'youtube', name: 'YouTube', domains: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
      params: ['si', 'pp', 'feature', 'ab_channel'] },
    { id: 'spotify', name: 'Spotify', domains: ['spotify.com'],
      params: ['si', 'context', 'nd'] },
    { id: 'instagram', name: 'Instagram', domains: ['instagram.com'],
      params: ['igsh', 'igshid'] },
    { id: 'tiktok', name: 'TikTok', domains: ['tiktok.com'],
      params: ['_t', '_r', 'is_from_webapp', 'sender_device', 'is_copy_url', 'u_code'],
      prefixes: ['share_'],
      known: ['share_app_id', 'share_author_id', 'share_item_id', 'share_link_id', 'share_region', 'share_iid'] },
    { id: 'x', name: 'X / Twitter', domains: ['x.com', 'twitter.com'],
      params: ['s', 't'] },
    { id: 'facebook', name: 'Facebook', domains: ['facebook.com', 'fb.com', 'fb.watch'],
      params: ['mibextid', 'rdid', 'share_url'] },
    { id: 'reddit', name: 'Reddit', domains: ['reddit.com', 'redd.it'],
      params: ['share_id', 'rdt'] },
    { id: 'amazon', name: 'Amazon', domains: ['amazon.*'], amazon: true,
      params: ['crid', 'keywords', 'qid', 'sprefix', 'sr', 'dib', 'dib_tag', 'content-id', 'ref', 'ref_',
               '_encoding', 'hvadid', 'hvpos', 'hvnetw', 'hvrand', 'hvpone', 'hvptwo', 'hvqmt', 'hvdev',
               'hvdvcmdl', 'hvlocint', 'hvlocphy', 'hvtargid',
               // kodowanie, strona główna i reklamy sponsorowane
               'ie', 'sloctc', 'sp_csd', 'spLa', 'sp_cr', 'dchild', 'qsid', 'sres', 'cv_ct_cx', 'aaxitk',
               'hsa_cr_id', 'social_share'],
      prefixes: ['pd_rd_', 'pf_rd_'],
      known: ['pd_rd_w', 'pd_rd_wg', 'pd_rd_r', 'pd_rd_i', 'pd_rd_p', 'pd_rd_plhdr', 'pf_rd_p', 'pf_rd_r',
              'pf_rd_s', 'pf_rd_t', 'pf_rd_i', 'pf_rd_m'] },
    { id: 'aliexpress', name: 'AliExpress', domains: ['aliexpress.*'],
      params: ['spm', 'scm', 'gatewayAdapt'],
      prefixes: ['algo_', 'pdp_'],
      known: ['algo_pvid', 'algo_exp_id', 'pdp_npi', 'pdp_ext_f', 'pdp_perf', 'pdp_pi'] },
    { id: 'allegro', name: 'Allegro', domains: ['allegro.pl', 'allegro.cz', 'allegro.sk', 'allegrolokalnie.pl'],
      params: ['reco_id', 'sid'],
      prefixes: ['bi_'],
      known: ['bi_s', 'bi_m', 'bi_c', 'bi_term'] },
    { id: 'ebay', name: 'eBay', domains: ['ebay.*'],
      params: ['_trkparms', '_trksid', 'hash', 'amdata'] },
    { id: 'linkedin', name: 'LinkedIn', domains: ['linkedin.com'],
      params: ['trk', 'trackingId', 'lipi'] }
  ];

  // 3. Reflinki / afiliacja – osobny przełącznik „Usuwaj reflinki”.
  const referral = {
    global: { params: ['aff', 'aff_id', 'affiliate', 'affiliate_id'] },
    sites: [
      { id: 'amazon', domains: ['amazon.*'],
        params: ['tag', 'ascsubtag', 'linkCode', 'linkId', 'creative', 'creativeASIN'] },
      { id: 'aliexpress', domains: ['aliexpress.*'], prefixes: ['aff_'],
        known: ['aff_fcid', 'aff_fsk', 'aff_platform', 'aff_trace_key', 'aff_short_key'] },
      { id: 'ebay', domains: ['ebay.*'],
        params: ['campid', 'customid', 'mkcid', 'mkrid', 'mkevt', 'toolid'] },
      // „ref” tylko tam, gdzie to ewidentnie kod polecający (gdzie indziej bywa funkcjonalny, np. GitHub ?ref=gałąź)
      { id: 'ref', domains: ['binance.com', 'bybit.com', 'banggood.com', 'gearbest.com'],
        params: ['ref', 'ref_id'] }
    ]
  };

  // Wybór wariantu produktu na Amazonie – domyślnie zostaje (opcja „Usuwaj warianty Amazona”).
  const amazonVariants = ['th', 'psc'];

  // 4. Przekierowania – wyciągamy prawdziwy adres z parametru i też go czyścimy.
  //    t.co celowo pominięte: prawdziwy adres zna tylko serwer Twittera.
  const redirects = [
    { domains: ['l.facebook.com', 'lm.facebook.com'], path: '^/l\\.php$', params: ['u'] },
    { domains: ['l.instagram.com'], path: '^/?$', params: ['u'] },
    { domains: ['google.*'], path: '^/url$', params: ['q', 'url'] },
    { domains: ['youtube.com'], path: '^/redirect$', params: ['q'] },
    { domains: ['out.reddit.com'], path: '', params: ['url'] }
  ];

  // Parametry funkcjonalne – ogólne reguły i reflinki nigdy ich nie ruszą.
  // (Reguła konkretnej strony może je wskazać świadomie – np. „t” na X to śledzenie, a na YouTube czas filmu.)
  const protectedParams = ['v', 't', 'list', 'index', 'start', 'q', 'query', 'search', 'page', 'p', 'sort',
                           'filter', 'filters', 'token', 'code', 'state', 'key', 'signature', 'sig', 'auth', 'id'];

  // Nigdy nie dotykamy tych domen (sprawdzanie aktualizacji wtyczki).
  const neverTouch = ['api.github.com'];

  const CL_RULES = { TLDS, global, sites, referral, amazonVariants, redirects, protectedParams, neverTouch };

  if (typeof module !== 'undefined' && module.exports) module.exports = CL_RULES;
  else globalThis.CL_RULES = CL_RULES;
})();
