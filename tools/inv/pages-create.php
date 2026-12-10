<?php
/* STAGING: krijon faqet (post type "page") nga lista JSON [{path,title,block,status}]. I përsëritshëm; prindi duhet të jetë para fëmijës.
   wp eval-file pages-create.php lista.json */
if ( strpos( home_url(), 'staging.' ) === false ) { echo "Vetëm te staging\n"; return; }
foreach ( json_decode( file_get_contents( $args[0] ), true ) as $p ) {
	$path = trim( $p['path'], '/' ); $parts = explode( '/', $path ); $slug = array_pop( $parts );
	$ex = get_page_by_path( $path );
	if ( $ex ) { echo "ekziston {$ex->ID} /$path/ ({$ex->post_status})\n"; continue; }
	$parent = $parts ? get_page_by_path( implode( '/', $parts ) ) : null;
	if ( $parts && ! $parent ) { echo "PA PRIND /$path/\n"; continue; }
	$id = wp_insert_post( wp_slash( array( 'post_type' => 'page', 'post_status' => $p['status'] ?? 'publish', 'post_title' => $p['title'], 'post_name' => $slug, 'post_parent' => $parent ? $parent->ID : 0, 'post_content' => empty( $p['block'] ) ? '' : '[tg_block file="' . $p['block'] . '"]' ) ), true );
	echo is_wp_error( $id ) ? 'GABIM ' . $id->get_error_message() . "\n" : "OK $id " . get_permalink( $id ) . "\n";
}
