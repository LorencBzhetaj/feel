<?php
/* STAGING: krijon faqet (post type "page") nga lista JSON [{path,title,block,status,front}]. I përsëritshëm; prindi duhet të jetë para fëmijës.
   Faqe ekzistuese BOSH → merr bllokun dhe publikohet; faqe me përmbajtje s'preket. front:true → faqja kryesore.
   wp eval-file pages-create.php lista.json */
if ( strpos( home_url(), 'staging.' ) === false ) { echo "Vetëm te staging\n"; return; }
foreach ( json_decode( file_get_contents( $args[0] ), true ) as $p ) {
	$path    = trim( $p['path'], '/' );
	$parts   = explode( '/', $path );
	$slug    = array_pop( $parts );
	$content = empty( $p['block'] ) ? '' : '[tg_block file="' . $p['block'] . '"]';
	$status  = $p['status'] ?? 'publish';
	$ex      = get_page_by_path( $path );
	if ( ! $ex && count( $parts ) === 0 ) {   // drafti pa slug të ruajtur s'gjendet nga get_page_by_path
		foreach ( get_posts( array( 'post_type' => 'page', 'post_status' => 'draft', 'name' => $slug, 'numberposts' => 1 ) ) as $x ) { $ex = $x; }
	}
	if ( $ex ) {
		$id = $ex->ID;
		if ( trim( $ex->post_content ) === '' && $content !== '' ) {
			wp_update_post( wp_slash( array( 'ID' => $id, 'post_content' => $content, 'post_status' => $status, 'post_name' => $slug ) ) );
			echo "plotësuar $id " . get_permalink( $id ) . "\n";
		} else {
			echo "ekziston $id /$path/ ({$ex->post_status})\n";
		}
	} else {
		$parent = $parts ? get_page_by_path( implode( '/', $parts ) ) : null;
		if ( $parts && ! $parent ) { echo "PA PRIND /$path/\n"; continue; }
		$id = wp_insert_post( wp_slash( array( 'post_type' => 'page', 'post_status' => $status, 'post_title' => $p['title'], 'post_name' => $slug, 'post_parent' => $parent ? $parent->ID : 0, 'post_content' => $content ) ), true );
		if ( is_wp_error( $id ) ) { echo 'GABIM ' . $id->get_error_message() . "\n"; continue; }
		echo "OK $id " . get_permalink( $id ) . "\n";
	}
	if ( ! empty( $p['front'] ) ) {
		echo 'front: ' . get_option( 'show_on_front' ) . '/' . get_option( 'page_on_front' ) . " → page/$id\n";
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $id );
	}
}
