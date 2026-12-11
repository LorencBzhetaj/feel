<?php
/** 301 nga URL-të e sitit të vjetër (site-redirects.php). Vepron kur faqja s'ekziston (404) ose është arkiv i WP (kategori, tag, autor, datë: lista e vërtetë është /stories/), ndaj s'mbulon kurrë një faqe reale. Çaktivizim: TG_REDIRECTS_DISABLED. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
function tg_redirect_target( $path ) {
	static $m = null;
	if ( $m === null ) { $f = __DIR__ . '/site-redirects.php'; $m = file_exists( $f ) ? (array) include $f : array(); }
	$path = '/' . trim( strtolower( $path ), '/' ) . '/';
	$path = preg_replace( '#/(page/[0-9]+|feed|amp)/$#', '/', $path );
	if ( isset( $m['exact'][ $path ] ) ) { return $m['exact'][ $path ]; }
	foreach ( (array) ( $m['prefix'] ?? array() ) as $pre => $to ) { if ( strpos( $path, $pre ) === 0 ) { return $to; } }
	return '';
}
add_action( 'template_redirect', function () {
	if ( ( defined( 'TG_REDIRECTS_DISABLED' ) && TG_REDIRECTS_DISABLED ) || ! ( is_404() || is_category() || is_tag() || is_author() || is_date() ) ) { return; }
	$to = tg_redirect_target( (string) wp_parse_url( (string) ( $_SERVER['REQUEST_URI'] ?? '/' ), PHP_URL_PATH ) );
	if ( $to !== '' ) { wp_safe_redirect( home_url( $to ), 301, 'TG Redirects' ); exit; }
}, 1 );
