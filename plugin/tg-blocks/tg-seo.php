<?php
/**
 * TG SEO — pjesë e TG Blocks. Shton në <head> ato që Divi s'i jep:
 *   - <meta name="description">  = fjalia hyrëse REALE e bllokut (ose data-seo-desc), max ~158 shkronja
 *   - Open Graph + Twitter card  = titulli, përshkrimi, foto e hero-s (ose featured image)
 *   - JSON-LD                    = Organization + WebSite (homepage), BreadcrumbList (nga …__crumbs i bllokut),
 *                                  lloji sipas namespace-it (schema_map te site-config.php), BlogPosting për artikujt
 *   - <title> nga data-seo-title (vetëm kur ekziston), preload i fotos hero, noindex për faqe të holla,
 *     sitemap pa to, hreflang x-default, 301 për ?lang= dhe /page/N/ të homepage-it.
 * Asnjë tekst i shpikur: gjithçka lexohet nga blloku ose nga posti.
 *
 * KONVENCIONET E BLLOKUT që lexohen (namespace = klasa e parë "tg-xxx" e bllokut):
 *   rrënja:  data-seo-title="…"  data-seo-desc="…"  data-seo-noindex="1"  data-seo-type="Restaurant|none"
 *            data-seo-tel="+…"  data-seo-addr="Rruga…"  (biznes lokal; përndryshe telefoni = lidhja e parë tel:)
 *   përshkrimi: <p class="tg-x__lead|__sub|__intro"> → paragrafi i parë ≥70/≥40 shkronja → 3 pikat e para → __kick
 *   breadcrumb: <nav class="tg-x__crumbs"><a href="../">Home</a> …</nav>   foto kryesore: <img class="…hero…">
 *   koordinatat: data-lat="…" data-lng="…"
 * Çaktivizohet vetë nëse ka Yoast / Rank Math / AIOSEO / SEOPress / TSF, ose me define('TG_SEO_DISABLED', true).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function tg_seo_disabled() {
	return ( defined( 'TG_SEO_DISABLED' ) && TG_SEO_DISABLED )
		|| defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'AIOSEO_VERSION' )
		|| defined( 'SEOPRESS_VERSION' ) || defined( 'THE_SEO_FRAMEWORK_VERSION' );
}

function tg_seo_txt( $s ) {
	$s = html_entity_decode( wp_strip_all_tags( (string) $s ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	return trim( preg_replace( '/\s+/u', ' ', $s ) );
}
/* shkurto te fundi i fjalisë (nëse ka) ose te fjala, max $n shkronja */
function tg_seo_cut( $s, $n = 158 ) {
	if ( mb_strlen( $s ) <= $n ) { return $s; }
	$c = mb_substr( $s, 0, $n );
	$d = mb_strrpos( $c, '. ' );
	if ( $d !== false && $d > 90 ) { return mb_substr( $c, 0, $d + 1 ); }
	$sp = mb_strrpos( $c, ' ' );
	return rtrim( mb_substr( $c, 0, $sp ? $sp : $n ), ",;:—–- " ) . '…';
}

function tg_seo_empty_data() {
	return array( 'ns' => '', 'h1' => '', 'desc' => '', 'img' => '', 'crumbs' => array(), 'price' => '', 'hero' => array(),
		'seo_title' => '', 'seo_desc' => '', 'noindex' => '', 'type' => '', 'tel' => '', 'addr' => '', 'geo' => array() );
}

/* Nxjerr nga HTML-ja e një blloku: namespace, H1, përshkrim, foto, breadcrumb, çmim, të dhëna biznesi */
function tg_seo_extract_html( $h ) {
	$h = preg_replace( array( '#<!--.*?-->#s', '#<style[^>]*>.*?</style>#is', '#<script[^>]*>.*?</script>#is' ), '', $h );
	$r = tg_seo_empty_data();
	$attr = function ( $name ) use ( $h ) { return preg_match( '#\sdata-seo-' . $name . '="([^"]*)"#', $h, $m ) ? tg_seo_txt( $m[1] ) : ''; };
	$r['seo_title'] = $attr( 'title' );
	$r['seo_desc']  = $attr( 'desc' );
	$r['type']      = $attr( 'type' );
	$r['addr']      = $attr( 'addr' );
	$r['tel']       = $attr( 'tel' );
	if ( preg_match( '#\sdata-seo-noindex="1"#', $h ) ) { $r['noindex'] = '1'; }
	if ( $r['tel'] === '' && preg_match( '#href="tel:([0-9+]{6,20})"#', $h, $m ) ) { $r['tel'] = preg_replace( '/^00/', '+', $m[1] ); }
	if ( preg_match( '#data-lat="(-?[0-9.]+)"\s+data-lng="(-?[0-9.]+)"#', $h, $m ) ) { $r['geo'] = array( (float) $m[1], (float) $m[2] ); }

	/* foto hero me srcset -> <link rel="preload"> (LCP) */
	if ( preg_match( '#<img\b[^>]*class="[^"]*hero[^"]*"[^>]*>#i', $h, $m ) && preg_match( '#\ssrcset="([^"]+)"#', $m[0], $ss ) && preg_match( '#\ssrc="([^"]+)"#', $m[0], $sr ) ) {
		$r['hero'] = array( $sr[1], $ss[1], preg_match( '#\ssizes="([^"]+)"#', $m[0], $s2 ) ? $s2[1] : '100vw' );
	}
	if ( preg_match( '/class="(tg-[a-z0-9]+)[" ]/', $h, $m ) ) { $r['ns'] = $m[1]; }
	if ( preg_match( '#<h1\b[^>]*>(.*?)</h1>#is', $h, $m ) ) { $r['h1'] = tg_seo_txt( $m[1] ); }

	if ( preg_match( '#<p class="tg-[a-z0-9]+__(?:lead|sub|intro)\b[^"]*"[^>]*>(.*?)</p>#is', $h, $m ) && mb_strlen( tg_seo_txt( $m[1] ) ) >= 40 ) {
		$r['desc'] = tg_seo_txt( $m[1] );
	}
	if ( $r['desc'] === '' && preg_match_all( '#<p\b[^>]*>(.*?)</p>#is', $h, $ps ) ) {
		foreach ( array( 70, 40 ) as $min ) {
			foreach ( $ps[1] as $p ) { $t = tg_seo_txt( $p ); if ( mb_strlen( $t ) >= $min ) { $r['desc'] = $t; break 2; } }
		}
	}
	if ( $r['desc'] === '' && preg_match_all( '#<li\b[^>]*>(.*?)</li>#is', $h, $ls ) ) {
		$li = array();
		foreach ( $ls[1] as $l ) { $t = tg_seo_txt( $l ); if ( mb_strlen( $t ) > 20 ) { $li[] = $t; } if ( count( $li ) === 3 ) { break; } }
		if ( $li ) { $r['desc'] = implode( ' · ', $li ); }
	}
	if ( $r['desc'] === '' && preg_match( '#<(span|div|p) class="tg-[a-z0-9]+__kick\b[^"]*"[^>]*>(.*?)</\1>#is', $h, $m ) && mb_strlen( tg_seo_txt( $m[2] ) ) >= 40 ) {
		$r['desc'] = tg_seo_txt( $m[2] );
	}
	if ( $r['desc'] !== '' ) { $r['desc'] = tg_seo_cut( $r['desc'] ); }

	/* foto: hero -> background url() -> <img> e parë nga uploads */
	if ( preg_match( '#<img\b[^>]*class="[^"]*hero[^"]*"[^>]*src="([^"]+)"#i', $h, $m )
		|| preg_match( '#<img\b[^>]*src="([^"]+)"[^>]*class="[^"]*hero[^"]*"#i', $h, $m )
		|| preg_match( '#url\([\'"]?((?:\.\./)*wp-content/uploads/[^\'")]+)#i', $h, $m )
		|| preg_match( '#<img\b[^>]*src="((?:\.\./)*wp-content/uploads/[^"]+)"#i', $h, $m ) ) {
		$r['img'] = $m[1];
	}
	if ( preg_match( '#class="tg-[a-z0-9]+__crumbs"[^>]*>(.*?)</(?:div|nav|p)>#is', $h, $m )
		&& preg_match_all( '#<a\b[^>]*href="([^"]*)"[^>]*>(.*?)</a>#is', $m[1], $as, PREG_SET_ORDER ) ) {
		foreach ( $as as $a ) { $r['crumbs'][] = array( $a[1], tg_seo_txt( $a[2] ) ); }
	}
	$re = (string) tg_cfg( 'price_regex' );
	if ( $re !== '' && @preg_match( $re, $h, $m ) && isset( $m[1] ) ) { $r['price'] = $m[1]; }
	return $r;
}

/* URL relative e bllokut -> absolute, kundrejt URL-së së faqes */
function tg_seo_resolve( $href, $base ) {
	if ( $href === '' ) { return ''; }
	if ( preg_match( '#^https?://#i', $href ) ) { return $href; }
	$p    = wp_parse_url( $base );
	$root = $p['scheme'] . '://' . $p['host'];
	if ( $href[0] === '/' ) { return $root . $href; }
	$path = isset( $p['path'] ) ? (string) $p['path'] : '';
	$segs = explode( '/', trim( $path, '/' ) );
	if ( substr( $path, -1 ) !== '/' ) { array_pop( $segs ); }
	foreach ( explode( '/', $href ) as $part ) {
		if ( $part === '..' ) { array_pop( $segs ); } elseif ( $part !== '.' && $part !== '' ) { $segs[] = $part; }
	}
	$out = $root . '/' . implode( '/', array_filter( $segs, 'strlen' ) );
	return ( substr( $href, -1 ) === '/' || substr( $href, -2 ) === '..' ) ? trailingslashit( $out ) : $out;
}

/* Të dhënat e blloqeve të një posti (cache sipas skedarëve + filemtime) */
function tg_seo_block_data( $post ) {
	if ( ! preg_match_all( '/\[tg_block[^\]]*file=["\']([a-z0-9\-_]+)["\'][^\]]*\]/i', (string) $post->post_content, $m ) ) { return null; }
	$dir = wp_upload_dir()['basedir'] . '/tg-blocks/';
	$names = array(); $sig = '';
	foreach ( array_unique( $m[1] ) as $n ) {
		if ( in_array( $n, tg_block_global_blocks(), true ) || ! file_exists( $dir . $n . '.html' ) ) { continue; }
		$names[ $n ] = $dir . $n . '.html';
		$sig        .= $n . filemtime( $dir . $n . '.html' );
	}
	if ( ! $names ) { return null; }
	$key = 'tg_seo_' . md5( 'v1' . $sig . wp_json_encode( tg_cfg( 'price_regex' ) ) );
	$c   = get_transient( $key );
	if ( is_array( $c ) ) { return $c; }
	$out = tg_seo_empty_data(); $first = true;
	foreach ( $names as $path ) {
		$r = tg_seo_extract_html( (string) file_get_contents( $path ) );
		if ( ! $first ) { $r['hero'] = array(); } // preload vetëm për bllokun e PARË
		foreach ( $out as $k => $v ) { if ( empty( $out[ $k ] ) && ! empty( $r[ $k ] ) ) { $out[ $k ] = $r[ $k ]; } }
		$first = false;
	}
	set_transient( $key, $out, WEEK_IN_SECONDS );
	return $out;
}

/* postet pa bllok: data-seo-title/desc në HTML-në e ngjitur, excerpt-i, ose teksti i parë */
function tg_seo_content_seo( $post ) {
	$c = (string) $post->post_content;
	$r = array( 'title' => '', 'desc' => '' );
	if ( strpos( $c, 'data-seo-' ) === false ) { return $r; }
	if ( preg_match( '#\sdata-seo-title="([^"]*)"#', $c, $m ) ) { $r['title'] = tg_seo_txt( $m[1] ); }
	if ( preg_match( '#\sdata-seo-desc="([^"]*)"#', $c, $m ) ) { $r['desc'] = tg_seo_txt( $m[1] ); }
	return $r;
}
function tg_seo_post_desc( $post ) {
	$cs = tg_seo_content_seo( $post );
	if ( $cs['desc'] !== '' ) { return $cs['desc']; }
	if ( has_excerpt( $post ) ) { return tg_seo_cut( tg_seo_txt( $post->post_excerpt ) ); }
	$t = tg_seo_txt( preg_replace( '/\[\/?[a-z0-9_]+[^\]]*\]/i', ' ', (string) $post->post_content ) );
	$t = trim( preg_replace( array( '/Your content goes here\..*?(?:Advanced settings\.|$)/isu', '/\s+/u' ), array( ' ', ' ' ), $t ) ); // shablloni i Divi s'është përmbajtje
	return $t !== '' ? tg_seo_cut( $t ) : '';
}

function tg_seo_org() {
	$home = home_url( '/' );
	$org  = array( '@type' => 'Organization', '@id' => $home . '#org', 'name' => tg_cfg( 'name' ), 'url' => $home );
	if ( tg_cfg( 'logo' ) ) { $org['logo'] = wp_upload_dir()['baseurl'] . '/' . ltrim( tg_cfg( 'logo' ), '/' ); }
	if ( tg_cfg( 'email' ) ) { $org['email'] = tg_cfg( 'email' ); }
	if ( tg_cfg( 'telephone' ) ) { $org['telephone'] = tg_cfg( 'telephone' ); }
	if ( tg_cfg( 'same_as' ) ) { $org['sameAs'] = array_values( (array) tg_cfg( 'same_as' ) ); }
	return $org;
}

/* e njëjta faqe në dy URL (që ekzistojnë të dyja) -> canonical = ajo e menusë/autoritetit, pa ridrejtim */
function tg_seo_canon( $url ) {
	$map  = (array) tg_cfg( 'canonical_map' );
	$base = trailingslashit( site_url() );
	if ( ! $map || strpos( (string) $url, $base ) !== 0 ) { return $url; }
	$rel = trim( substr( $url, strlen( $base ) ), '/' );
	return isset( $map[ $rel ] ) ? $base . trim( $map[ $rel ], '/' ) . '/' : $url;
}
add_filter( 'get_canonical_url', function ( $url ) { return tg_seo_disabled() ? $url : tg_seo_canon( $url ); }, 20 );

/* Kopje të homepage-it: ?lang=… (Polylang me direktori) dhe /page/N/ e homepage-it -> 301 te URL-ja e pastër.
   Vetëm GET/HEAD publike. Çaktivizim: TG_SEO_REDIRECTS_DISABLED. */
function tg_seo_clean_redirect() {
	if ( defined( 'TG_SEO_REDIRECTS_DISABLED' ) && TG_SEO_REDIRECTS_DISABLED ) { return; }
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || is_preview() || is_customize_preview() ) { return; }
	$method = isset( $_SERVER['REQUEST_METHOD'] ) ? strtoupper( $_SERVER['REQUEST_METHOD'] ) : 'GET';
	if ( 'GET' !== $method && 'HEAD' !== $method ) { return; }
	$uri   = isset( $_SERVER['REQUEST_URI'] ) ? (string) $_SERVER['REQUEST_URI'] : '/';
	$path  = (string) wp_parse_url( $uri, PHP_URL_PATH );
	$query = (string) wp_parse_url( $uri, PHP_URL_QUERY );
	$args  = array();
	if ( '' !== $query ) { parse_str( $query, $args ); }
	$changed = false;
	if ( tg_is_multilang() && array_key_exists( 'lang', $args ) ) { unset( $args['lang'] ); $changed = true; }
	$base  = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );   // '' ose nëndosja e instalimit
	$fronts = array( '' => '' );
	foreach ( (array) tg_cfg( 'front_paths' ) as $lang => $fp ) {
		$fp = trim( $fp, '/' );
		$fronts[ '/' . $fp ] = $lang;
		$pref = strtok( $fp, '/' );
		if ( $pref !== $fp ) { $fronts[ '/' . $pref ] = $lang; }   // /sq/page/N/ si /sq/fillimi/page/N/
	}
	foreach ( $fronts as $fp => $lang ) {
		if ( preg_match( '#^' . preg_quote( $base . $fp, '#' ) . '/page/[0-9]+/?$#', $path ) ) {
			$url = home_url( '/' );
			if ( $lang !== '' ) {
				$front = (int) get_option( 'page_on_front' );
				$tr    = ( $front && function_exists( 'pll_get_post' ) ) ? (int) pll_get_post( $front, $lang ) : 0;
				$url   = $tr ? get_permalink( $tr ) : home_url( $fp . '/' );
			}
			$path = (string) wp_parse_url( $url, PHP_URL_PATH ); $changed = true; break;
		}
	}
	if ( ! $changed ) { return; }
	unset( $args['paged'] );
	$dest = home_url( substr( $path, strlen( $base ) ) ?: '/' );
	if ( $args ) { $dest .= '?' . http_build_query( $args, '', '&', PHP_QUERY_RFC3986 ); }
	wp_safe_redirect( $dest, 301, 'TG SEO' );
	exit;
}
add_action( 'template_redirect', 'tg_seo_clean_redirect', 0 );

function tg_seo_head() {
	if ( tg_seo_disabled() || is_admin() || is_feed() || is_404() || is_search() || ! is_singular() ) { return; }
	$post = get_queried_object();
	if ( ! ( $post instanceof WP_Post ) ) { return; }
	$lang  = tg_lang( $post->ID );
	$prim  = $lang === tg_lang_primary();
	$url   = is_front_page() && $prim ? home_url( '/' ) : tg_seo_canon( get_permalink( $post ) );
	$d     = tg_seo_block_data( $post );
	$title = tg_seo_txt( get_the_title( $post ) );
	$desc  = $d && ! empty( $d['seo_desc'] ) ? $d['seo_desc'] : ( $d && $d['desc'] !== '' ? $d['desc'] : tg_seo_post_desc( $post ) );
	$img   = '';
	if ( $d && $d['img'] !== '' ) { $img = site_url( '/' . preg_replace( '#^(\.\./)+#', '', $d['img'] ) ); }
	if ( $img === '' && has_post_thumbnail( $post ) ) { $img = get_the_post_thumbnail_url( $post, 'large' ); }
	$name    = $d && $d['h1'] !== '' ? $d['h1'] : $title;
	$is_post = $post->post_type === 'post' && ( ! $d || in_array( $d['ns'], (array) tg_cfg( 'article_ns' ), true ) );
	$locales = (array) tg_cfg( 'locales' );
	$site    = (string) tg_cfg( 'name' );
	$cs      = tg_seo_content_seo( $post );

	echo "\n<!-- TG SEO -->\n";
	if ( $desc !== '' ) { echo '<meta name="description" content="' . esc_attr( $desc ) . '">' . "\n"; }
	$og = array(
		'og:site_name'   => $site,
		'og:locale'      => isset( $locales[ $lang ] ) ? $locales[ $lang ] : '',
		'og:type'        => $is_post ? 'article' : 'website',
		'og:title'       => is_front_page() ? wp_get_document_title() : ( $d && $d['seo_title'] !== '' ? $d['seo_title'] : ( ! $d && $cs['title'] !== '' ? $cs['title'] : $title ) ),
		'og:description' => $desc,
		'og:url'         => $url,
		'og:image'       => $img,
	);
	foreach ( $og as $k => $v ) { if ( $v !== '' && $v !== null ) { echo '<meta property="' . esc_attr( $k ) . '" content="' . esc_attr( $v ) . '">' . "\n"; } }
	if ( tg_is_multilang() ) {
		foreach ( tg_langs() as $l ) { if ( $l !== $lang && isset( $locales[ $l ] ) ) { echo '<meta property="og:locale:alternate" content="' . esc_attr( $locales[ $l ] ) . '">' . "\n"; } }
	}
	if ( $is_post ) {
		echo '<meta property="article:published_time" content="' . esc_attr( get_the_date( 'c', $post ) ) . '">' . "\n";
		echo '<meta property="article:modified_time" content="' . esc_attr( get_the_modified_date( 'c', $post ) ) . '">' . "\n";
	}
	echo '<meta name="twitter:card" content="' . ( $img !== '' ? 'summary_large_image' : 'summary' ) . '">' . "\n";

	/* ---- JSON-LD ---- */
	$graph = array();
	$org   = tg_seo_org();
	if ( is_front_page() ) {
		$graph[] = $org;
		$graph[] = array( '@type' => 'WebSite', '@id' => home_url( '/' ) . '#website', 'name' => $site, 'url' => home_url( '/' ), 'inLanguage' => $lang, 'publisher' => array( '@id' => $org['@id'] ) );
	}
	if ( $d && $d['crumbs'] ) {
		$items = array(); $pos = 1;
		foreach ( $d['crumbs'] as $c ) { $items[] = array( '@type' => 'ListItem', 'position' => $pos++, 'name' => $c[1], 'item' => tg_seo_resolve( $c[0], $url ) ); }
		$items[] = array( '@type' => 'ListItem', 'position' => $pos, 'name' => $name, 'item' => $url );
		$graph[] = array( '@type' => 'BreadcrumbList', 'itemListElement' => $items );
	}
	$base = array( 'name' => $name, 'url' => $url );
	if ( $desc !== '' ) { $base['description'] = $desc; }
	if ( $img !== '' )  { $base['image'] = $img; }
	$map  = (array) tg_cfg( 'schema_map' );
	$type = $d ? ( $d['type'] !== '' ? $d['type'] : ( isset( $map[ $d['ns'] ] ) ? $map[ $d['ns'] ] : '' ) ) : '';
	if ( $type === 'none' ) { $type = ''; }   // p.sh. hub-i i restoranteve s'është vetë restorant
	if ( $type !== '' && ! ( $is_post && in_array( $d['ns'], (array) tg_cfg( 'article_ns' ), true ) ) ) {
		$e = array( '@type' => $type ) + $base;
		if ( $d['price'] !== '' ) {
			if ( in_array( $type, (array) tg_cfg( 'offer_types' ), true ) ) {
				$e['offers'] = array( '@type' => 'Offer', 'price' => $d['price'], 'priceCurrency' => tg_cfg( 'currency' ), 'url' => $url );
			} else {
				$e['priceRange'] = 'From ' . $d['price'] . ' ' . tg_cfg( 'currency' );
			}
		}
		if ( $type === 'TouristTrip' ) { $e['provider'] = array( '@id' => $org['@id'], '@type' => 'Organization', 'name' => $site, 'url' => home_url( '/' ) ); }
		/* biznes lokal: telefon / adresë / koordinata vetëm kur blloku i ka */
		if ( preg_match( '/Business$|Restaurant|Hotel|Store|Cafe|Bar|Museum/', $type ) ) {
			if ( $d['tel'] !== '' ) { $e['telephone'] = $d['tel']; }
			if ( $d['addr'] !== '' ) { $e['address'] = array( '@type' => 'PostalAddress', 'streetAddress' => $d['addr'] ) + ( tg_cfg( 'country' ) ? array( 'addressCountry' => tg_cfg( 'country' ) ) : array() ); }
			if ( $d['geo'] ) { $e['geo'] = array( '@type' => 'GeoCoordinates', 'latitude' => $d['geo'][0], 'longitude' => $d['geo'][1] ); }
		}
		$graph[] = $e;
	} elseif ( $is_post ) {
		$pub = array( '@type' => 'Organization', 'name' => $site ) + ( isset( $org['logo'] ) ? array( 'logo' => array( '@type' => 'ImageObject', 'url' => $org['logo'] ) ) : array() );
		$graph[] = array(
			'@type' => 'BlogPosting', 'headline' => $title,
			'datePublished' => get_the_date( 'c', $post ), 'dateModified' => get_the_modified_date( 'c', $post ),
			'mainEntityOfPage' => $url, 'inLanguage' => $lang,
			'author' => ( $an = (string) get_post_meta( $post->ID, 'tg_author', true ) ) !== '' ? array( '@type' => 'Person', 'name' => $an ) : array( '@type' => 'Organization', 'name' => $site, 'url' => home_url( '/' ) ), 'publisher' => $pub,
		) + ( $desc !== '' ? array( 'description' => $desc ) : array() ) + ( $img !== '' ? array( 'image' => $img ) : array() );
	}
	if ( $graph ) {
		echo '<script type="application/ld+json">' . wp_json_encode( array( '@context' => 'https://schema.org', '@graph' => $graph ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG ) . "</script>\n";
	}
	echo "<!-- /TG SEO -->\n";
}
add_action( 'wp_head', 'tg_seo_head', 5 );

/* <title> nga data-seo-title — vetëm kur ekziston (përndryshe titulli i WP s'preket) */
function tg_seo_document_title( $title ) {
	if ( tg_seo_disabled() || is_admin() || ! is_singular() ) { return $title; }
	$post = get_queried_object();
	if ( ! ( $post instanceof WP_Post ) ) { return $title; }
	$d = tg_seo_block_data( $post );
	if ( ! $d ) { $cs = tg_seo_content_seo( $post ); return $cs['title'] !== '' ? $cs['title'] : $title; }
	return $d['seo_title'] !== '' ? $d['seo_title'] : $title;
}
add_filter( 'pre_get_document_title', 'tg_seo_document_title', 98 );

/* Preload i fotos hero të bllokut të parë (blloqet janë në <body>; shfletuesi e zbulonte vonë -> LCP).
   Prioriteti 11 = PAS <meta viewport> të Divi (10): para tij celulari llogariste imagesizes me 980px -> shkarkim i dyfishtë. */
function tg_perf_preload_hero() {
	if ( is_admin() || is_feed() || ! is_singular() ) { return; }
	$post = get_queried_object();
	if ( ! ( $post instanceof WP_Post ) ) { return; }
	$d = tg_seo_block_data( $post );
	if ( ! $d || empty( $d['hero'] ) ) { return; }
	$abs = function ( $u ) { return site_url( '/' . preg_replace( '#^(\.\./)+#', '', trim( $u ) ) ); };
	list( $src, $srcset, $sizes ) = $d['hero'];
	$set = array();
	foreach ( explode( ',', $srcset ) as $c ) {
		$c = trim( $c );
		if ( $c === '' ) { continue; }
		$p = preg_split( '/\s+/', $c );
		$set[] = $abs( $p[0] ) . ( isset( $p[1] ) ? ' ' . $p[1] : '' );
	}
	echo '<link rel="preload" as="image" href="' . esc_url( $abs( $src ) ) . '" imagesrcset="' . esc_attr( implode( ', ', $set ) ) . '" imagesizes="' . esc_attr( $sizes ) . '" fetchpriority="high">' . "\n";
}
add_action( 'wp_head', 'tg_perf_preload_hero', 11 );

/* ---- NOINDEX për faqe të holla (mbeten të hapura; lidhjet ndiqen) ----
   tag-et; kategoritë (kur 'noindex_categories' = true); faqet me shabllonin Divi "Your content goes here";
   faqet < 20 fjalë pa module dinamike; blloqet me data-seo-noindex="1" ("Së shpejti"). Hiqet vetë kur plotësohen. */
function tg_seo_is_placeholder_post( $post ) {
	if ( ! ( $post instanceof WP_Post ) ) { return false; }
	$c = (string) $post->post_content;
	if ( strpos( $c, '[tg_block' ) !== false ) { $d = tg_seo_block_data( $post ); return is_array( $d ) && ! empty( $d['noindex'] ); }
	return stripos( $c, 'Your content goes here' ) !== false || tg_seo_is_empty_content( $c );
}
function tg_seo_is_empty_content( $c ) {
	if ( preg_match( '/\[(et_pb_(blog|portfolio|filterable_portfolio|gallery|image|slider|fullwidth_slider|post_slider|map|fullwidth_map|code|fullwidth_code|video|audio|shop|sidebar)|fc|contact-form|gallery|video|embed)\b/i', $c ) ) { return false; }
	if ( preg_match( '/<(img|iframe|video|form|table)\b/i', $c ) ) { return false; }
	$t = html_entity_decode( wp_strip_all_tags( preg_replace( '/\[\/?[a-z0-9_\-]+[^\]]*\]/i', ' ', $c ) ), ENT_QUOTES, 'UTF-8' );
	return count( preg_split( '/\s+/u', trim( $t ), -1, PREG_SPLIT_NO_EMPTY ) ) < 20;
}
function tg_seo_robots( $robots ) {
	if ( tg_seo_disabled() ) { return $robots; }
	$thin = is_tag() || ( is_category() && tg_cfg( 'noindex_categories' ) ) || ( is_singular() && ! is_front_page() && tg_seo_is_placeholder_post( get_queried_object() ) );
	if ( $thin ) {
		unset( $robots['index'], $robots['max-image-preview'] );
		$robots['noindex'] = true;
		if ( empty( $robots['nofollow'] ) ) { $robots['follow'] = true; }
	}
	return $robots;
}
add_filter( 'wp_robots', 'tg_seo_robots', 20 );

add_filter( 'wp_sitemaps_taxonomies', function ( $tax ) {
	if ( tg_seo_disabled() ) { return $tax; }
	unset( $tax['post_tag'] );
	if ( tg_cfg( 'noindex_categories' ) ) { unset( $tax['category'] ); }
	return $tax;
} );

/* hreflang x-default -> gjuha kryesore (Polylang) */
add_filter( 'pll_rel_hreflang_attributes', function ( $h ) {
	if ( tg_seo_disabled() || ! is_array( $h ) || isset( $h['x-default'] ) ) { return $h; }
	$p = tg_lang_primary();
	foreach ( $h as $k => $v ) { if ( $k === $p || strpos( $k, $p . '-' ) === 0 ) { $h['x-default'] = $v; break; } }
	return $h;
} );

function tg_seo_placeholder_ids() {
	$ids = get_transient( 'tg_seo_placeholder_ids' );
	if ( is_array( $ids ) ) { return $ids; }
	global $wpdb;
	$ids  = array_map( 'intval', (array) $wpdb->get_col( "SELECT ID FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_content LIKE '%Your content goes here%' AND post_content NOT LIKE '%[tg\_block%'" ) );
	$keep = array();
	foreach ( array( (int) get_option( 'page_on_front' ), (int) get_option( 'page_for_posts' ) ) as $k ) {
		if ( ! $k ) { continue; }
		$keep[] = $k;
		if ( function_exists( 'pll_get_post_translations' ) ) { $keep = array_merge( $keep, array_map( 'intval', (array) pll_get_post_translations( $k ) ) ); }
	}
	foreach ( (array) $wpdb->get_results( "SELECT ID, post_content FROM {$wpdb->posts} WHERE post_status = 'publish' AND post_type IN ('page','post') AND CHAR_LENGTH(post_content) < 20000" ) as $r ) {
		if ( in_array( (int) $r->ID, $keep, true ) ) { continue; }
		$c = (string) $r->post_content;
		if ( strpos( $c, '[tg_block' ) !== false ) {
			$d = tg_seo_block_data( (object) array( 'post_content' => $c ) );
			if ( is_array( $d ) && ! empty( $d['noindex'] ) ) { $ids[] = (int) $r->ID; }
		} elseif ( tg_seo_is_empty_content( $c ) ) { $ids[] = (int) $r->ID; }
	}
	$ids = array_values( array_unique( $ids ) );
	set_transient( 'tg_seo_placeholder_ids', $ids, 12 * HOUR_IN_SECONDS );
	return $ids;
}
add_filter( 'wp_sitemaps_posts_query_args', function ( $args ) {
	if ( tg_seo_disabled() ) { return $args; }
	$ids = tg_seo_placeholder_ids();
	if ( $ids ) { $args['post__not_in'] = array_merge( isset( $args['post__not_in'] ) ? (array) $args['post__not_in'] : array(), $ids ); }
	return $args;
} );
add_action( 'save_post', function () { delete_transient( 'tg_seo_placeholder_ids' ); } );

/* Rregullime përmbajtjeje pa prekur DB:
   1) postet pa bllok: <h1> brenda tekstit -> <h2> (titulli i postit është H1 i vetëm)
   2) lidhjet "www.domeni…" pa protokoll (dalin relative = 404) -> home_url() */
function tg_seo_fix_content( $c ) {
	if ( is_admin() || ! is_string( $c ) || $c === '' ) { return $c; }
	$bare = (string) tg_cfg( 'bare_host' );
	if ( $bare !== '' && strpos( $c, $bare ) !== false ) {
		$c = preg_replace( '#href=(["\'])' . preg_quote( $bare, '#' ) . '/?\1#i', 'href=$1' . esc_url( home_url( '/' ) ) . '$1', $c );
	}
	if ( is_singular( 'post' ) && stripos( $c, '<h1' ) !== false && (int) get_the_ID() === (int) get_queried_object_id() ) {
		$p = get_post();
		if ( $p && strpos( (string) $p->post_content, '[tg_block' ) === false ) {
			$c = preg_replace( array( '#<h1(\s|>)#i', '#</h1>#i' ), array( '<h2$1', '</h2>' ), $c );
		}
	}
	return $c;
}
add_filter( 'the_content', 'tg_seo_fix_content', 20 );
