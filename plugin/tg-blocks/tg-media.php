<?php
/**
 * TG Media — pjesë e TG Blocks.
 * Fotot e Media Library (postet e blogut, modulet Divi, faqet e vjetra) shërbehen si WebP kur kemi kopjen:
 * HTML-ja e faqes (dhe REST-i i fotove për kartat e blogut) merr URL-në e WebP-së te uploads/tg-img/m/.
 *  - Pse jo me .htaccess ("Accept: image/webp"): Cloudflare ruan një version për URL (s'e respekton Vary në planin falas).
 *  - Lista: tg-media-webp.php (gjeneruar nga tools/media-webp.js; vetëm fotot që dalin ≥10% më të vogla).
 *  - S'preken: <meta> (og:image për Facebook etj.), JSON-LD, lidhjet href (shkarkimi i fotos origjinale),
 *    wp-admin, redaktori (të kyçurit), feed-et. WebP-ja shtohet vetëm nëse skedari ekziston në server.
 * Çaktivizim: define( 'TG_MEDIA_WEBP_DISABLED', true ) te wp-config.php.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( defined( 'TG_MEDIA_WEBP_DISABLED' ) && TG_MEDIA_WEBP_DISABLED ) { return; }

function tg_media_map() {
	static $map = null;
	if ( $map === null ) {
		$f   = __DIR__ . '/tg-media-webp.php';
		$map = file_exists( $f ) ? (array) include $f : array();
	}
	return $map;
}
/* shtegu i dekoduar (p.sh. "2020/07/foto.jpg") -> URL-ja e WebP-së, ose '' */
function tg_media_webp_for( $rel ) {
	static $base = null, $dir = null, $seen = array();
	$map = tg_media_map();
	$rel = rawurldecode( $rel );
	if ( ! isset( $map[ $rel ] ) ) { return ''; }
	if ( $base === null ) { $u = wp_upload_dir(); $base = $u['baseurl'] . '/tg-img/'; $dir = $u['basedir'] . '/tg-img/'; }
	if ( ! isset( $seen[ $rel ] ) ) { $seen[ $rel ] = file_exists( $dir . $map[ $rel ] ); }
	return $seen[ $rel ] ? $base . $map[ $rel ] : '';
}
function tg_media_rewrite( $html ) {
	if ( ! is_string( $html ) || $html === '' || strpos( $html, 'wp-content/uploads/' ) === false || ! tg_media_map() ) { return $html; }
	$re = '#<meta\b[^>]*>|<script\b[^>]*application/ld\+json[^>]*>.*?</script>|\shref=(["\'])[^"\']*\1'
		. '|(?:https?://[^"\'\s(),]+?/|(?:\.\./)+|/)wp-content/uploads/((?!tg-img/)[^"\'\s(),<>?]+?\.(?:jpe?g|png))(?=["\'\s),<>?&])#is';
	$out = preg_replace_callback( $re, function ( $m ) {
		if ( empty( $m[2] ) ) { return $m[0]; }                        // meta / ld+json / href: të paprekura
		$w = tg_media_webp_for( $m[2] );
		return $w !== '' ? $w : $m[0];
	}, $html );
	return $out === null ? $html : $out;
}
function tg_media_active() {
	if ( is_admin() || wp_doing_ajax() || is_feed() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || is_user_logged_in() ) { return false; }
	if ( function_exists( 'et_core_is_fb_enabled' ) && et_core_is_fb_enabled() ) { return false; }
	return true;
}
/* faqja e plotë (nën cache-in e WP Super Cache: ai ruan HTML-në tashmë të ndryshuar) */
add_action( 'template_redirect', function () {
	if ( tg_media_active() && tg_media_map() ) { ob_start( 'tg_media_rewrite' ); }
}, 1 );

/* REST: miniaturat e posteve (kartat që marrin foton kryesore me REST) */
add_filter( 'rest_prepare_attachment', function ( $res ) {
	if ( is_user_logged_in() || ! ( $res instanceof WP_REST_Response ) ) { return $res; }
	$d   = $res->get_data();
	$fix = function ( $u ) {
		if ( ! is_string( $u ) || ! preg_match( '#/wp-content/uploads/((?!tg-img/)[^?]+\.(?:jpe?g|png))$#i', $u, $m ) ) { return $u; }
		$w = tg_media_webp_for( $m[1] );
		return $w !== '' ? $w : $u;
	};
	if ( isset( $d['source_url'] ) ) { $d['source_url'] = $fix( $d['source_url'] ); }
	if ( ! empty( $d['media_details']['sizes'] ) && is_array( $d['media_details']['sizes'] ) ) {
		foreach ( $d['media_details']['sizes'] as $k => $s ) {
			if ( isset( $s['source_url'] ) ) { $d['media_details']['sizes'][ $k ]['source_url'] = $fix( $s['source_url'] ); }
		}
	}
	$res->set_data( $d );
	return $res;
}, 20 );
