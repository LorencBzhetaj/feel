<?php
/* LEXIM: postet, faqet dhe portofolat e publikuar me përmbajtjen (post_content + GoodLayers page builder), SEO, kategoritë, fotot.
   wp --skip-plugins --skip-themes eval-file posts-dump.php > posts-all.json */
global $wpdb; $out = array(); $up = wp_get_upload_dir()['baseurl'];
foreach ( $wpdb->get_results( "SELECT * FROM {$wpdb->posts} WHERE post_status='publish' AND post_type IN ('post','page','portfolio')" ) as $p ) {
	$terms = $wpdb->get_results( $wpdb->prepare( "SELECT t.term_id id,t.name,t.slug,tt.taxonomy tax,tt.parent FROM {$wpdb->terms} t JOIN {$wpdb->term_taxonomy} tt USING(term_id) JOIN {$wpdb->term_relationships} r USING(term_taxonomy_id) WHERE r.object_id=%d", $p->ID ) );
	$pb = get_post_meta( $p->ID, 'gdlr-core-page-builder', true );
	if ( is_string( $pb ) && $pb !== '' ) { $j = json_decode( $pb, true ); $pb = $j === null ? $pb : $j; }
	$th = (int) get_post_meta( $p->ID, '_thumbnail_id', true );
	$out[] = array( 'id' => (int) $p->ID, 'type' => $p->post_type, 'slug' => $p->post_name, 'title' => $p->post_title, 'date' => $p->post_date, 'modified' => $p->post_modified, 'excerpt' => $p->post_excerpt, 'content' => $p->post_content, 'pb' => $pb, 'terms' => $terms,
		'thumb' => $th ? get_post_meta( $th, '_wp_attached_file', true ) : '', 'primary' => get_post_meta( $p->ID, '_yoast_wpseo_primary_category', true ),
		'seo' => array( get_post_meta( $p->ID, '_yoast_wpseo_title', true ), get_post_meta( $p->ID, '_yoast_wpseo_metadesc', true ) ) );
}
$media = array();
foreach ( $wpdb->get_results( "SELECT ID,post_title FROM {$wpdb->posts} WHERE post_type='attachment' AND post_mime_type LIKE 'image/%'" ) as $m ) {
	$md = get_post_meta( $m->ID, '_wp_attachment_metadata', true );
	$media[ $m->ID ] = array( 'file' => get_post_meta( $m->ID, '_wp_attached_file', true ), 'title' => $m->post_title, 'alt' => get_post_meta( $m->ID, '_wp_attachment_image_alt', true ), 'w' => $md['width'] ?? 0, 'h' => $md['height'] ?? 0 );
}
$tx = $wpdb->get_results( "SELECT t.term_id id,t.name,t.slug,tt.taxonomy tax,tt.parent,tt.count,tt.description FROM {$wpdb->terms} t JOIN {$wpdb->term_taxonomy} tt USING(term_id) WHERE tt.taxonomy IN ('tour-destination','category')" );
echo json_encode( array( 'posts' => $out, 'media' => $media, 'terms' => $tx ), JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE );
