<?php
/* STAGING: krijon postet e Feel Stories nga lista JSON [{slug,title,date,modified,author,cat:[[slug,emri],...],block,url}] me URL-në e vjetër /<kategoria>/<slug>/.
   I përsëritshëm: posti ekzistues s'preket. wp eval-file stories-create.php lista.json */
if ( strpos( home_url(), 'staging.' ) === false ) { echo "Vetëm te staging\n"; return; }
$want = '/%category%/%postname%/';
echo 'permalink: ' . get_option( 'permalink_structure' ) . "\n";
if ( get_option( 'permalink_structure' ) !== $want ) { global $wp_rewrite; $wp_rewrite->set_permalink_structure( $want ); flush_rewrite_rules( false ); echo "→ $want\n"; }
foreach ( json_decode( file_get_contents( $args[0] ), true ) as $p ) {
	$parent = 0;
	foreach ( $p['cat'] as $c ) {
		$t = get_terms( array( 'taxonomy' => 'category', 'slug' => $c[0], 'hide_empty' => false ) );
		if ( $t ) { $parent = (int) $t[0]->term_id; } else { $n = wp_insert_term( $c[1], 'category', array( 'slug' => $c[0], 'parent' => $parent ) ); if ( is_wp_error( $n ) ) { echo 'GABIM ' . $n->get_error_message() . "\n"; continue 2; } $parent = (int) $n['term_id']; }
	}
	$ex = get_posts( array( 'post_type' => 'post', 'name' => $p['slug'], 'post_status' => 'any', 'numberposts' => 1 ) );
	if ( $ex ) { $id = $ex[0]->ID; echo "ekziston $id"; } else {
		$id = wp_insert_post( wp_slash( array( 'post_type' => 'post', 'post_status' => 'publish', 'post_title' => $p['title'], 'post_name' => $p['slug'], 'post_date' => $p['date'], 'post_category' => array( $parent ), 'comment_status' => 'closed', 'ping_status' => 'closed', 'post_content' => '[tg_block file="' . $p['block'] . '"]' ) ), true );
		if ( is_wp_error( $id ) ) { echo 'GABIM ' . $id->get_error_message() . "\n"; continue; }
		global $wpdb; $wpdb->update( $wpdb->posts, array( 'post_modified' => $p['modified'], 'post_modified_gmt' => get_gmt_from_date( $p['modified'] ) ), array( 'ID' => $id ) ); clean_post_cache( $id );
		if ( $p['author'] !== '' ) { update_post_meta( $id, 'tg_author', $p['author'] ); }
		echo "OK $id";
	}
	$u = wp_parse_url( get_permalink( $id ), PHP_URL_PATH );
	echo " $u " . ( $u === $p['url'] ? '= URL e vjetër' : 'GABIM URL, duhej ' . $p['url'] ) . "\n";
}
