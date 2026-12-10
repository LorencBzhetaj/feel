<?php
/* STAGING (vetëm lexim): çdo URL e vjetër → a mbetet, a ridrejtohet te një faqe që ekziston, apo mungon. wp eval-file redirects-check.php urls.txt */
$n = array( 'mbetet' => 0, '301' => 0, 'post' => 0, 'GABIM' => 0 );
$ok = function ( $p ) { $p = trim( (string) wp_parse_url( $p, PHP_URL_PATH ), '/' ); if ( $p === '' ) { return true; } if ( strpos( $p, 'tour/' ) === 0 ) { $x = get_page_by_path( substr( $p, 5 ), OBJECT, 'tour' ); } else { $x = get_page_by_path( $p ); } return $x && $x->post_status === 'publish'; };
foreach ( file( $args[0], FILE_IGNORE_NEW_LINES ) as $l ) {
	list( $g, $u ) = explode( "\t", $l );
	$path = (string) wp_parse_url( $u, PHP_URL_PATH );
	if ( $g === 'post-sitemap' ) { $n['post']++; continue; }
	if ( $ok( $path ) ) { $n['mbetet']++; continue; }
	$to = tg_redirect_target( $path );
	if ( $to !== '' && $ok( $to ) ) { $n['301']++; } else { $n['GABIM']++; echo "GABIM $path -> $to\n"; }
}
echo json_encode( $n ) . "\n";
