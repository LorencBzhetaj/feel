<?php
/**
 * TG Stats — pjesë e TG Blocks.
 * Numërues ANONIM i vizitave dhe konvertimeve — për TË GJITHË vizitorët, edhe pa pëlqim cookies:
 *  - ruhen VETËM totale ditore: data + ngjarja (+ nën-lloji) + faqja + gjuha -> numër;
 *  - pa cookies, pa localStorage, pa IP, pa User-Agent, pa identifikues në databazë;
 *  - IP-ja përdoret vetëm përkohësisht (hash në transient ≤10 min) kundër abuzimit, s'lidhet me numrat;
 *  - botët, wp-admin dhe përdoruesit e kyçur s'numërohen; të dhënat > 400 ditë fshihen.
 * Numrat: wp-admin -> Dashboard -> "Statistikat TG".
 * Çaktivizim: define( 'TG_STATS_DISABLED', true ).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( defined( 'TG_STATS_DISABLED' ) && TG_STATS_DISABLED ) { return; }

define( 'TG_STATS_DB_VER', '1' );

function tg_stats_table() { global $wpdb; return $wpdb->prefix . 'tg_stats'; }

/* ngjarjet e lejuara -> nën-llojet e lejuara (bosh = pa nën-lloj) */
function tg_stats_events() {
	return array(
		'pageview'       => array(),
		'phone_click'    => array(),
		'email_click'    => array(),
		'whatsapp_click' => array(),
		'generate_lead'  => null, // form_id (numër)
		'cta_click'      => array_map( 'strval', (array) tg_cfg( 'cta_names' ) ),
		'share'          => array( 'facebook', 'whatsapp', 'x', 'pinterest', 'email', 'copy_link', 'native' ),
		'file_download'  => array( 'gpx', 'pdf', 'zip' ),
	);
}

function tg_stats_install() {
	if ( get_option( 'tg_stats_db_ver' ) === TG_STATS_DB_VER ) { return; }
	global $wpdb;
	require_once ABSPATH . 'wp-admin/includes/upgrade.php';
	$t = tg_stats_table();
	dbDelta( "CREATE TABLE $t (
  day date NOT NULL,
  event varchar(32) NOT NULL,
  sub varchar(32) NOT NULL DEFAULT '',
  page varchar(191) NOT NULL DEFAULT '',
  lang char(2) NOT NULL DEFAULT '',
  n int unsigned NOT NULL DEFAULT 0,
  PRIMARY KEY  (day,event,sub,page,lang),
  KEY event_day (event,day)
) " . $wpdb->get_charset_collate() . ';' );
	update_option( 'tg_stats_db_ver', TG_STATS_DB_VER, false );
}

/* pastron hyrjen; kthen null nëse s'lejohet */
function tg_stats_clean( $event, $sub, $page, $lang ) {
	$ev = tg_stats_events();
	$event = (string) $event;
	if ( ! array_key_exists( $event, $ev ) ) { return null; }
	$sub = strtolower( (string) $sub );
	if ( $ev[ $event ] === null ) { $sub = preg_match( '/^\d{1,6}$/', $sub ) ? $sub : ''; }
	elseif ( ! in_array( $sub, $ev[ $event ], true ) ) { $sub = ''; }
	$page = strtolower( strtok( (string) $page, '?#' ) );
	if ( $page === '' || $page[0] !== '/' || strlen( $page ) > 191 || ! preg_match( '#^[a-z0-9/\-_.%]+$#', $page ) ) { $page = '/'; }
	$lang = in_array( $lang, tg_langs(), true ) ? $lang : '';
	return array( $event, $sub, $page, $lang );
}

function tg_stats_is_bot( $ua ) {
	return $ua === '' || (bool) preg_match( '/bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|curl|wget|python|java\/|go-http|monitor|uptime/i', $ua );
}

/* kufi kundër abuzimit: maks. 60 thirrje / 10 min nga e njëjta IP (vetëm hash i përkohshëm) */
function tg_stats_rate_ok() {
	$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	$ip  = (string) apply_filters( 'tg_client_ip', $ip ); // pas Cloudflare: CF-Connecting-IP vetëm kur REMOTE_ADDR është IP e Cloudflare
	$key = 'tg_st_' . substr( md5( $ip . wp_salt( 'nonce' ) ), 0, 20 );
	$n   = (int) get_transient( $key );
	if ( $n >= 60 ) { return false; }
	set_transient( $key, $n + 1, 600 );
	return true;
}

function tg_stats_record( $event, $sub, $page, $lang ) {
	global $wpdb;
	$c = tg_stats_clean( $event, $sub, $page, $lang );
	if ( ! $c ) { return false; }
	tg_stats_install();
	$day = current_time( 'Y-m-d' );
	$t   = tg_stats_table();
	$wpdb->query( $wpdb->prepare( "INSERT INTO $t (day,event,sub,page,lang,n) VALUES (%s,%s,%s,%s,%s,1) ON DUPLICATE KEY UPDATE n=n+1", $day, $c[0], $c[1], $c[2], $c[3] ) );
	if ( wp_rand( 1, 500 ) === 1 ) { // pastrim i rrallë: > 400 ditë
		$wpdb->query( $wpdb->prepare( "DELETE FROM $t WHERE day < %s", gmdate( 'Y-m-d', time() - 400 * DAY_IN_SECONDS ) ) );
	}
	return true;
}

/* REST: POST /wp-json/tg/v1/hit  (e, s, p, l) — përgjigje 204, pa asnjë të dhënë kthyese */
add_action( 'rest_api_init', function () {
	register_rest_route( 'tg/v1', '/hit', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => function ( WP_REST_Request $r ) {
			$ua     = isset( $_SERVER['HTTP_USER_AGENT'] ) ? (string) $_SERVER['HTTP_USER_AGENT'] : '';
			$origin = (string) ( $r->get_header( 'origin' ) ?: $r->get_header( 'referer' ) );
			$same   = $origin === '' || wp_parse_url( $origin, PHP_URL_HOST ) === wp_parse_url( home_url(), PHP_URL_HOST );
			if ( $same && ! tg_stats_is_bot( $ua ) && tg_stats_rate_ok() ) {
				$b = json_decode( (string) $r->get_body(), true );
				if ( ! is_array( $b ) ) { $b = $r->get_params(); }
				tg_stats_record( $b['e'] ?? '', $b['s'] ?? '', $b['p'] ?? '', $b['l'] ?? '' );
			}
			$res = new WP_REST_Response( null, 204 );
			$res->header( 'Cache-Control', 'no-store' );
			return $res;
		},
	) );
} );

/* Klienti: dërgon pageview + ofron window.tgHit() për tg-events.php */
function tg_stats_footer() {
	if ( is_admin() || is_user_logged_in() || ( function_exists( 'et_core_is_fb_enabled' ) && et_core_is_fb_enabled() ) ) { return; }
	$url = esc_url_raw( rest_url( 'tg/v1/hit' ) );
	?>
<script>
(function(){
  if(navigator.webdriver) return;
  var U=<?php echo wp_json_encode( $url ); ?>, L=(document.documentElement.lang||'').slice(0,2), P=location.pathname;
  window.tgHit=function(e,s){ try{ var d=JSON.stringify({e:e,s:s||'',p:P,l:L});
    if(navigator.sendBeacon&&navigator.sendBeacon(U,new Blob([d],{type:'application/json'}))) return;
    fetch(U,{method:'POST',body:d,headers:{'Content-Type':'application/json'},keepalive:true,credentials:'omit'}).catch(function(){}); }catch(x){} };
  var go=function(){ tgHit('pageview'); };
  if(document.visibilityState==='prerender') document.addEventListener('visibilitychange',function f(){ if(document.visibilityState==='visible'){ document.removeEventListener('visibilitychange',f); go(); } }); else go();
})();
</script>
	<?php
}
add_action( 'wp_footer', 'tg_stats_footer', 29 ); // para tg-events (30)

/* ===== wp-admin: Dashboard -> Statistikat TG ===== */
add_action( 'admin_menu', function () {
	add_dashboard_page( 'Statistikat TG', 'Statistikat TG', 'manage_options', 'tg-stats', 'tg_stats_admin_page' );
} );

function tg_stats_labels() {
	return array(
		'pageview'       => 'Vizita (faqe të hapura)',
		'phone_click'    => 'Klikime telefoni',
		'email_click'    => 'Klikime email',
		'whatsapp_click' => 'Klikime WhatsApp',
		'generate_lead'  => 'Formularë të dërguar',
		'cta_click'      => 'Butona CTA',
		'share'          => 'Shpërndarje (Share)',
		'file_download'  => 'Shkarkime (PDF, GPX, ZIP)',
	);
}

function tg_stats_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) { return; }
	global $wpdb;
	tg_stats_install();
	$t    = tg_stats_table();
	$days = isset( $_GET['d'] ) ? max( 1, min( 400, (int) $_GET['d'] ) ) : 30;
	$lang = isset( $_GET['l'] ) && in_array( $_GET['l'], tg_langs(), true ) ? $_GET['l'] : '';
	$from = gmdate( 'Y-m-d', strtotime( current_time( 'Y-m-d' ) ) - ( $days - 1 ) * DAY_IN_SECONDS );
	$wl   = $lang ? $wpdb->prepare( ' AND lang=%s', $lang ) : '';
	$tot  = $wpdb->get_results( $wpdb->prepare( "SELECT event, SUM(n) n FROM $t WHERE day >= %s $wl GROUP BY event", $from ), OBJECT_K );
	$lab  = tg_stats_labels();
	$pv   = isset( $tot['pageview'] ) ? (int) $tot['pageview']->n : 0;
	$conv = 0;
	foreach ( array( 'phone_click', 'email_click', 'whatsapp_click', 'generate_lead' ) as $k ) { $conv += isset( $tot[ $k ] ) ? (int) $tot[ $k ]->n : 0; }
	$base = admin_url( 'index.php?page=tg-stats' );
	echo '<div class="wrap"><h1>Statistikat TG</h1>';
	echo '<p style="max-width:760px">Numërim anonim për <b>të gjithë</b> vizitorët (edhe ata që refuzojnë cookies): vetëm totale ditore, pa cookies, pa IP, pa identifikim. Botët dhe përdoruesit e kyçur s\'numërohen. Google Analytics mbetet për analiza të detajuara (vetëm me pëlqim).</p>';
	echo '<p>';
	foreach ( array( 7 => '7 ditë', 30 => '30 ditë', 90 => '90 ditë', 365 => '1 vit' ) as $d => $n ) {
		echo '<a class="button' . ( $d === $days ? ' button-primary' : '' ) . '" href="' . esc_url( add_query_arg( array( 'd' => $d, 'l' => $lang ), $base ) ) . '">' . esc_html( $n ) . '</a> ';
	}
	echo '&nbsp; ';
	foreach ( array_merge( array( '' => 'Të gjitha gjuhët' ), array_combine( tg_langs(), array_map( 'strtoupper', tg_langs() ) ) ) as $l => $n ) {
		echo '<a class="button' . ( $l === $lang ? ' button-primary' : '' ) . '" href="' . esc_url( add_query_arg( array( 'd' => $days, 'l' => $l ), $base ) ) . '">' . esc_html( $n ) . '</a> ';
	}
	echo '</p>';
	echo '<h2>Përmbledhje (' . esc_html( $from ) . ' → sot)</h2><table class="widefat striped" style="max-width:760px"><tbody>';
	foreach ( $lab as $k => $n ) {
		echo '<tr><td>' . esc_html( $n ) . '</td><td style="text-align:right;font-weight:600">' . esc_html( number_format_i18n( isset( $tot[ $k ] ) ? (int) $tot[ $k ]->n : 0 ) ) . '</td></tr>';
	}
	echo '<tr><td><b>Kontakte gjithsej</b> (telefon + email + WhatsApp + formularë)</td><td style="text-align:right;font-weight:700">' . esc_html( number_format_i18n( $conv ) ) . '</td></tr>';
	echo '<tr><td><b>Norma e kontaktit</b> (kontakte / vizita)</td><td style="text-align:right;font-weight:700">' . esc_html( $pv ? number_format_i18n( 100 * $conv / $pv, 2 ) . '%' : '—' ) . '</td></tr>';
	echo '</tbody></table>';

	/* faqet që sjellin më shumë kontakte */
	$top = $wpdb->get_results( $wpdb->prepare(
		"SELECT page, SUM(CASE WHEN event IN ('phone_click','email_click','whatsapp_click','generate_lead') THEN n ELSE 0 END) c, SUM(CASE WHEN event='pageview' THEN n ELSE 0 END) v
		 FROM $t WHERE day >= %s $wl GROUP BY page HAVING c > 0 ORDER BY c DESC, v DESC LIMIT 25", $from ) );
	echo '<h2>Faqet me më shumë kontakte</h2><table class="widefat striped" style="max-width:760px"><thead><tr><th>Faqja</th><th style="text-align:right">Kontakte</th><th style="text-align:right">Vizita</th><th style="text-align:right">Norma</th></tr></thead><tbody>';
	if ( ! $top ) { echo '<tr><td colspan="4">Ende s\'ka të dhëna.</td></tr>'; }
	foreach ( $top as $r ) {
		echo '<tr><td><a href="' . esc_url( home_url( preg_replace( '#^' . preg_quote( wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '#' ) . '#', '/', $r->page ) ) ) . '" target="_blank">' . esc_html( $r->page ) . '</a></td><td style="text-align:right">' . (int) $r->c . '</td><td style="text-align:right">' . (int) $r->v . '</td><td style="text-align:right">' . ( $r->v ? esc_html( number_format_i18n( 100 * $r->c / $r->v, 1 ) ) . '%' : '—' ) . '</td></tr>';
	}
	echo '</tbody></table>';

	/* faqet më të vizituara */
	$pop = $wpdb->get_results( $wpdb->prepare( "SELECT page, SUM(n) v FROM $t WHERE day >= %s AND event='pageview' $wl GROUP BY page ORDER BY v DESC LIMIT 25", $from ) );
	echo '<h2>Faqet më të vizituara</h2><table class="widefat striped" style="max-width:760px"><thead><tr><th>Faqja</th><th style="text-align:right">Vizita</th></tr></thead><tbody>';
	if ( ! $pop ) { echo '<tr><td colspan="2">Ende s\'ka të dhëna.</td></tr>'; }
	foreach ( $pop as $r ) { echo '<tr><td>' . esc_html( $r->page ) . '</td><td style="text-align:right">' . (int) $r->v . '</td></tr>'; }
	echo '</tbody></table>';

	/* sipas ditës */
	$byday = $wpdb->get_results( $wpdb->prepare(
		"SELECT day, SUM(CASE WHEN event='pageview' THEN n ELSE 0 END) v, SUM(CASE WHEN event IN ('phone_click','email_click','whatsapp_click','generate_lead') THEN n ELSE 0 END) c
		 FROM $t WHERE day >= %s $wl GROUP BY day ORDER BY day DESC", $from ) );
	echo '<h2>Sipas ditës</h2><table class="widefat striped" style="max-width:760px"><thead><tr><th>Data</th><th style="text-align:right">Vizita</th><th style="text-align:right">Kontakte</th></tr></thead><tbody>';
	if ( ! $byday ) { echo '<tr><td colspan="3">Ende s\'ka të dhëna.</td></tr>'; }
	foreach ( $byday as $r ) { echo '<tr><td>' . esc_html( $r->day ) . '</td><td style="text-align:right">' . (int) $r->v . '</td><td style="text-align:right">' . (int) $r->c . '</td></tr>'; }
	echo '</tbody></table>';

	/* detaje: formularët dhe butonat */
	$subs = $wpdb->get_results( $wpdb->prepare( "SELECT event, sub, SUM(n) n FROM $t WHERE day >= %s AND sub<>'' $wl GROUP BY event, sub ORDER BY event, n DESC", $from ) );
	if ( $subs ) {
		echo '<h2>Detaje</h2><table class="widefat striped" style="max-width:760px"><thead><tr><th>Ngjarja</th><th>Lloji</th><th style="text-align:right">Numri</th></tr></thead><tbody>';
		foreach ( $subs as $r ) {
			$s = $r->event === 'generate_lead' ? 'Formulari #' . $r->sub : $r->sub;
			echo '<tr><td>' . esc_html( $lab[ $r->event ] ?? $r->event ) . '</td><td>' . esc_html( $s ) . '</td><td style="text-align:right">' . (int) $r->n . '</td></tr>';
		}
		echo '</tbody></table>';
	}
	echo '</div>';
}
