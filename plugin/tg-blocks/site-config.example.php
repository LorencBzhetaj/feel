<?php
/**
 * KONFIGURIMI I SITIT — kopjoje si site-config.php (në të njëjtën dosje) dhe plotësoje.
 * Çdo vlerë që lihet jashtë merr vlerën e paracaktuar nga tg_cfg_defaults() te tg-blocks.php.
 * Asgjë këtu s'shpiket: plotëso VETËM me të dhëna të konfirmuara nga klienti / faqja origjinale.
 */
return array(

	/* ---- Identiteti (JSON-LD Organization, og:site_name) ---- */
	'name'      => 'Emri i Sitit',
	'logo'      => '',                 // shtegu brenda uploads, p.sh. '2026/01/logo.png' ('' = pa logo në JSON-LD)
	'email'     => '',                 // p.sh. 'info@example.com'
	'telephone' => '',                 // format ndërkombëtar, p.sh. '+355690000000'
	'whatsapp'  => '',                 // vetëm shifra, p.sh. '355690000000' ('' = pa WhatsApp)
	'same_as'   => array(),            // profilet sociale (URL të plota)
	'country'   => '',                 // ISO-2 për adresat në JSON-LD, p.sh. 'AL'
	'currency'  => 'EUR',

	/* ---- Gjuhët (Polylang). Njëgjuhësh: lëre 'langs' me një gjuhë. ---- */
	'langs'     => array( 'en' ),      // e para = gjuha kryesore (x-default). Dygjuhësh: array( 'en', 'sq' )
	'locales'   => array( 'en' => 'en_US', 'sq' => 'sq_AL' ),
	/* shtegu i homepage-it të gjuhës së dytë (për 301 të /page/N/), p.sh. array( 'sq' => 'sq/fillimi' ) */
	'front_paths' => array(),

	/* ---- Fontet ---- */
	'fonts_google' => 'https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&family=Inter:wght@400;500;600&display=swap',
	/* fontet nga serveri (uploads/tg-blocks/fonts/). Bosh = Google Fonts. Format: array( familja, pesha, skedari, unicode-range ) */
	'fonts_local'   => array(),
	'fonts_preload' => array(),        // skedarët (nga fonts_local) që marrin <link rel=preload>
	/* familjet e vjetra të Divi Theme Customizer që s'duhen më (lidhja hiqet vetëm kur përmban VETËM këto) */
	'divi_old_fonts' => array(),

	/* ---- Blloqet ---- */
	'global_blocks' => array( 'tg-header', 'tg-footer' ),                       // s'indeksohen për kërkim, s'kanë SEO
	'listing_skip'  => array( 'tg-header', 'tg-footer', 'page-404' ),           // dalin të plota edhe në arkiva
	'read_more'     => array( 'en' => 'Read more →', 'sq' => 'Lexo më shumë →' ),

	/* ---- SEO ---- */
	/* namespace i bllokut (klasa e parë tg-xxx) -> lloji schema.org. Shto/hiq sipas sitit. */
	'schema_map' => array(
		// 'tg-stay' => 'LodgingBusiness',
		// 'tg-tour' => 'TouristTrip',
		// 'tg-att'  => 'TouristAttraction',
		// 'tg-dst'  => 'TouristDestination',
		// 'tg-rest' => 'Restaurant',     // me telefon/adresë/geo nga blloku (shih tg-seo.php)
	),
	'article_ns'   => array( 'tg-post' ),   // blloqe që janë artikuj (BlogPosting + og:type article)
	'offer_types'  => array( 'TouristTrip', 'Product', 'Service' ),   // llojet që marrin Offer kur blloku ka çmim
	/* çmimi "nga": regex mbi HTML-në e bllokut, grupi 1 = numri. Bosh = pa çmim në JSON-LD. */
	'price_regex'  => '',               // p.sh. '#class="tg-tour__price-badge"[^>]*>.*?&euro;\s*(\d+)#s'
	/* URL alternative të të njëjtës faqe: 'shteg/i-dyte' => 'shteg/kanonik' (pa / në fillim/fund) */
	'canonical_map' => array(),
	/* host-i i vjetër i shkruar pa protokoll në poste ("www.example.com/...") -> lidhet te home_url() */
	'bare_host'    => '',               // p.sh. 'www.example.com'
	/* arkivat e kategorive noindex,follow + jashtë sitemap-it (kur dublojnë hub-et e ridizajnuara) */
	'noindex_categories' => false,

	/* ---- Pëlqimi + GA4 ---- */
	'ga4_id'        => '',              // p.sh. 'G-XXXXXXXXXX' ('' = s'ngarkohet GA4; banner-i shfaqet vetëm kur ka ID)
	'cookie_policy' => array( 'en' => '/cookie-policy/' ),   // shtegu i faqes së politikës për çdo gjuhë
	'consent_text'  => array(
		'en' => array( 'title' => 'Cookies', 'text' => 'We use Google Analytics cookies to understand how the website is used, only if you agree. Necessary cookies are always on.', 'more' => 'Cookie Policy', 'accept' => 'Accept', 'reject' => 'Reject', 'label' => 'Cookie consent' ),
		'sq' => array( 'title' => 'Cookies', 'text' => 'Përdorim cookies të Google Analytics për të kuptuar si përdoret faqja, vetëm nëse jeni dakord. Cookies e nevojshme janë gjithmonë aktive.', 'more' => 'Politika e Cookies', 'accept' => 'Pranoj', 'reject' => 'Refuzoj', 'label' => 'Pëlqimi për cookies' ),
	),

	/* ---- Ngjarjet (GA4 me pëlqim + numëruesi anonim) ---- */
	/* klikime CTA: regex mbi href (ose klasë) -> emri i CTA-së. Emrat duhet të jenë edhe te 'cta_names'. */
	'cta_rules' => array(
		// array( 'href' => '#/(contact-us|kontaktoni)/?(\?|#|$)#', 'cta' => 'contact' ),
		// array( 'class' => 'tg-tour__sticky-book', 'cta' => 'book' ),
	),
	'cta_names' => array( 'contact' ),
);
