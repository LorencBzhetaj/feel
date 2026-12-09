<?php
/* STAGING: krijon postet "tour" nga lista JSON (slug-u i vjetër ruhet). I përsëritshëm: s'krijon dublikata.
   wp eval-file tours-create.php lista.json */
if ( strpos( home_url(), 'staging.' ) === false ) { echo "Vetëm te staging\n"; return; }
foreach ( json_decode( file_get_contents( $args[0] ), true ) as $t ) {
	$ex = get_page_by_path( $t['slug'], OBJECT, 'tour' );
	$d  = array( 'post_type' => 'tour', 'post_status' => 'publish', 'post_title' => $t['title'], 'post_name' => $t['slug'], 'post_content' => '[tg_block file="tour-' . (int) $t['old'] . '"]' );
	if ( $ex ) { echo "ekziston {$ex->ID} {$t['slug']}\n"; continue; }
	$id = wp_insert_post( wp_slash( $d ), true );
	if ( is_wp_error( $id ) ) { echo 'GABIM ' . $t['slug'] . ' ' . $id->get_error_message() . "\n"; continue; }
	update_post_meta( $id, '_fa_old_id', (int) $t['old'] );
	echo ( get_post( $id )->post_name === $t['slug'] ? 'OK' : 'SLUG NDRYSHE' ) . " $id {$t['slug']}\n";
}
