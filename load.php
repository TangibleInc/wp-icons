<?php
/**
 * Registers Tangible UI's icons with WordPress, once, however many plugins and
 * themes bundle this package.
 *
 * Every copy adds itself to a list when it is included. On `init` the newest
 * one does the registering, so this file only has to pick it. It may belong to
 * an older copy than the one that registers, so keep what it does small and
 * unchanging: anything that could need to change belongs in register.php.
 *
 * @package Tangible_WP_Icons
 */

// Opened directly in a browser: stop. On the command line, Composer includes this
// file whenever its autoloader loads, which can be before WordPress or without it, as
// in PHPUnit. So return there: an exit would end that run.
if ( ! defined( 'ABSPATH' ) ) {
	if ( 'cli' !== PHP_SAPI ) {
		exit;
	}
	return;
}
if ( ! function_exists( 'add_action' ) ) {
	return;
}

// Keep in step with package.json. `npm test` checks.
$GLOBALS['tangible_wp_icons_copies'][ __DIR__ ] = '0.1.2';

if ( ! function_exists( 'tangible_wp_icons_dir' ) ) {
	/**
	 * The folder of the newest copy.
	 */
	function tangible_wp_icons_dir(): string {
		$copies = $GLOBALS['tangible_wp_icons_copies'];
		uasort( $copies, 'version_compare' );

		return (string) array_key_last( $copies );
	}

	/**
	 * The newest copy's icons: `collections` (collection => name => label, file
	 * and keywords) and `legacy` (a name saved before => its name now).
	 *
	 * @return array{collections: array<string, array<string, array>>, legacy: array<string, string>}
	 */
	function tangible_wp_icons_manifest(): array {
		return require tangible_wp_icons_dir() . '/icons/manifest.php';
	}

	/**
	 * Registers the newest copy's icons.
	 */
	function tangible_wp_icons_register(): void {
		require tangible_wp_icons_dir() . '/register.php';
	}

	// After the default priority: SearchSync registered these itself before it
	// used this package, and register.php fills in around it.
	if ( did_action( 'init' ) && ! doing_action( 'init' ) ) {
		tangible_wp_icons_register();
	} else {
		add_action( 'init', 'tangible_wp_icons_register', 20 );
	}
}
