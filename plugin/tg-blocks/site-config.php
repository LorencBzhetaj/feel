<?php
/**
 * KONFIGURIMI — feelalbania.com. Vetëm të dhëna të konfirmuara (CLAUDE.md → Vendime specifike, 2026-12-09).
 */
return array(

	/* ---- Identiteti ---- */
	'name'      => 'Feel Albania',
	'logo'      => 'tg-img/brand/logo.png',
	'email'     => 'info@feel-albania.com',
	'telephone' => '+355695567089',
	'whatsapp'  => '355683388205',
	'same_as'   => array(
		'https://www.facebook.com/FeelAlbania',
		'https://www.instagram.com/feelalbania/',
		'https://twitter.com/feelalbania',
		'https://www.youtube.com/user/iFeelAlbania',
		'https://www.linkedin.com/company/feel-albania/',
		'https://www.tripadvisor.com/Attraction_Review-g294446-d17431293-Reviews-Feel_Albania-Tirana_Tirana_County.html',
	),
	'country'   => 'AL',
	'currency'  => 'EUR',

	'langs'     => array( 'en' ),
	'locales'   => array( 'en' => 'en_US' ),
	'front_paths' => array(),

	/* ---- Fontet (Montserrat për sy nga template-i — PA KONFIRMUAR; Kaushan Script për sloganin) ---- */
	'fonts_google' => 'https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Montserrat:wght@400;500;600;700;800&display=swap',
	'fonts_local'   => array(),
	'fonts_preload' => array(),
	'divi_old_fonts' => array(),

	/* ---- Blloqet ---- */
	'global_blocks' => array( 'tg-header', 'tg-footer' ),
	'listing_skip'  => array( 'tg-header', 'tg-footer', 'page-404' ),
	'read_more'     => array( 'en' => 'Read more →' ),

	/* ---- SEO ---- */
	'schema_map' => array(
		'tg-tour' => 'TouristTrip',
		'tg-dest' => 'TouristDestination',
	),
	'article_ns'   => array( 'tg-post' ),
	'offer_types'  => array( 'TouristTrip', 'Product', 'Service' ),
	'price_regex'  => '#data-price-from="(\d+)"#',
	'canonical_map' => array(),
	'bare_host'    => '',
	'noindex_categories' => false,

	/* ---- Pëlqimi + GA4 (pa GA4 tani: s'ka ID të re) ---- */
	'ga4_id'        => '',
	'cookie_policy' => array( 'en' => '/privacy/' ),
	'consent_text'  => array(),

	/* ---- Ngjarjet ---- */
	'cta_rules' => array(
		array( 'class' => 'tg-tour__ask', 'cta' => 'ask_tour' ),
		array( 'href' => '#wa\.me/#', 'cta' => 'whatsapp' ),
	),
	'cta_names' => array( 'ask_tour', 'whatsapp' ),

	/* ---- Formulari i kërkesës (tg-request.php) ----
	   'request_to' = ku vijnë kërkesat. Live: info@feel-albania.com (vendim 2026-12-09).
	   Në staging (WP_ENVIRONMENT_TYPE != production) dërgohen te admin_email, jo te info@. */
	'request_to'      => 'info@feel-albania.com',
	'request_subject' => 'New tour request',
);
