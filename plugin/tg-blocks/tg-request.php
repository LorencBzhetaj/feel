<?php
/**
 * TG Request — formulari "Ask for this date / Ask for your tour" (pa pagesë: "Sending a request is not a payment").
 *  - POST /wp-json/tg/v1/request (JSON ose form-data), thirret nga blloqet me fetch().
 *  - Çdo kërkesë ruhet si post privat "tg_request" (wp-admin → Requests), që s'humbet asnjë nëse email-i dështon.
 *  - Email te 'request_to' (site-config). Jo-production (staging) → te admin_email.
 *  - Anti-spam pa CAPTCHA/cookies: fushë honeypot, kohë minimale plotësimi, kufi 5 kërkesa / orë / IP.
 *  - S'i dërgohet email klientit (që formulari të mos përdoret për të dërguar spam te adresa të huaja).
 * Çaktivizim: define( 'TG_REQUEST_DISABLED', true ).
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( defined( 'TG_REQUEST_DISABLED' ) && TG_REQUEST_DISABLED ) { return; }

add_action( 'init', function () {
	register_post_type( 'tg_request', array(
		'labels'          => array( 'name' => 'Requests', 'singular_name' => 'Request', 'menu_name' => 'Requests' ),
		'public'          => false,
		'show_ui'         => true,
		'show_in_menu'    => true,
		'menu_icon'       => 'dashicons-email-alt',
		'capability_type' => 'post',
		'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
		'map_meta_cap'    => true,
		'supports'        => array( 'title', 'editor' ),
	) );
} );

function tg_request_fields() {
	return array(
		'name'    => array( 'label' => 'Name', 'max' => 120, 'req' => true ),
		'contact' => array( 'label' => 'Email or WhatsApp', 'max' => 160, 'req' => true ),
		'tour'    => array( 'label' => 'Tour', 'max' => 200 ),
		'date'    => array( 'label' => 'Date', 'max' => 60 ),
		'people'  => array( 'label' => 'People', 'max' => 20 ),
		'start'   => array( 'label' => 'Start from', 'max' => 60 ),
		'price'   => array( 'label' => 'Price shown on the page', 'max' => 60 ),
		'message' => array( 'label' => 'Message', 'max' => 3000, 'area' => true ),
		'page'    => array( 'label' => 'Sent from', 'max' => 300 ),
	);
}

function tg_request_client_ip() {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
	return apply_filters( 'tg_client_ip', $ip );
}

/* Pas Cloudflare: IP-ja reale vjen te CF-Connecting-IP, por besohet VETËM kur REMOTE_ADDR është IP e Cloudflare.
   Rangjet: https://www.cloudflare.com/ips/ (kontrollohen në lançim). */
if ( ! has_filter( 'tg_client_ip' ) ) {
	add_filter( 'tg_client_ip', function ( $ip ) {
		if ( empty( $_SERVER['HTTP_CF_CONNECTING_IP'] ) || ! tg_ip_is_cloudflare( $ip ) ) { return $ip; }
		$cf = trim( (string) $_SERVER['HTTP_CF_CONNECTING_IP'] );
		return filter_var( $cf, FILTER_VALIDATE_IP ) ? $cf : $ip;
	} );
}
function tg_ip_is_cloudflare( $ip ) {
	$ranges = array( '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
		'2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32' );
	$bin = @inet_pton( $ip );
	if ( $bin === false ) { return false; }
	foreach ( $ranges as $r ) {
		list( $net, $bits ) = explode( '/', $r );
		$nb = @inet_pton( $net );
		if ( $nb === false || strlen( $nb ) !== strlen( $bin ) ) { continue; }
		$bytes = intdiv( (int) $bits, 8 ); $rem = (int) $bits % 8;
		if ( substr( $bin, 0, $bytes ) !== substr( $nb, 0, $bytes ) ) { continue; }
		if ( $rem === 0 ) { return true; }
		$mask = chr( ( 0xFF << ( 8 - $rem ) ) & 0xFF );
		if ( ( $bin[ $bytes ] & $mask ) === ( $nb[ $bytes ] & $mask ) ) { return true; }
	}
	return false;
}

add_action( 'rest_api_init', function () {
	register_rest_route( 'tg/v1', '/request', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => 'tg_request_handle',
	) );
} );

function tg_request_handle( WP_REST_Request $req ) {
	$p = $req->get_json_params();
	if ( ! is_array( $p ) || ! $p ) { $p = $req->get_body_params(); }
	$p = is_array( $p ) ? $p : array();

	/* honeypot + kohë minimale (3 s) */
	if ( ! empty( $p['website'] ) ) { return new WP_REST_Response( array( 'ok' => true ), 200 ); }
	$t = isset( $p['t'] ) ? (int) $p['t'] : 0;
	if ( $t <= 0 || ( time() * 1000 - $t ) < 3000 ) {
		return new WP_REST_Response( array( 'ok' => false, 'error' => 'Please wait a moment and send again.' ), 400 );
	}
	/* kufi: 5 / orë / IP */
	$key = 'tg_req_' . md5( tg_request_client_ip() );
	$n   = (int) get_transient( $key );
	if ( $n >= 5 ) {
		return new WP_REST_Response( array( 'ok' => false, 'error' => 'Too many requests. Please write to us on WhatsApp.' ), 429 );
	}

	$data = array();
	foreach ( tg_request_fields() as $k => $f ) {
		$v = isset( $p[ $k ] ) ? (string) $p[ $k ] : '';
		$v = ! empty( $f['area'] ) ? sanitize_textarea_field( $v ) : sanitize_text_field( $v );
		$v = mb_substr( trim( $v ), 0, $f['max'] );
		if ( ! empty( $f['req'] ) && $v === '' ) {
			return new WP_REST_Response( array( 'ok' => false, 'error' => 'Please fill in your name and an email or WhatsApp number.' ), 400 );
		}
		$data[ $k ] = $v;
	}
	$is_email = is_email( $data['contact'] );
	if ( ! $is_email && ! preg_match( '/^\+?[0-9 ()\-]{7,20}$/', $data['contact'] ) ) {
		return new WP_REST_Response( array( 'ok' => false, 'error' => 'Please give a valid email address or a phone / WhatsApp number.' ), 400 );
	}
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );

	$lines = array();
	foreach ( tg_request_fields() as $k => $f ) {
		if ( $data[ $k ] !== '' ) { $lines[] = $f['label'] . ': ' . $data[ $k ]; }
	}
	$body  = implode( "\n", $lines );
	$title = trim( $data['name'] . ' — ' . ( $data['tour'] !== '' ? $data['tour'] : 'General request' ) . ( $data['date'] !== '' ? ' — ' . $data['date'] : '' ) );

	$id = wp_insert_post( array(
		'post_type'    => 'tg_request',
		'post_status'  => 'private',
		'post_title'   => $title,
		'post_content' => $body,
	), true );

	$to = wp_get_environment_type() === 'production' ? (string) tg_cfg( 'request_to' ) : get_option( 'admin_email' );
	if ( ! is_email( $to ) ) { $to = get_option( 'admin_email' ); }
	$headers = array( 'Content-Type: text/plain; charset=UTF-8' );
	if ( $is_email ) { $headers[] = 'Reply-To: ' . str_replace( array( "\r", "\n", '<', '>', ',' ), '', $data['name'] ) . ' <' . $data['contact'] . '>'; }
	$subject = ( tg_cfg( 'request_subject' ) ?: 'New request' ) . ': ' . $title;
	if ( wp_get_environment_type() !== 'production' ) { $subject = '[STAGING] ' . $subject; }
	$sent = wp_mail( $to, $subject, $body . "\n\n—\n" . home_url( '/wp-admin/post.php?post=' . (int) $id . '&action=edit' ), $headers );
	if ( ! is_wp_error( $id ) ) { update_post_meta( $id, '_tg_mail_sent', $sent ? 1 : 0 ); }

	if ( is_wp_error( $id ) && ! $sent ) {
		return new WP_REST_Response( array( 'ok' => false, 'error' => 'Sorry, something went wrong. Please write to us on WhatsApp.' ), 500 );
	}
	return new WP_REST_Response( array( 'ok' => true ), 200 );
}

/* kolona "Email" te lista e kërkesave */
add_filter( 'manage_tg_request_posts_columns', function ( $c ) { $c['tg_mail'] = 'Email sent'; return $c; } );
add_action( 'manage_tg_request_posts_custom_column', function ( $col, $id ) {
	if ( $col === 'tg_mail' ) { echo get_post_meta( $id, '_tg_mail_sent', true ) ? 'yes' : '<strong style="color:#b42318">no</strong>'; }
}, 10, 2 );
