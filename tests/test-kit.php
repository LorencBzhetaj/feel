<?php
/* Test i kitit me WordPress të simuluar (pa DB):  php tests/test-kit.php   (ose TG_PLUGIN=<dosja e plugin-it> php …)
   Përdor një site-config testi (dygjuhësh en+sq) dhe blloqe të përkohshme në dosjen temp. */
define( 'ABSPATH', '/' ); define( 'TGTMP', str_replace( chr( 92 ), '/', sys_get_temp_dir() ) ); define( 'TGUP', TGTMP . '/tgkit-up' ); define( 'WEEK_IN_SECONDS', 604800 ); define( 'HOUR_IN_SECONDS', 3600 ); define( 'DAY_IN_SECONDS', 86400 );
$T = array(); $C = array( 'front' => false, 'lang' => 'en', 'admin' => false, 'singular' => true, 'post' => null, 'url' => '' );
function get_transient( $k ) { global $T; return $T[ $k ] ?? false; } function set_transient( $k, $v, $e = 0 ) { global $T; $T[ $k ] = $v; } function delete_transient( $k ) { global $T; unset( $T[ $k ] ); }
function wp_strip_all_tags( $s ) { return strip_tags( preg_replace( '@<(script|style)[^>]*?>.*?</\1>@si', '', $s ) ); }
function trailingslashit( $s ) { return rtrim( $s, '/' ) . '/'; } function wp_parse_url( $u, $c = -1 ) { return parse_url( $u, $c ); }
function home_url( $p = '/' ) { return 'https://example.com' . $p; } function site_url( $p = '' ) { return 'https://example.com' . $p; }
function wp_upload_dir() { return array( 'basedir' => TGUP . '', 'baseurl' => 'https://example.com/wp-content/uploads' ); }
function esc_attr( $s ) { return htmlspecialchars( $s, ENT_QUOTES, 'UTF-8' ); } function esc_html( $s ) { return htmlspecialchars( $s, ENT_QUOTES, 'UTF-8' ); } function esc_url( $s ) { return $s; } function esc_url_raw( $s ) { return $s; }
function wp_json_encode( $d, $f = 0 ) { return json_encode( $d, $f ); } function get_bloginfo() { return 'Test'; }
function add_action( ...$a ) { return true; } function add_filter( ...$a ) { return true; } function remove_action( ...$a ) { return true; } function has_action( ...$a ) { return false; }
function add_shortcode( ...$a ) {} function shortcode_atts( $d, $a ) { return array_merge( $d, (array) $a ); } function do_shortcode( $s ) { return $s; }
function apply_filters( $h, $v, ...$a ) { if ( $h === 'tg_block_html' ) { $v = tg_perf_lang_only( $v, $a[0] ); $v = tg_perf_sizes_auto( $v, $a[0] ); } return $v; }
function is_admin() { global $C; return $C['admin']; } function wp_doing_ajax() { return false; } function is_feed() { return false; } function is_404() { return false; } function is_search() { return false; }
function is_singular( $t = null ) { global $C; return $C['singular']; } function in_the_loop() { return false; } function is_front_page() { global $C; return $C['front']; }
function is_preview() { return false; } function is_customize_preview() { return false; } function is_tag() { return false; } function is_category() { return false; } function is_user_logged_in() { return false; }
function get_queried_object() { global $C; return $C['post']; } function get_permalink( $p = null ) { global $C; return is_int( $p ) && $p === 20 ? home_url( '/sq/fillimi/' ) : $C['url']; }
function get_the_title( $p ) { return $p->post_title; } function has_post_thumbnail( $p ) { return false; } function get_the_date( $f, $p ) { return '2026-01-01T10:00:00+00:00'; } function get_the_modified_date( $f, $p ) { return '2026-02-01T10:00:00+00:00'; }
function wp_get_document_title() { return 'Home | Test'; } function has_excerpt( $p ) { return false; } function get_option( $k, $d = false ) { return $k === 'page_on_front' ? 10 : $d; }
function pll_current_language( $f = 'slug' ) { global $C; return $C['lang']; } function pll_get_post_language( $id ) { global $C; return $C['lang']; } function pll_get_post( $id, $l ) { return $l === 'sq' ? 20 : $id; }
class Redir extends Exception { public $url, $code; }
function wp_safe_redirect( $u, $c = 302, $by = '' ) { $e = new Redir( $u ); $e->url = $u; $e->code = $c; throw $e; }
class WP_Post { public $ID = 1, $post_title = '', $post_content = '', $post_type = 'page', $post_excerpt = '', $post_parent = 0; }

/* site-config testi */
@mkdir( TGUP . '/tg-blocks', 0777, true );
$cfg = "<?php return array( 'name' => 'Test Site', 'logo' => '2026/01/logo.png', 'email' => 'a@example.com', 'langs' => array( 'en', 'sq' ),
  'locales' => array( 'en' => 'en_US', 'sq' => 'sq_AL' ), 'front_paths' => array( 'sq' => 'sq/fillimi' ), 'currency' => 'EUR', 'country' => 'XK',
  'schema_map' => array( 'tg-tour' => 'TouristTrip', 'tg-rest' => 'Restaurant' ), 'price_regex' => '#class=\"tg-tour__price\"[^>]*>.*?&euro;\\s*(\\d+)#s',
  'canonical_map' => array( 'old-hub' => 'hub' ), 'cta_names' => array( 'contact' ) );";
$plugin = getenv( 'TG_PLUGIN' ) ?: __DIR__ . '/../plugin/tg-blocks';
$copy = TGTMP . '/tgkit-plugin'; @mkdir( $copy ); foreach ( glob( $plugin . '/*.php' ) as $f ) { if ( basename( $f ) !== 'site-config.php' ) { copy( $f, $copy . '/' . basename( $f ) ); } }
file_put_contents( $copy . '/site-config.php', $cfg );
require $copy . '/tg-blocks.php';

$ok = 0; $fail = 0;
function t( $n, $c, $i = '' ) { global $ok, $fail; if ( $c ) { $ok++; echo "OK   $n\n"; } else { $fail++; echo "FAIL $n  $i\n"; } }

/* konfigurimi */
t( 'tg_cfg name', tg_cfg( 'name' ) === 'Test Site' );
t( 'tg_cfg default listing_skip', in_array( 'page-404', tg_cfg( 'listing_skip' ), true ) );
t( 'tg_langs', tg_langs() === array( 'en', 'sq' ) && tg_lang_primary() === 'en' && tg_is_multilang() );
$C['lang'] = 'sq'; t( 'tg_t sq', tg_t( array( 'en' => 'A', 'sq' => 'B' ) ) === 'B' ); $C['lang'] = 'de'; t( 'tg_t gjuhë e panjohur -> kryesore', tg_t( array( 'en' => 'A', 'sq' => 'B' ) ) === 'A' ); $C['lang'] = 'en';

/* shortcode */
file_put_contents( TGUP . '/tg-blocks/x.html', "<!-- shënim pune -->\n<div class=\"tg-x\">Hello</div>" );
t( 'shortcode: komenti hiqet', tg_block_shortcode( array( 'file' => 'x' ) ) === '<div class="tg-x">Hello</div>', tg_block_shortcode( array( 'file' => 'x' ) ) );
t( 'shortcode: shteg i ndaluar', strpos( tg_block_shortcode( array( 'file' => '../../etc/passwd' ) ), 'etcpasswd' ) !== false );

/* header vetëm në gjuhën e faqes */
$hdr = '<header class="tg-head tg-head--en">EN</header><header class="tg-head tg-head--sq">SQ</header>';
file_put_contents( TGUP . '/tg-blocks/tg-header.html', $hdr );
$C['lang'] = 'sq'; $h = tg_block_shortcode( array( 'file' => 'tg-header' ) );
t( 'header SQ: vetëm SQ', strpos( $h, '>EN<' ) === false && strpos( $h, 'tg-head--sq tg-head--only' ) !== false, $h ); $C['lang'] = 'en';

/* sizes=auto */
$im = '<img src="a.jpg" srcset="a-480.webp 480w" sizes="92vw" loading="lazy"><img class="tg-nat" src="b.jpg" srcset="b.webp 480w" sizes="92vw" loading="lazy">';
$o = tg_perf_sizes_auto( $im, 'x' );
t( 'sizes auto + tg-nat i përjashtuar', substr_count( $o, 'sizes="auto, 92vw"' ) === 1 );

/* kërkimi: OR brenda grupit të parë, edhe me post_password */
$s = " AND (((wp_posts.post_title LIKE '%a%') OR (wp_posts.post_content LIKE '%a%'))) AND (wp_posts.post_password = '')";
$r = tg_block_inject_or( $s, 'META' );
t( 'inject_or', $r === " AND ( (((wp_posts.post_title LIKE '%a%') OR (wp_posts.post_content LIKE '%a%'))) OR META ) AND (wp_posts.post_password = '')", $r );

/* SEO: nxjerrja */
$blk = '<div class="tg-tour" data-seo-desc="Përshkrimi i klientit."><nav class="tg-tour__crumbs"><a href="../../">Home</a><a href="../">Tours</a></nav><img class="tg-tour__hero" src="../../wp-content/uploads/2026/01/h.jpg" srcset="../../wp-content/uploads/tg-img/2026/01/h-480.webp 480w" sizes="100vw"><h1>Turi</h1><span class="tg-tour__price">from &euro; 65</span><p>Short.</p><p>Ky është një paragraf mjaft i gjatë që të bëhet përshkrimi i faqes kur s\'ka atribut data-seo-desc në bllok.</p><a href="tel:00355690000000">tel</a></div>';
file_put_contents( TGUP . '/tg-blocks/tour.html', $blk );
$d = tg_seo_extract_html( $blk );
t( 'extract: ns/h1/price', $d['ns'] === 'tg-tour' && $d['h1'] === 'Turi' && $d['price'] === '65', json_encode( $d ) );
t( 'extract: desc nga paragrafi ≥70', strpos( $d['desc'], 'Ky është një paragraf' ) === 0, $d['desc'] );
t( 'extract: seo_desc + crumbs + hero + tel', $d['seo_desc'] === 'Përshkrimi i klientit.' && count( $d['crumbs'] ) === 2 && $d['hero'] && $d['tel'] === '+355690000000' );

/* SEO: head */
$p = new WP_Post(); $p->post_title = 'Turi WP'; $p->post_content = '[tg_block file="tour"]';
$C['post'] = $p; $C['url'] = 'https://example.com/tours/turi/';
ob_start(); tg_seo_head(); $out = ob_get_clean();
t( 'head: description = data-seo-desc', strpos( $out, '<meta name="description" content="Përshkrimi i klientit.">' ) !== false );
t( 'head: og:locale + alternate', strpos( $out, 'og:locale" content="en_US"' ) !== false && strpos( $out, 'og:locale:alternate" content="sq_AL"' ) !== false );
preg_match( '#<script type="application/ld\+json">(.*?)</script>#', $out, $m ); $g = json_decode( $m[1] ?? '{}', true )['@graph'] ?? array();
$types = array_column( $g, '@type' );
t( 'JSON-LD: Breadcrumb + TouristTrip', in_array( 'BreadcrumbList', $types, true ) && in_array( 'TouristTrip', $types, true ), json_encode( $types ) );
$trip = $g[ array_search( 'TouristTrip', $types, true ) ] ?? array();
t( 'JSON-LD: Offer 65 EUR + provider', ( $trip['offers']['price'] ?? '' ) === '65' && ( $trip['offers']['priceCurrency'] ?? '' ) === 'EUR' && ( $trip['provider']['name'] ?? '' ) === 'Test Site' );
$bc = $g[ array_search( 'BreadcrumbList', $types, true ) ]['itemListElement'];
t( 'JSON-LD: crumbs absolute', $bc[0]['item'] === 'https://example.com/' && $bc[1]['item'] === 'https://example.com/tours/' && $bc[2]['item'] === 'https://example.com/tours/turi/', json_encode( $bc ) );

/* data-seo-type=none */
file_put_contents( TGUP . '/tg-blocks/rhub.html', '<div class="tg-rest" data-seo-type="none"><h1>Restorantet</h1><p>Lista e restoranteve të zonës me emrat dhe vendndodhjet e tyre reale nga klienti.</p></div>' );
$p2 = new WP_Post(); $p2->post_title = 'R'; $p2->post_content = '[tg_block file="rhub"]'; $C['post'] = $p2;
ob_start(); tg_seo_head(); $o2 = ob_get_clean();
t( 'data-seo-type=none: pa Restaurant', strpos( $o2, '"Restaurant"' ) === false );

/* canonical */
t( 'canonical map', tg_seo_canon( 'https://example.com/old-hub/' ) === 'https://example.com/hub/' && tg_seo_canon( 'https://example.com/x/' ) === 'https://example.com/x/' );

/* 301 */
function go( $uri, $m = 'GET' ) { $_SERVER['REQUEST_URI'] = $uri; $_SERVER['REQUEST_METHOD'] = $m; try { tg_seo_clean_redirect(); return null; } catch ( Redir $e ) { return $e->code . ' ' . $e->url; } }
$L = 'https://example.com';
foreach ( array( array( '/?lang=', "301 $L/" ), array( '/page/2/', "301 $L/" ), array( '/sq/page/3/', "301 $L/sq/fillimi/" ), array( '/sq/fillimi/page/3/', "301 $L/sq/fillimi/" ),
	array( '/x/?lang=&utm=1', "301 $L/x/?utm=1" ), array( '/', null ), array( '/blog/page/2/', null ), array( '/?s=a', null ) ) as $c ) {
	$got = go( $c[0] ); t( "301 {$c[0]}", $got === $c[1], var_export( $got, true ) );
}
t( '301: POST s\'preket', go( '/?lang=', 'POST' ) === null );

/* thin content */
t( 'faqe bosh', tg_seo_is_empty_content( 'Pak fjalë këtu.' ) && ! tg_seo_is_empty_content( '[et_pb_blog]' ) );

echo "\n$ok OK, $fail FAIL\n";
exit( $fail ? 1 : 0 );
