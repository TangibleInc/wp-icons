<?php
/**
 * Registers this copy's icons. Included by load.php, from the newest copy only.
 *
 * @package Tangible_WP_Icons
 */

defined( 'ABSPATH' ) || exit;

( static function (): void {
	// The Icons API arrived in WordPress 7.1. Plugin Check wants each function
	// checked by name.
	if ( ! function_exists( 'wp_register_icon_collection' ) || ! function_exists( 'wp_register_icon' ) ) {
		return;
	}

	$collections = array(
		'tangible'       => array(
			'label'       => __( 'Tangible', 'tangible-wp-icons' ),
			'description' => __( 'Outline icons from Tangible UI.', 'tangible-wp-icons' ),
		),
		'tangible-solid' => array(
			'label'       => __( 'Tangible Solid', 'tangible-wp-icons' ),
			'description' => __( 'Solid icons from Tangible UI.', 'tangible-wp-icons' ),
		),
	);

	// 7.1 refuses an icon with a key it doesn't know, and keywords came in 7.2.
	$has_keywords = version_compare( get_bloginfo( 'version' ), '7.2-alpha', '>=' );
	$registry     = WP_Icons_Registry::get_instance();
	$manifest     = require __DIR__ . '/icons/manifest.php';

	foreach ( $manifest['collections'] as $collection => $icons ) {
		if ( ! WP_Icon_Collections_Registry::get_instance()->is_registered( $collection ) ) {
			wp_register_icon_collection( $collection, $collections[ $collection ] );
		}

		foreach ( $icons as $name => $icon ) {
			if ( $registry->is_registered( "$collection/$name" ) ) {
				continue;
			}

			$args = array(
				'label'     => $icon['label'],
				'file_path' => __DIR__ . "/icons/$collection/{$icon['filePath']}",
			);
			if ( $has_keywords ) {
				$args['keywords'] = $icon['keywords'];
			}
			wp_register_icon( "$collection/$name", $args );
		}
	}
} )();
