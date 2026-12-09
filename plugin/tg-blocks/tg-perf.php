<?php
/**
 * TG Perf — pjesë e TG Blocks. Ul punën e shfletuesit pa ndryshuar pamjen.
 *  1) Header/footer dygjuhësh: del VETËM varianti i gjuhës së faqes (klasat tg-head--<lang> / tg-foot--<lang>).
 *  2) Fontet e vjetra të Divi Theme Customizer ('divi_old_fonts') s'ngarkohen kur janë të vetmet në lidhje.
 *  3) CSS-ja e FormCraft vetëm në faqet me [fc …] (nëse plugin-i ekziston).
 *  4) Fontet nga serveri ('fonts_local' -> uploads/tg-blocks/fonts/) + preload, në vend të Google Fonts.
 *  5) mediaelement (video/audio WP) vetëm kur faqja ka video/audio.
 *  6) jquery-migrate jo për vizitorët (mbahet: wp-admin, të kyçurit, faqet me FormCraft, TG_KEEP_JQMIGRATE).
 *     KUJDES: testo çdo lloj faqeje me Migrate të bllokuar para se ta lësh aktiv (paralajmërimet JQMIGRATE në konsolë).
 *  7) sizes="auto, …" te <img loading="lazy" srcset> e blloqeve (Chrome mat gjerësinë reale). Klasa tg-nat = përjashtim.
 *  8) Viewport i Divi pa "maximum-scale=1, user-scalable=0" (zmadhimi lejohet — WCAG 1.4.4). TG_KEEP_DIVI_VIEWPORT.
 * Çaktivizim: define( 'TG_PERF_DISABLED', true ).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( defined( 'TG_PERF_DISABLED' ) && TG_PERF_DISABLED ) { return; }

function tg_perf_builder_on() { return function_exists( 'et_core_is_fb_enabled' ) && et_core_is_fb_enabled(); }

/* 1) Header/footer vetëm në gjuhën e faqes */
function tg_perf_lang_only( $html, $name ) {
	if ( ! in_array( $name, array( 'tg-header', 'tg-footer' ), true ) || is_admin() || ! tg_is_multilang() ) { return $html; }
	$lang = pll_current_language( 'slug' );
	if ( ! in_array( $lang, tg_langs(), true ) ) { return $html; }
	list( $tag, $ns ) = $name === 'tg-header' ? array( 'header', 'tg-head' ) : array( 'footer', 'tg-foot' );
	$out = $html;
	foreach ( tg_langs() as $other ) {
		if ( $other === $lang ) { continue; }
		$o = preg_replace( '#<' . $tag . ' class="' . $ns . ' ' . $ns . '--' . $other . '"[^>]*>.*?</' . $tag . '>\s*#s', '', $out, 1, $n );
		if ( $o === null || $n !== 1 ) { return $html; }   // struktura s'pritej -> mos prek asgjë
		$out = $o;
	}
	return str_replace( 'class="' . $ns . ' ' . $ns . '--' . $lang . '"', 'class="' . $ns . ' ' . $ns . '--' . $lang . ' ' . $ns . '--only"', $out )
		. '<style>html body .' . $ns . '.' . $ns . '--only{display:block!important}</style>';
}
add_filter( 'tg_block_html', 'tg_perf_lang_only', 10, 2 );

/* 2) Fontet e vjetra të Divi-t */
function tg_perf_old_fonts_src( $src ) {
	$old = (array) tg_cfg( 'divi_old_fonts' );
	if ( ! $old || ! preg_match( '/[?&](?:#038;)?family=([^&]+)/', html_entity_decode( (string) $src ), $m ) ) { return false; }
	foreach ( explode( '|', urldecode( $m[1] ) ) as $fam ) {
		$fam = trim( strtok( $fam, ':' ) );
		if ( $fam !== '' && ! in_array( $fam, $old, true ) ) { return false; }
	}
	return true;
}
function tg_perf_drop_old_fonts() {
	if ( is_admin() || tg_perf_builder_on() ) { return; }
	$s = wp_styles();
	foreach ( array( 'et-builder-googlefonts-cached', 'et-builder-googlefonts' ) as $h ) {
		if ( wp_style_is( $h, 'enqueued' ) && ! empty( $s->registered[ $h ] ) && tg_perf_old_fonts_src( $s->registered[ $h ]->src ) ) { wp_dequeue_style( $h ); }
	}
}
add_action( 'wp_enqueue_scripts', 'tg_perf_drop_old_fonts', 1000 );
add_action( 'wp_footer', 'tg_perf_drop_old_fonts', 5 );
/* Divi e printon "et-builder-googlefonts" vetë në fund të <head> -> hiqet te etiketa */
add_filter( 'style_loader_tag', function ( $tag, $handle, $href ) {
	if ( in_array( $handle, array( 'et-builder-googlefonts', 'et-builder-googlefonts-cached' ), true ) && ! is_admin() && ! tg_perf_builder_on() && tg_perf_old_fonts_src( $href ) ) { return ''; }
	return $tag;
}, 10, 3 );

/* 3) FormCraft: CSS vetëm ku ka formular */
function tg_perf_page_has_form() {
	if ( ! empty( $GLOBALS['tg_fc_rendering'] ) ) { return true; }
	if ( function_exists( 'tg_fc_page_lazy' ) && tg_fc_page_lazy() ) { return false; }
	if ( ! is_singular() ) { return false; }
	$c = (string) get_post_field( 'post_content', get_queried_object_id() );
	if ( strpos( $c, '[fc' ) !== false ) { return true; }
	if ( preg_match_all( '/\[tg_block[^\]]*file=["\']([a-z0-9\-_]+)["\']/i', $c, $m ) ) {
		$dir = wp_upload_dir()['basedir'] . '/tg-blocks/';
		foreach ( array_unique( $m[1] ) as $n ) {
			if ( file_exists( $dir . $n . '.html' ) && strpos( (string) file_get_contents( $dir . $n . '.html' ), '[fc' ) !== false ) { return true; }
		}
	}
	return false;
}
add_action( 'wp_enqueue_scripts', function () {
	if ( is_admin() || tg_perf_page_has_form() || tg_perf_builder_on() ) { return; }
	wp_dequeue_style( 'formcraft-common' );
	wp_dequeue_style( 'formcraft-form' );
}, 1000 );
/* rezervë: formular i papritur (p.sh. në modul Divi) -> CSS + Migrate në fund të faqes */
add_filter( 'do_shortcode_tag', function ( $out, $tag ) {
	if ( $tag === 'fc' && ! is_admin() ) {
		foreach ( array( 'formcraft-common', 'formcraft-form' ) as $h ) { if ( wp_style_is( $h, 'registered' ) && ! wp_style_is( $h, 'done' ) ) { wp_enqueue_style( $h ); } }
		if ( wp_script_is( 'jquery-migrate', 'registered' ) && ! wp_script_is( 'jquery-migrate', 'done' ) ) { wp_enqueue_script( 'jquery-migrate' ); }
	}
	return $out;
}, 10, 2 );

/* 4) Fontet lokale (licencë OFL): pa lidhje me Google, layout më i qetë; pa skedarët -> Google si më parë */
function tg_perf_local_fonts_ok() {
	static $ok = null;
	if ( $ok === null ) {
		$faces = (array) tg_cfg( 'fonts_local' );
		$dir   = wp_upload_dir()['basedir'] . '/tg-blocks/fonts/';
		$ok    = (bool) $faces;
		foreach ( $faces as $f ) { if ( ! file_exists( $dir . $f[2] ) ) { $ok = false; break; } }
	}
	return $ok;
}
add_action( 'wp_enqueue_scripts', function () { if ( ! is_admin() && tg_perf_local_fonts_ok() ) { wp_dequeue_style( 'tg-fonts' ); } }, 1001 );
add_action( 'wp_head', function () {
	if ( is_admin() || ! tg_perf_local_fonts_ok() ) { return; }
	$url = wp_upload_dir()['baseurl'] . '/tg-blocks/fonts/';
	foreach ( (array) tg_cfg( 'fonts_preload' ) as $p ) {
		echo '<link rel="preload" href="' . esc_url( $url . $p ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
	}
	$css = '';
	foreach ( (array) tg_cfg( 'fonts_local' ) as $f ) {
		$css .= "@font-face{font-family:'" . $f[0] . "';font-style:normal;font-weight:" . $f[1] . ';font-display:swap;src:url(' . esc_url( $url . $f[2] ) . ") format('woff2')" . ( ! empty( $f[3] ) ? ';unicode-range:' . $f[3] : '' ) . '}';
	}
	echo '<style id="tg-fonts-local">' . $css . "</style>\n";
}, 2 );

/* 5) mediaelement vetëm kur ka video/audio */
function tg_perf_page_has_media() {
	if ( ! is_singular() ) { return true; }
	$c = (string) get_post_field( 'post_content', get_queried_object_id() );
	foreach ( array( '[video', '[audio', '[playlist', '<video', '<audio', 'wp-block-video', 'wp-block-audio', '[embed', 'et_pb_video', 'et_pb_audio' ) as $k ) {
		if ( stripos( $c, $k ) !== false ) { return true; }
	}
	return false;
}
function tg_perf_drop_mediaelement() {
	if ( is_admin() || tg_perf_builder_on() || tg_perf_page_has_media() ) { return; }
	foreach ( array( 'wp-mediaelement', 'mediaelement' ) as $h ) { wp_dequeue_style( $h ); }
	foreach ( array( 'wp-mediaelement', 'mediaelement', 'mediaelement-core', 'mediaelement-migrate' ) as $h ) { wp_dequeue_script( $h ); }
}
add_action( 'wp_enqueue_scripts', 'tg_perf_drop_mediaelement', 1001 );
add_action( 'wp_footer', 'tg_perf_drop_mediaelement', 5 );

/* 6) jQuery Migrate */
add_action( 'wp_enqueue_scripts', function () {
	if ( is_admin() || is_user_logged_in() || defined( 'TG_KEEP_JQMIGRATE' ) || tg_perf_builder_on() || tg_perf_page_has_form() ) { return; }
	$s = wp_scripts();
	if ( isset( $s->registered['jquery'] ) ) { $s->registered['jquery']->deps = array_values( array_diff( (array) $s->registered['jquery']->deps, array( 'jquery-migrate' ) ) ); }
}, 1001 );

/* 7) sizes="auto, …" */
function tg_perf_sizes_auto( $html, $name ) {
	if ( is_admin() || defined( 'TG_NO_SIZES_AUTO' ) || in_array( $name, tg_block_global_blocks(), true ) || strpos( $html, 'loading="lazy"' ) === false ) { return $html; }
	$out = preg_replace_callback( '#<img\b[^>]*>#i', function ( $m ) {
		$t = $m[0];
		if ( strpos( $t, 'loading="lazy"' ) === false || strpos( $t, 'srcset="' ) === false || ! preg_match( '#\ssizes="(?!auto)#', $t ) ) { return $t; }
		/* fotot me width:auto (madhësia sipas fotos) -> sizes=auto do t'u jepte 300x150 px para ngarkimit */
		if ( preg_match( '#\sclass="[^"]*\btg-nat\b#', $t ) ) { return $t; }
		return preg_replace( '#\ssizes="#', ' sizes="auto, ', $t, 1 );
	}, $html );
	return $out === null ? $html : $out;
}
add_filter( 'tg_block_html', 'tg_perf_sizes_auto', 20, 2 );

/* 8) Viewport */
add_action( 'wp_head', function () {
	if ( is_admin() || defined( 'TG_KEEP_DIVI_VIEWPORT' ) ) { return; }
	if ( has_action( 'wp_head', 'et_add_viewport_meta' ) ) {
		remove_action( 'wp_head', 'et_add_viewport_meta' );
		echo '<meta name="viewport" content="width=device-width, initial-scale=1.0">' . "\n";
	}
}, 0 );
