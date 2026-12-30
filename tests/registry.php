<?php
// Run by `npm test`, after WordPress has loaded with tests/mu-plugins.
$check = static function ( bool $passed, string $what ) {
	$passed ? WP_CLI::log( "✔ $what" ) : WP_CLI::error( $what );
};

$registry = WP_Icons_Registry::get_instance();
$manifest = tangible_wp_icons_manifest();
$count    = 0;

foreach ( $manifest['collections'] as $collection => $icons ) {
	foreach ( $icons as $name => $icon ) {
		$found = $registry->get_registered_icon( "$collection/$name" );
		if ( ! $found || ! preg_match( '/<path[^>]+\bd="[Mm]/', $found['content'] ) ) {
			$check( false, "$collection/$name draws something" );
		}
		++$count;
	}
}
$check( $count > 300, "all $count icons are registered and survive core's sanitizer" );
$check( array() === ( $GLOBALS['wp_icons_test_notices'] ?? array() ), 'core logged no duplicate registration' );
$check( 'Registered first' === $registry->get_registered_icon( 'tangible/bell' )['label'], 'an icon someone else registered is left alone' );
$check( dirname( __DIR__ ) === tangible_wp_icons_dir(), 'the newest copy is used' );

foreach ( $manifest['legacy'] as $old => $now ) {
	if ( ! $registry->is_registered( $now ) ) {
		$check( false, "$old maps to an icon that exists ($now)" );
	}
}
$check( true, 'every old name maps to an icon that exists' );

// 0.10 is newer than 0.9, which a plain sort gets wrong.
$GLOBALS['tangible_wp_icons_copies'] = array(
	'/a' => '0.9.0',
	'/b' => '0.10.0',
	'/c' => '0.2.0',
);
$check( '/b' === tangible_wp_icons_dir(), 'versions compare as versions' );
WP_CLI::success( 'Registry checks passed.' );
