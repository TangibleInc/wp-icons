<?php
// A site where several plugins are involved. Records every complaint from core.
add_action(
	'doing_it_wrong_run',
	static function ( $function_name, $message ) {
		$GLOBALS['wp_icons_test_notices'][] = "$function_name: $message";
	},
	10,
	2
);

// An older copy whose folder has gone. Reading anything from it would fail.
$GLOBALS['tangible_wp_icons_copies']['/an/older/copy'] = '0.0.9';

require WP_CONTENT_DIR . '/wp-icons/load.php';

// A SearchSync from before this package, which registers for itself at the
// default priority. Its bell has its own label, so the test can tell.
add_action(
	'init',
	static function () {
		wp_register_icon_collection( 'tangible', array( 'label' => 'Tangible' ) );
		wp_register_icon(
			'tangible/bell',
			array(
				'label'   => 'Registered first',
				'content' => '<svg viewBox="0 0 24 24"><path d="M1 1" /></svg>',
			)
		);
	}
);
