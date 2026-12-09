<?php
/* Shablloni i vetëm: faqet/turet me bllok TG dalin të plota; të tjerat me një wrap të thjeshtë. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
if ( have_posts() ) {
	while ( have_posts() ) {
		the_post();
		if ( fa_is_block_page() ) {
			the_content();
		} else {
			echo '<article class="fa-wrap fa-plain">';
			if ( is_singular() ) { the_title( '<h1>', '</h1>' ); } else { the_title( '<h2><a href="' . esc_url( get_permalink() ) . '">', '</a></h2>' ); }
			is_singular() ? the_content() : the_excerpt();
			echo '</article>';
		}
	}
} else {
	echo '<div class="fa-wrap fa-plain"><h1>Page not found</h1><p><a href="' . esc_url( home_url( '/' ) ) . '">Back to the home page</a></p></div>';
}
get_footer();
