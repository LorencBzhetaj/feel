<?php
/**
 * Plugin Name: TG Blocks
 * Description: Blloqe HTML të ridizajnit nga wp-content/uploads/tg-blocks/ me [tg_block file="emri"], CSS globale (tg-global.css), indeks kërkimi për tekstin e blloqeve, SEO (meta, OG, JSON-LD), shpejtësi, pëlqim GA4, numërues anonim. Konfigurimi: site-config.php.
 * Version: 2.0.0
 * Author: —
 *
 * Kit i ripërdorshëm. Modulet (secili i çaktivizueshëm me një konstante te wp-config.php):
 *   tg-seo.php      TG_SEO_DISABLED       meta description, Open Graph, JSON-LD, noindex faqe të holla, 301 të pastra
 *   tg-perf.php     TG_PERF_DISABLED      header/footer në 1 gjuhë, fonte lokale, sizes=auto, pa jquery-migrate…
 *   tg-consent.php  TG_CONSENT_DISABLED   banner pëlqimi + Google Consent Mode v2 (vetëm kur ka ga4_id)
 *   tg-events.php   TG_EVENTS_DISABLED    ngjarje GA4 (tel/email/WhatsApp/CTA/shkarkime) vetëm me pëlqim
 *   tg-stats.php    TG_STATS_DISABLED     numërues anonim pa cookies + Dashboard -> Statistikat
 *   tg-security.php TG_SECURITY_DISABLED  pa listë përdoruesish në REST, pa ?author=, pa meta generator
 *   tg-media.php    TG_MEDIA_WEBP_DISABLED WebP për fotot e Media Library (harta nga tools/media-webp.js)
 *   optional/tg-forms.php                 FormCraft i vonuar (kopjoje në dosjen kryesore vetëm nëse siti ka FormCraft)
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

/* ===== Konfigurimi ===== */
function tg_cfg_defaults() {
	return array(
		'name' => get_bloginfo( 'name' ), 'logo' => '', 'email' => '', 'telephone' => '', 'whatsapp' => '', 'same_as' => array(),
		'country' => '', 'currency' => 'EUR',
		'langs' => array( 'en' ), 'locales' => array( 'en' => 'en_US' ), 'front_paths' => array(),
		'fonts_google' => '', 'fonts_local' => array(), 'fonts_preload' => array(), 'divi_old_fonts' => array(),
		'global_blocks' => array( 'tg-header', 'tg-footer' ), 'listing_skip' => array( 'tg-header', 'tg-footer', 'page-404' ),
		'read_more' => array( 'en' => 'Read more →' ),
		'schema_map' => array(), 'article_ns' => array( 'tg-post' ), 'offer_types' => array( 'TouristTrip', 'Product', 'Service' ),
		'price_regex' => '', 'canonical_map' => array(), 'bare_host' => '', 'noindex_categories' => false,
		'ga4_id' => '', 'cookie_policy' => array(), 'consent_text' => array(),
		'cta_rules' => array(), 'cta_names' => array(),
	);
}
function tg_cfg( $key ) {
	static $c = null;
	if ( $c === null ) {
		$f    = __DIR__ . '/site-config.php';
		$user = file_exists( $f ) ? (array) include $f : array();
		$c    = array_replace( tg_cfg_defaults(), $user );
	}
	return isset( $c[ $key ] ) ? $c[ $key ] : null;
}
/* gjuhët */
function tg_langs() { $l = (array) tg_cfg( 'langs' ); return $l ? array_values( $l ) : array( 'en' ); }
function tg_lang_primary() { $l = tg_langs(); return $l[0]; }
function tg_is_multilang() { return count( tg_langs() ) > 1 && function_exists( 'pll_current_language' ); }
/* gjuha e faqes aktuale (ose e një posti) — gjithmonë një nga tg_langs() */
function tg_lang( $post_id = 0 ) {
	if ( ! function_exists( 'pll_current_language' ) ) { return tg_lang_primary(); }
	$l = $post_id ? pll_get_post_language( $post_id ) : pll_current_language( 'slug' );
	return in_array( $l, tg_langs(), true ) ? $l : tg_lang_primary();
}
/* teksti i gjuhës nga një array( 'en' => …, 'sq' => … ), me rënie te gjuha kryesore */
function tg_t( $arr, $lang = '' ) {
	$arr  = (array) $arr;
	$lang = $lang ? $lang : tg_lang();
	if ( isset( $arr[ $lang ] ) ) { return $arr[ $lang ]; }
	$p = tg_lang_primary();
	return isset( $arr[ $p ] ) ? $arr[ $p ] : ( $arr ? reset( $arr ) : '' );
}

/* ===== Shortcode ===== */
function tg_block_shortcode( $atts ) {
	$atts = shortcode_atts( array( 'file' => '' ), $atts, 'tg_block' );
	/* siguri: vetëm emra të thjeshtë — asnjë shteg tjetër i serverit s'lexohet */
	$name = preg_replace( '/[^a-z0-9\-_]/i', '', $atts['file'] );
	if ( $name === '' ) { return ''; }
	$path = wp_upload_dir()['basedir'] . '/tg-blocks/' . $name . '.html';
	if ( ! file_exists( $path ) ) {
		return '<!-- tg_block: "' . esc_html( $name ) . '.html" s\'u gjet te uploads/tg-blocks/ -->';
	}
	/* arkiva/feed: blloku i plotë ka lidhje relative që prishen në atë thellësi -> vetëm përmbledhje */
	if ( tg_block_is_listing() && ! in_array( $name, (array) tg_cfg( 'listing_skip' ), true ) ) {
		return tg_block_listing_summary();
	}
	/* komentet HTML = shënime pune (s'dalin publikisht); do_shortcode lejon [fc …] etj. brenda bllokut */
	return do_shortcode( apply_filters( 'tg_block_html', preg_replace( '/<!--(?!\s*\[if).*?-->\s*/s', '', file_get_contents( $path ) ), $name ) );
}
add_shortcode( 'tg_block', 'tg_block_shortcode' );

/* CSS/JS e blloqeve me ?v=<koha e skedarit>: shfletuesi s'mban version të vjetër pas një vendosjeje */
add_filter( 'tg_block_html', function ( $html ) {
	return preg_replace_callback( '#((?:href|src)="/wp-content/uploads/tg-blocks/)([a-z0-9\-]+\.(?:css|js))"#', function ( $m ) {
		$f = wp_upload_dir()['basedir'] . '/tg-blocks/' . $m[2];
		return $m[1] . $m[2] . ( file_exists( $f ) ? '?v=' . filemtime( $f ) : '' ) . '"';
	}, $html );
} );

/* excerpt në memorie për postet me bllok (modulet Blog të Divi shfaqnin "[tg_block…") */
function tg_block_fill_excerpt( $post ) {
	if ( is_admin() || ! ( $post instanceof WP_Post ) || $post->post_excerpt !== '' ) { return; }
	if ( strpos( (string) $post->post_content, '[tg_block' ) === false || ! function_exists( 'tg_seo_block_data' ) ) { return; }
	$d = tg_seo_block_data( $post );
	if ( $d && ! empty( $d['desc'] ) ) { $post->post_excerpt = $d['desc']; }
}
add_action( 'the_post', 'tg_block_fill_excerpt' );

function tg_block_is_listing() {
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) { return false; }
	if ( is_feed() ) { return true; }
	return ! is_singular() && in_the_loop();
}
function tg_block_listing_summary() {
	static $done = array();
	$post = get_post();
	if ( ! $post || isset( $done[ $post->ID ] ) ) { return ''; }
	$done[ $post->ID ] = true;
	$desc = '';
	if ( function_exists( 'tg_seo_block_data' ) ) { $d = tg_seo_block_data( $post ); $desc = $d && ! empty( $d['desc'] ) ? $d['desc'] : ''; }
	$out = $desc !== '' ? '<p class="tg-listing-excerpt">' . esc_html( $desc ) . '</p>' : '';
	return $out . '<p class="tg-listing-more"><a href="' . esc_url( get_permalink( $post ) ) . '">' . esc_html( tg_t( tg_cfg( 'read_more' ), tg_lang( $post->ID ) ) ) . '</a></p>';
}

/* ===== CSS globale + fontet (prioritet 999 = pas temës) ===== */
function tg_blocks_enqueue_assets() {
	if ( tg_cfg( 'fonts_google' ) ) { wp_enqueue_style( 'tg-fonts', tg_cfg( 'fonts_google' ), array(), null ); }
	$up  = wp_upload_dir();
	$css = $up['basedir'] . '/tg-blocks/tg-global.css';
	if ( file_exists( $css ) ) { wp_enqueue_style( 'tg-global', $up['baseurl'] . '/tg-blocks/tg-global.css', array(), filemtime( $css ) ); }
}
add_action( 'wp_enqueue_scripts', 'tg_blocks_enqueue_assets', 999 );

foreach ( array( 'tg-redirects', 'tg-seo', 'tg-consent', 'tg-perf', 'tg-events', 'tg-stats', 'tg-security', 'tg-forms', 'tg-media', 'tg-request' ) as $tg_mod ) {
	if ( file_exists( __DIR__ . '/' . $tg_mod . '.php' ) ) { require_once __DIR__ . '/' . $tg_mod . '.php'; }
}
unset( $tg_mod );

/* ===================================================================
   INDEKSI I KËRKIMIT — post_content ka vetëm [tg_block file="X"], jo tekstin.
   save_post -> teksti i blloqeve te postmeta `_tg_index`; filtrat e WP search e përfshijnë.
=================================================================== */
function tg_block_global_blocks() { return (array) tg_cfg( 'global_blocks' ); }

function tg_block_extract_text( $post_content ) {
	if ( ! preg_match_all( '/\[tg_block[^\]]*file=["\']([a-z0-9\-_]+)["\'][^\]]*\]/i', (string) $post_content, $m ) ) { return ''; }
	$dir   = wp_upload_dir()['basedir'] . '/tg-blocks/';
	$texts = array();
	foreach ( array_unique( $m[1] ) as $name ) {
		if ( in_array( $name, tg_block_global_blocks(), true ) || ! file_exists( $dir . $name . '.html' ) ) { continue; }
		$html = (string) file_get_contents( $dir . $name . '.html' );
		$html = preg_replace( array( '#<style[^>]*>.*?</style>#is', '#<script[^>]*>.*?</script>#is', '#<!--.*?-->#s' ), ' ', $html );
		/* tekst që s'duhet kërkuar (p.sh. rezervuar i fshehur me karta): <template data-tg-noindex>…</template> */
		$html = preg_replace( '#<template\b[^>]*\sdata-tg-noindex[^>]*>.*?</template>#is', ' ', $html );
		$txt  = preg_replace( '/\s+/u', ' ', trim( html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' ) ) );
		if ( $txt !== '' ) { $texts[] = $txt; }
	}
	return implode( ' ', $texts );
}

function tg_block_index_post( $post_id, $post ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) { return; }
	if ( ! in_array( $post->post_type, array( 'post', 'page' ), true ) ) { return; }
	$text = ( $post->post_status === 'publish' && strpos( (string) $post->post_content, '[tg_block' ) !== false ) ? tg_block_extract_text( $post->post_content ) : '';
	if ( $text !== '' ) { update_post_meta( $post_id, '_tg_index', $text ); } else { delete_post_meta( $post_id, '_tg_index' ); }
}
add_action( 'save_post', 'tg_block_index_post', 20, 2 );

function tg_block_search_active( $q ) {
	if ( ! ( $q instanceof WP_Query ) || ! $q->is_search() ) { return false; }
	if ( $q->get( 'tg_suggest' ) ) { return true; }
	return $q->is_main_query() && ! is_admin();
}

/* Fut "OR <meta>" BRENDA grupit të parë të search-it. Për vizitorët WP shton pas grupit
   " AND (post_password = '')" -> kllapa mbyllëse gjendet duke numëruar thellësinë (jo regex greedy). */
function tg_block_inject_or( $search, $or_sql ) {
	$start = strpos( $search, '(' );
	if ( $start === false ) { return $search; }
	$depth = 0; $in_q = false; $len = strlen( $search );
	for ( $i = $start; $i < $len; $i++ ) {
		$c = $search[ $i ];
		if ( $in_q ) { if ( $c === '\\' ) { $i++; continue; } if ( $c === "'" ) { $in_q = false; } continue; }
		if ( $c === "'" ) { $in_q = true; continue; }
		if ( $c === '(' ) { $depth++; }
		elseif ( $c === ')' && --$depth === 0 ) {
			$inner = substr( $search, $start + 1, $i - $start - 1 );
			return substr( $search, 0, $start ) . '( (' . $inner . ') OR ' . $or_sql . ' )' . substr( $search, $i + 1 );
		}
	}
	return $search;
}
add_filter( 'posts_join', function ( $join, $q ) {
	global $wpdb;
	if ( tg_block_search_active( $q ) ) { $join .= " LEFT JOIN {$wpdb->postmeta} tg_idx ON ( {$wpdb->posts}.ID = tg_idx.post_id AND tg_idx.meta_key = '_tg_index' ) "; }
	return $join;
}, 10, 2 );
add_filter( 'posts_search', function ( $search, $q ) {
	global $wpdb;
	if ( ! tg_block_search_active( $q ) || $search === '' ) { return $search; }
	$terms = ! empty( $q->query_vars['search_terms'] ) ? $q->query_vars['search_terms'] : array( $q->query_vars['s'] );
	$parts = array();
	foreach ( $terms as $t ) { $parts[] = $wpdb->prepare( 'tg_idx.meta_value LIKE %s', '%' . $wpdb->esc_like( $t ) . '%' ); }
	return $parts ? tg_block_inject_or( $search, '(' . implode( ' AND ', $parts ) . ')' ) : $search;
}, 10, 2 );
add_filter( 'posts_groupby', function ( $groupby, $q ) {
	global $wpdb;
	return tg_block_search_active( $q ) ? "{$wpdb->posts}.ID" : $groupby;
}, 10, 2 );

/* Reindeksim (admin): /wp-admin/?tg_reindex=1  ose  wp eval "print_r(tg_block_reindex_all());" */
function tg_block_reindex_all() {
	$posts = get_posts( array( 'numberposts' => -1, 'post_type' => array( 'post', 'page' ), 'post_status' => 'publish', 'lang' => '', 'suppress_filters' => true ) );
	$with = 0; $ok = 0; $empty = array();
	foreach ( $posts as $p ) {
		if ( strpos( (string) $p->post_content, '[tg_block' ) === false ) { continue; }
		$with++;
		$text = tg_block_extract_text( $p->post_content );
		if ( $text !== '' ) { update_post_meta( $p->ID, '_tg_index', $text ); $ok++; } else { delete_post_meta( $p->ID, '_tg_index' ); $empty[] = $p->post_name; }
	}
	return array( 'pages_with_tg_block' => $with, 'indexed' => $ok, 'empty' => $empty );
}
function tg_block_do_reindex() {
	if ( ! isset( $_GET['tg_reindex'] ) || ! current_user_can( 'manage_options' ) ) { return; }
	header( 'Content-Type: application/json; charset=utf-8' );
	header( 'Cache-Control: no-store' );
	echo wp_json_encode( array( 'reindexed' => true ) + tg_block_reindex_all(), JSON_UNESCAPED_UNICODE );
	exit;
}
add_action( 'template_redirect', 'tg_block_do_reindex' );
add_action( 'admin_init', 'tg_block_do_reindex' );
