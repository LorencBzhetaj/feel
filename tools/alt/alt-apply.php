<?php
/* ALT-et e fotove kryesore, një për çdo gjuhë. Server (GJITHMONË së pari "dry", backup DB para "run"):
     wp db export ~/backup-para-alt.sql
     wp eval-file alt-apply.php alts.json dry ids.json
     wp eval-file alt-apply.php alts.json run ids.json
   alts.json: { "<id-foto>": ["alt gjuha1", "alt gjuha2", …] } sipas radhës së pll_languages_list() (njëgjuhësh: një element)
   ids.json:  [ id-të e posteve që preken ]
   Polylang: çdo post merr versionin e fotos në gjuhën e vet — "përkthim media" = i njëjti skedar, rresht i ri
   (PLL()->model->post->create_media_translation). Pa Polylang: vendoset vetëm alt-i i parë. Idempotent. */
$alts  = json_decode( file_get_contents( $args[0] ), true );
$dry   = isset( $args[1] ) && $args[1] === 'dry';
$ids   = json_decode( file_get_contents( $args[2] ), true );
$pll   = function_exists( 'pll_languages_list' ) && function_exists( 'PLL' );
$langs = $pll ? pll_languages_list() : array( '' );
$prim  = $langs[0];
$use   = array(); /* foto => [gjuha => [poste]] */
foreach ( $langs as $lang ) {
	$q = array( 'post_type' => 'any', 'post_status' => array( 'publish', 'future' ), 'posts_per_page' => -1, 'post__in' => $ids, 'fields' => 'ids' );
	if ( $lang !== '' ) { $q['lang'] = $lang; }
	foreach ( get_posts( $q ) as $pid ) {
		$t = (int) get_post_thumbnail_id( $pid );
		if ( $t ) { $use[ $t ][ $lang ][] = $pid; }
	}
}
$miss = array_diff( array_keys( $use ), array_map( 'intval', array_keys( $alts ) ) );
if ( $miss ) { echo 'GABIM: pa alt për fotot ' . implode( ',', $miss ) . "\n"; return; }
$created = 0; $set = 0; $thumbs = 0;
foreach ( $use as $t => $by ) {
	$tl = $pll ? ( pll_get_post_language( $t ) ?: $prim ) : '';
	if ( $pll && ! pll_get_post_language( $t ) && ! $dry ) { pll_set_post_language( $t, $prim ); }
	foreach ( $langs as $i => $lang ) {
		if ( empty( $by[ $lang ] ) && $lang !== $tl ) { continue; }
		if ( ! isset( $alts[ $t ][ $i ] ) ) { echo "GABIM: s'ka alt [$i] për $t\n"; continue; }
		$mid = $lang === $tl ? $t : (int) pll_get_post( $t, $lang );
		if ( ! $mid ) {
			if ( $dry ) { echo "[dry] krijo versionin $lang të fotos $t\n"; $mid = -1; }
			else {
				$mid = (int) PLL()->model->post->create_media_translation( $t, $lang ); $created++;
				if ( ! $mid ) { echo "GABIM: s'u krijua $lang për $t\n"; continue; }
			}
		}
		$old = $mid > 0 ? get_post_meta( $mid, '_wp_attachment_image_alt', true ) : '';
		if ( ! $dry && $mid > 0 ) { update_post_meta( $mid, '_wp_attachment_image_alt', $alts[ $t ][ $i ] ); $set++; }
		echo "$t $lang -> $mid | '$old' => '{$alts[$t][$i]}'\n";
		foreach ( isset( $by[ $lang ] ) ? $by[ $lang ] : array() as $pid ) {
			if ( (int) get_post_thumbnail_id( $pid ) !== $mid ) {
				if ( ! $dry && $mid > 0 ) { set_post_thumbnail( $pid, $mid ); }
				$thumbs++; echo "   posti $pid ($lang) -> $mid\n";
			}
		}
	}
}
echo "media të reja: $created · alt të vendosur: $set · foto kryesore të ndërruara: $thumbs" . ( $dry ? ' (DRY)' : '' ) . "\n";
