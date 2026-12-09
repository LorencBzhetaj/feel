<?php
/**
 * Feel Albania — temë e lehtë. Gjithë pamja vjen nga blloqet TG; tema jep vetëm:
 * skeletin HTML, header/footer global, post type-in "tour" (URL /tour/<slug>/ si te siti i vjetër) dhe pastrimin e <head>.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'responsive-embeds' );
} );

/* Turet: e njëjta bazë URL si Tour Master (/tour/<slug>/) */
add_action( 'init', function () {
	register_post_type( 'tour', array(
		'labels'       => array( 'name' => 'Tours', 'singular_name' => 'Tour', 'add_new_item' => 'Add tour', 'edit_item' => 'Edit tour' ),
		'public'       => true,
		'has_archive'  => false,          // lista = faqja /tours/ (bllok)
		'rewrite'      => array( 'slug' => 'tour', 'with_front' => false ),
		'menu_icon'    => 'dashicons-palmtree',
		'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'revisions' ),
		'show_in_rest' => true,
	) );
} );

/* <head> i pastër */
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'wp_head', 'wp_shortlink_wp_head' );
remove_action( 'wp_head', 'rsd_link' );
remove_action( 'wp_head', 'wlwmanifest_link' );
add_action( 'wp_enqueue_scripts', function () {
	/* blloqet kanë CSS-në e tyre; stilet e bllokut të Gutenberg-ut s'duhen te faqet me tg_block */
	if ( is_singular() && strpos( (string) get_post_field( 'post_content', get_queried_object_id() ), '[tg_block' ) !== false ) {
		wp_dequeue_style( 'wp-block-library' );
		wp_dequeue_style( 'wp-block-library-theme' );
		wp_dequeue_style( 'global-styles' );
		wp_dequeue_style( 'classic-theme-styles' );
	}
}, 100 );

/* Header/footer global nga blloqet (një burim i vetëm) */
function fa_global_block( $name ) {
	echo function_exists( 'tg_block_shortcode' ) ? tg_block_shortcode( array( 'file' => $name ) ) : ''; // phpcs:ignore
}

/* Faqet/turet me bllok të plotë: pa titull/wrap të temës */
function fa_is_block_page() {
	return is_singular() && strpos( (string) get_post_field( 'post_content', get_queried_object_id() ), '[tg_block' ) === 0;
}
