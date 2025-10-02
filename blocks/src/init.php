<?php
/**
 * Blocks Initializer
 *
 * Enqueue CSS/JS of all the blocks.
 *
 * @since   1.0.0
 * @package CGB
 */

// Exit if accessed directly.
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function ythumb_cgb_block_assets() {

	global $post;
	// Register block editor script for backend.
	wp_register_script(
		'ythumb-cgb-block-js', // Handle.
		plugins_url( '/dist/blocks.build.js', dirname( __FILE__ ) ), // Block.build.js: We register the block here. Built with Webpack.
		array( 'wp-blocks', 'wp-i18n', 'wp-element', 'wp-editor' ), // Dependencies, defined above.
		filemtime( plugin_dir_path( __DIR__ ) . 'dist/blocks.build.js' ), // Version: filemtime — Gets file modification time.
		true // Enqueue the script in the footer.
	);

	// Register block editor styles for backend.
	wp_register_style(
		'ythumb-cgb-block-editor-css', // Handle.
		plugins_url( 'dist/blocks.editor.build.css', dirname( __FILE__ ) ), // Block editor CSS.
		array( 'wp-edit-blocks' ), // Dependency to include the CSS after it.
		filemtime( plugin_dir_path( __DIR__ ) . 'dist/blocks.editor.build.css' ) // Version: File modification time.
	);

	// WP Localized globals. Use dynamic PHP stuff in JavaScript via `cgbGlobal` object.
	$post_id = (isset($post->ID)) ? $post->ID : 0;
	wp_localize_script(
		'ythumb-cgb-block-js',
		'ythumb', // Array containing dynamic data for a JS Global.
		[
			'pluginDirPath' => plugin_dir_path( __DIR__ ),
			'pluginDirUrl'  => plugin_dir_url( __DIR__ ),
			'pizza' => wp_create_nonce( 'wp_rest' ),
			'thumb' => get_post_meta($post_id,'_thumbnail_id',true),
			'post_id' => $post_id,
			'action' => get_rest_url(get_current_blog_id(),'ythumb/v1/set'),
			// Add more data here that you want to access from `cgbGlobal` object.
		]
	);

	/**
	 * Register Gutenberg block on server-side.
	 *
	 * Register the block on server-side to ensure that the block
	 * scripts and styles for both frontend and backend are
	 * enqueued when the editor loads.
	 *
	 * @link https://wordpress.org/gutenberg/handbook/blocks/writing-your-first-block-type#enqueuing-block-scripts
	 * @since 1.16.0
	 */
	register_block_type(
		'ythumb/block-blocks', array(
			// Enqueue blocks.style.build.css on both frontend & backend.
			// not needed 'style'         => 'blocks-cgb-style-css',
			// Enqueue blocks.build.js in the editor only.
			'editor_script' => 'ythumb-cgb-block-js',
			// Enqueue blocks.editor.build.css in the editor only.
			'editor_style'  => 'ythumb-cgb-block-editor-css',
		)
	);
}

// Hook: Block assets.
add_action( 'admin_init', 'ythumb_cgb_block_assets' );
