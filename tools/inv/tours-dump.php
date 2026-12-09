<?php
/* VETËM LEXIM. Nxjerr të gjitha turet e sitit të vjetër (Tour Master + GoodLayers) në JSON.
   php wp-cli.phar --path=~/public_html/feelalbania --skip-plugins --skip-themes eval-file tours-dump.php > tours.json */
global $wpdb;
$out = array();
$ids = $wpdb->get_col( "SELECT ID FROM {$wpdb->posts} WHERE post_type='tour' AND post_status='publish' ORDER BY ID" );
$att = function ( $id ) {
	$id = (int) $id; if ( ! $id ) return null;
	return array( 'id' => $id, 'file' => get_post_meta( $id, '_wp_attached_file', true ), 'alt' => get_post_meta( $id, '_wp_attachment_image_alt', true ), 'title' => get_the_title( $id ) );
};
foreach ( $ids as $id ) {
	$p   = get_post( $id );
	$pb  = get_post_meta( $id, 'gdlr-core-page-builder', true );
	$opt = get_post_meta( $id, 'tourmaster-tour-option', true );
	$imgs = array();
	$walk = function ( $x ) use ( &$walk, &$imgs ) {
		if ( is_array( $x ) ) {
			foreach ( $x as $k => $v ) {
				if ( ( $k === 'id' || $k === 'image' || $k === 'thumbnail-id' ) && is_numeric( $v ) && (int) $v > 0 ) $imgs[] = (int) $v;
				$walk( $v );
			}
		}
	};
	$walk( $pb ); $walk( is_array( $opt ) ? ( $opt['header-slider'] ?? array() ) : array() );
	$thumb = (int) get_post_meta( $id, '_thumbnail_id', true );
	if ( $thumb ) array_unshift( $imgs, $thumb );
	$media = array();
	foreach ( array_unique( $imgs ) as $m ) { $a = $att( $m ); if ( $a && $a['file'] ) $media[] = $a; }
	$terms = $wpdb->get_results( $wpdb->prepare( "SELECT tt.taxonomy, t.slug, t.name FROM {$wpdb->term_relationships} r JOIN {$wpdb->term_taxonomy} tt ON tt.term_taxonomy_id=r.term_taxonomy_id JOIN {$wpdb->terms} t ON t.term_id=tt.term_id WHERE r.object_id=%d", $id ), ARRAY_A );
	$out[] = array(
		'id' => $id, 'title' => $p->post_title, 'slug' => $p->post_name, 'excerpt' => $p->post_excerpt, 'content' => $p->post_content,
		'pb' => $pb, 'opt' => $opt,
		'price' => get_post_meta( $id, 'tourmaster-tour-price', true ), 'dur' => get_post_meta( $id, 'tourmaster-tour-duration', true ),
		'seo' => array( get_post_meta( $id, '_yoast_wpseo_title', true ), get_post_meta( $id, '_yoast_wpseo_metadesc', true ), get_post_meta( $id, '_aioseop_title', true ), get_post_meta( $id, '_aioseop_description', true ) ),
		'thumb' => $thumb, 'media' => $media, 'terms' => $terms, 'menu_order' => $p->menu_order,
	);
}
echo wp_json_encode( $out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
