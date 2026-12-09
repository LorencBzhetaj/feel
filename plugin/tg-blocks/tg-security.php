<?php
/**
 * TG Security — pjesë e TG Blocks: siguri e lehtë.
 * /wp-json/wp/v2/users jep listën e përdoruesve (emrat e hyrjes) për këdo -> ndihmon sulmet me fjalëkalime.
 * Për vizitorët pa hyrje: endpoint-et e përdoruesve hiqen (404). Të kyçurit (wp-admin, Divi Builder, Gutenberg) s'preken.
 * Çaktivizim pa ndryshuar kodin: define( 'TG_SECURITY_DISABLED', true ) te wp-config.php.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function tg_sec_hide_users_endpoints( $endpoints ) {
	if ( defined( 'TG_SECURITY_DISABLED' ) || is_user_logged_in() ) { return $endpoints; }
	foreach ( array_keys( (array) $endpoints ) as $route ) {
		if ( strpos( $route, '/wp/v2/users' ) === 0 ) { unset( $endpoints[ $route ] ); }
	}
	return $endpoints;
}
add_filter( 'rest_endpoints', 'tg_sec_hide_users_endpoints' );

/* ?author=1 ridrejton te /author/<emri-i-hyrjes>/ -> emri i përdoruesit bëhet publik.
   Për vizitorët: arkivat e autorëve dhe ?author= -> 301 te faqja kryesore; autorët jashtë sitemap-it. */
function tg_sec_block_author_enum() {
	if ( defined( 'TG_SECURITY_DISABLED' ) || is_admin() || is_user_logged_in() ) { return; }
	if ( isset( $_GET['author'] ) || is_author() ) {
		wp_safe_redirect( home_url( '/' ), 301 );
		exit;
	}
}
add_action( 'template_redirect', 'tg_sec_block_author_enum', 1 );
add_filter( 'wp_sitemaps_add_provider', function ( $provider, $name ) {
	return ( ! defined( 'TG_SECURITY_DISABLED' ) && $name === 'users' ) ? false : $provider;
}, 10, 2 );

/* versioni i WordPress-it s'del në HTML/feed (<meta name="generator">) */
if ( ! defined( 'TG_SECURITY_DISABLED' ) ) {
	remove_action( 'wp_head', 'wp_generator' );
	add_filter( 'the_generator', '__return_empty_string' );
}
