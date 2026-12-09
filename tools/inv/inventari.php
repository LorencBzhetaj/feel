<?php
// Inventari i feel-albania.com — VETËM LEXIM. Ekzekuto:
// php wp-cli.phar --skip-plugins --skip-themes eval-file inventari.php > inventari.json
global $wpdb;
$P = $wpdb->prefix;

function fa_walk_text( $v, &$txt, &$imgs ) {
	if ( is_array( $v ) ) {
		foreach ( $v as $k => $x ) {
			if ( is_string( $k ) && preg_match( '/(^|-)(image|thumbnail|background-image|gallery)(-|$)/', $k ) && is_numeric( $x ) ) {
				$imgs[] = (int) $x;
			}
			if ( $k === 'gallery' && is_array( $x ) ) {
				foreach ( $x as $g ) { if ( isset( $g['id'] ) ) $imgs[] = (int) $g['id']; }
			}
			fa_walk_text( $x, $txt, $imgs );
		}
	} elseif ( is_string( $v ) ) {
		if ( preg_match_all( '/wp-image-(\d+)/', $v, $m ) ) foreach ( $m[1] as $i ) $imgs[] = (int) $i;
		$t = trim( wp_strip_all_tags( $v ) );
		if ( strlen( $t ) > 25 && strpos( $t, ' ' ) !== false ) $txt[] = $t;
	}
}

function fa_item( $p ) {
	$pb   = get_post_meta( $p->ID, 'gdlr-core-page-builder', true );
	$txt  = array(); $imgs = array();
	fa_walk_text( $pb, $txt, $imgs );
	fa_walk_text( $p->post_content, $txt, $imgs );
	$thumb = (int) get_post_meta( $p->ID, '_thumbnail_id', true );
	if ( $thumb ) $imgs[] = $thumb;
	$txt   = array_values( array_unique( $txt ) );
	$words = str_word_count( implode( ' ', $txt ) );
	$row = array(
		'id' => $p->ID, 'type' => $p->post_type, 'status' => $p->post_status,
		'slug' => $p->post_name, 'title' => $p->post_title, 'parent' => $p->post_parent,
		'date' => $p->post_date, 'modified' => $p->post_modified,
		'template' => get_post_meta( $p->ID, '_wp_page_template', true ),
		'builder' => $pb ? 'goodlayers' : ( $p->post_content ? 'editor' : 'bosh' ),
		'words' => $words, 'images' => array_values( array_unique( $imgs ) ),
		'seo_title' => get_post_meta( $p->ID, '_yoast_wpseo_title', true ),
		'seo_desc' => get_post_meta( $p->ID, '_yoast_wpseo_metadesc', true ),
		'old_slugs' => get_post_meta( $p->ID, '_wp_old_slug' ),
	);
	$tax = array();
	foreach ( get_object_taxonomies( $p->post_type ) as $t ) {
		$terms = wp_get_object_terms( $p->ID, $t, array( 'fields' => 'slugs' ) );
		if ( ! is_wp_error( $terms ) && $terms ) $tax[ $t ] = $terms;
	}
	// taksonomitë e Tour Master s'janë të regjistruara (pa plugin) → lexim direkt
	$rows = $GLOBALS['wpdb']->get_results( $GLOBALS['wpdb']->prepare(
		"SELECT tt.taxonomy, t.slug FROM {$GLOBALS['wpdb']->term_relationships} tr
		 JOIN {$GLOBALS['wpdb']->term_taxonomy} tt ON tt.term_taxonomy_id=tr.term_taxonomy_id
		 JOIN {$GLOBALS['wpdb']->terms} t ON t.term_id=tt.term_id WHERE tr.object_id=%d", $p->ID ) );
	foreach ( $rows as $r ) $tax[ $r->taxonomy ][] = $r->slug;
	foreach ( $tax as $k => $v ) $tax[ $k ] = array_values( array_unique( $v ) );
	$row['tax'] = $tax;
	if ( $p->post_type === 'tour' ) {
		$opt = get_post_meta( $p->ID, 'tourmaster-tour-option', true );
		$row['tour'] = array(
			'price'       => get_post_meta( $p->ID, 'tourmaster-tour-price', true ),
			'price_range' => get_post_meta( $p->ID, 'tourmaster-tour-price-range', true ),
			'duration'    => get_post_meta( $p->ID, 'tourmaster-tour-duration', true ),
			'max_people'  => get_post_meta( $p->ID, 'tourmaster-max-people', true ),
			'discount'    => get_post_meta( $p->ID, 'tourmaster-tour-discount', true ),
			'rating'      => get_post_meta( $p->ID, 'tourmaster-tour-rating', true ),
			'has_dates'   => (bool) get_post_meta( $p->ID, 'tourmaster-tour-date', true ),
			'option_keys' => is_array( $opt ) ? array_keys( $opt ) : array(),
			'booking'     => is_array( $opt ) ? array_intersect_key( $opt, array_flip( array( 'form-settings', 'enable-payment', 'tour-price-text', 'tour-price-discount-text', 'duration-text', 'tour-type', 'date-range', 'multiple-duration', 'tour-timing-method', 'enquiry-form', 'tour-price-type', 'require-admin-confirmation' ) ) ) : array(),
		);
	}
	return $row;
}

$out = array( 'site' => get_option( 'home' ), 'generated' => current_time( 'mysql' ) );
foreach ( array( 'page', 'tour', 'post', 'portfolio' ) as $pt ) {
	$ps = get_posts( array( 'post_type' => $pt, 'post_status' => array( 'publish', 'draft', 'private', 'pending', 'future' ), 'numberposts' => -1, 'orderby' => 'menu_order title', 'order' => 'ASC' ) );
	$out[ $pt ] = array_map( 'fa_item', $ps );
}

// taksonomitë
$out['terms'] = $wpdb->get_results( "SELECT tt.taxonomy, t.term_id, t.slug, t.name, tt.parent, tt.count, CHAR_LENGTH(tt.description) desc_len
	FROM {$wpdb->term_taxonomy} tt JOIN {$wpdb->terms} t ON t.term_id=tt.term_id
	WHERE tt.taxonomy NOT IN ('nav_menu','product_type','product_visibility','action-group','wp_theme')
	ORDER BY tt.taxonomy, t.name", ARRAY_A );

// menutë
$out['menus'] = array();
foreach ( $wpdb->get_results( "SELECT t.term_id, t.name FROM {$wpdb->term_taxonomy} tt JOIN {$wpdb->terms} t ON t.term_id=tt.term_id WHERE tt.taxonomy='nav_menu'" ) as $m ) {
	$items = $wpdb->get_results( $wpdb->prepare( "SELECT p.ID, p.post_title, p.menu_order,
		MAX(CASE WHEN pm.meta_key='_menu_item_type' THEN pm.meta_value END) type,
		MAX(CASE WHEN pm.meta_key='_menu_item_object' THEN pm.meta_value END) object,
		MAX(CASE WHEN pm.meta_key='_menu_item_object_id' THEN pm.meta_value END) object_id,
		MAX(CASE WHEN pm.meta_key='_menu_item_menu_item_parent' THEN pm.meta_value END) parent,
		MAX(CASE WHEN pm.meta_key='_menu_item_url' THEN pm.meta_value END) url
		FROM {$wpdb->term_relationships} tr JOIN {$wpdb->posts} p ON p.ID=tr.object_id
		LEFT JOIN {$wpdb->postmeta} pm ON pm.post_id=p.ID
		WHERE tr.term_taxonomy_id=(SELECT term_taxonomy_id FROM {$wpdb->term_taxonomy} WHERE term_id=%d AND taxonomy='nav_menu')
		GROUP BY p.ID ORDER BY p.menu_order", $m->term_id ), ARRAY_A );
	foreach ( $items as &$it ) {
		if ( ! $it['post_title'] && $it['object_id'] ) {
			$it['post_title'] = $it['type'] === 'taxonomy'
				? $wpdb->get_var( $wpdb->prepare( "SELECT name FROM {$wpdb->terms} WHERE term_id=%d", $it['object_id'] ) )
				: get_the_title( (int) $it['object_id'] );
		}
	}
	$out['menus'][ $m->name ] = $items;
}
$out['menu_locations'] = get_theme_mod( 'nav_menu_locations' );

// rezervimet / porositë (vetëm numra, pa të dhëna personale)
$out['tourmaster_orders'] = $wpdb->get_results( "SELECT order_status, COUNT(*) n, MIN(booking_date) first, MAX(booking_date) last FROM {$P}tourmaster_order GROUP BY order_status", ARRAY_A );
$out['tourmaster_reviews'] = (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$P}tourmaster_review" );
$out['wc_orders'] = $wpdb->get_results( "SELECT status, COUNT(*) n, MIN(date_created_gmt) first, MAX(date_created_gmt) last FROM {$P}wc_orders GROUP BY status", ARRAY_A );
$out['wc_products'] = $wpdb->get_results( "SELECT post_status, COUNT(*) n FROM {$wpdb->posts} WHERE post_type='product' GROUP BY post_status", ARRAY_A );
$out['cf7_forms'] = $wpdb->get_results( "SELECT ID, post_title FROM {$wpdb->posts} WHERE post_type='wpcf7_contact_form'", ARRAY_A );
$out['postman_sent_mail'] = $wpdb->get_results( "SELECT DATE_FORMAT(post_date,'%Y') y, COUNT(*) n FROM {$wpdb->posts} WHERE post_type='postman_sent_mail' GROUP BY y", ARRAY_A );

// opsione kryesore
foreach ( array( 'blogname', 'blogdescription', 'admin_email', 'show_on_front', 'page_on_front', 'page_for_posts', 'permalink_structure', 'WPLANG', 'tourmaster_general', 'tourmaster_payment' ) as $o ) {
	$v = get_option( $o );
	if ( in_array( $o, array( 'tourmaster_general', 'tourmaster_payment' ), true ) && is_array( $v ) ) {
		// vetëm çelësat + vlerat jo-sekrete
		$safe = array();
		foreach ( $v as $k => $x ) {
			if ( preg_match( '/(key|secret|token|pass|signature|merchant|client-id|api)/i', $k ) ) { $safe[ $k ] = $x ? '[i vendosur]' : ''; continue; }
			$safe[ $k ] = is_scalar( $x ) ? mb_substr( (string) $x, 0, 200 ) : '[array]';
		}
		$v = $safe;
	}
	$out['options'][ $o ] = $v;
}

// media
$out['media'] = array(
	'count' => (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_type='attachment'" ),
	'mime'  => $wpdb->get_results( "SELECT post_mime_type, COUNT(*) n FROM {$wpdb->posts} WHERE post_type='attachment' GROUP BY post_mime_type ORDER BY n DESC", ARRAY_A ),
	'no_alt' => (int) $wpdb->get_var( "SELECT COUNT(*) FROM {$wpdb->posts} p LEFT JOIN {$wpdb->postmeta} m ON m.post_id=p.ID AND m.meta_key='_wp_attachment_image_alt' WHERE p.post_type='attachment' AND p.post_mime_type LIKE 'image/%' AND (m.meta_value IS NULL OR m.meta_value='')" ),
);
echo wp_json_encode( $out, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
