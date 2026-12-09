<?php
/* INVENTARI i fotove kryesore (vetëm lexim, JSON). Server:
     wp eval-file alt-inv.php post [kategori-për-të-përjashtuar,…]  > inv.json
   Për çdo post: id, gjuha (Polylang), kategoritë, ID e fotos, gjuha e fotos, alt-i aktual, skedari, miniatura, titulli, URL.
   Hapi tjetër: shkarko miniaturat -> contact-sheet.js -> SHIKO fotot dhe shkruaj alt-et (përshkruaj atë që shihet;
   emri i vendit vetëm kur fotoja e tregon qartë) -> alts.json { "<id-foto>": ["alt EN", "alt SQ"] } -> alt-apply.php. */
$type  = isset( $args[0] ) ? $args[0] : 'post';
$skip  = isset( $args[1] ) && $args[1] !== '' ? explode( ',', $args[1] ) : array();
$langs = function_exists( 'pll_languages_list' ) ? pll_languages_list() : array( '' );
$out   = array();
foreach ( $langs as $lang ) {
	$q = array( 'post_type' => $type, 'post_status' => array( 'publish', 'future' ), 'posts_per_page' => -1 );
	if ( $lang !== '' ) { $q['lang'] = $lang; }
	foreach ( get_posts( $q ) as $p ) {
		$cats = $type === 'post' ? wp_list_pluck( get_the_category( $p->ID ), 'slug' ) : array();
		if ( $skip && array_intersect( $cats, $skip ) ) { continue; }
		$t = (int) get_post_thumbnail_id( $p->ID );
		$out[] = array(
			'id' => $p->ID, 'lang' => $lang, 'cats' => implode( ',', $cats ), 't' => $t,
			'tlang' => ( $t && function_exists( 'pll_get_post_language' ) ) ? pll_get_post_language( $t ) : '',
			'alt' => $t ? get_post_meta( $t, '_wp_attachment_image_alt', true ) : '',
			'file' => $t ? get_post_meta( $t, '_wp_attached_file', true ) : '',
			'thumb' => $t ? wp_get_attachment_image_url( $t, 'medium' ) : '',
			'title' => $p->post_title, 'url' => get_permalink( $p->ID ),
		);
	}
}
echo wp_json_encode( $out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES );
