import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = ( path ) => readFileSync( new URL( `../${ path }`, import.meta.url ), 'utf8' );

test( 'load.php and package.json have the same version', () => {
	const [ , version ] = read( 'load.php' ).match( /__DIR__ \] = '([^']+)'/ );
	assert.equal( version, JSON.parse( read( 'package.json' ) ).version );
} );

test( 'the icons come from the installed Tangible UI', () => {
	const { version } = JSON.parse( read( 'node_modules/@tangible/ui/package.json' ) );
	assert.ok( read( 'icons/manifest.php' ).includes( `@tangible/ui ${ version } ` ), 'run `npm run icons`' );
} );

test( 'load.php does nothing, and ends nothing, without WordPress', () => {
	const load = fileURLToPath( new URL( '../load.php', import.meta.url ) );
	for ( const setup of [ '', "define( 'ABSPATH', '/' );" ] ) {
		assert.equal( execFileSync( 'php', [ '-r', `${ setup } require $argv[1]; echo 'still here';`, load ], { encoding: 'utf8' } ), 'still here' );
	}
} );
