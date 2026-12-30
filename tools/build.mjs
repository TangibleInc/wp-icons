/**
 * Regenerates icons/ from Tangible UI's icons (node_modules/@tangible/ui/icons: the icons.svg
 * sprite and manifest.json, MIT). Moved here from SearchSync, which first registered them.
 *
 *   npm run icons
 *
 * What goes in: TUI's current `core` set, the icons with no `deprecated` mark. TUI 0.3 renamed its
 * old per-product sets into it, and the icons it is handing to their products (ReMark's reactions,
 * the LMS builder's) are left out: those products register their own.
 *
 * How it is organised: by style, which is what an icon is and does not change. Every TUI solid has
 * an outline twin (bell / bell-solid), so the outline icons are `tangible/{name}` and the solids
 * `tangible-solid/{name}`, the suffix dropped because the collection says it. WordPress's Icons API
 * has no categories (an icon has a label, a file and search keywords), so TUI's category goes in as
 * a keyword: searching "learning" or "commerce" finds them.
 *
 * WordPress 7.2's own icons are outline, and some are the same glyph as TUI's. Those outline icons
 * are left out (WORDPRESS_DRAWS, below) so the picker offers each glyph once, unless the icon has a
 * solid twin: styles come in complete pairs, so an outline with a solid stays. The solid set stays
 * whole, since WordPress has next to no solid icons.
 *
 * Each sprite symbol becomes a standalone SVG in the shape WordPress's Icons API registers (core's
 * own icon-library files): a viewBox and the shapes, nothing else. <defs> are dropped rather than
 * left to the sanitizer (kses removes a disallowed tag but keeps what is inside it), and so are
 * <g> wrappers.
 *
 * The manifest also maps every name a card may have saved before (a TUI 0.2 name such as
 * "lms/clock-outline", or this collection's old slug such as "tangible/cred-trophy") to the icon it
 * is now, so SearchSync can keep drawing them.
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root    = join( dirname( fileURLToPath( import.meta.url ) ), '..' );
const source  = join( root, 'node_modules/@tangible/ui/icons' );
const outFile = join( root, 'icons/manifest.php' );

const sprite     = readFileSync( join( source, 'icons.svg' ), 'utf8' );
const manifest   = JSON.parse( readFileSync( join( source, 'manifest.json' ), 'utf8' ) );
const categories = JSON.parse( readFileSync( join( source, 'categories.json' ), 'utf8' ) );
const version    = JSON.parse( readFileSync( join( root, 'node_modules/@tangible/ui/package.json' ), 'utf8' ) ).version;

/**
 * TUI outline icons WordPress 7.2 already draws, and which have no solid twin: TUI name => core
 * icon. Each pair compared side by side and confirmed by eye (Julia, 2026-12-19). Edit here and
 * rerun; the old names of a dropped icon then draw WordPress's.
 */
const WORDPRESS_DRAWS = {
  'plus': 'plus',
  'plus-small': 'create',
  'arrow-left': 'arrow-left',
  'arrow-right': 'arrow-right',
  'arrow-up': 'arrow-up',
  'arrow-down': 'arrow-down',
  'external-link': 'external',
  'chevron-right': 'chevron-right',
  'chevron-left': 'chevron-left',
  'chevron-left-double': 'previous',
  'star-half': 'star-half',
  'ellipsis-h': 'more-horizontal',
  'ellipsis-v': 'more-vertical',
  'chevron-down-small': 'chevron-down-small',
  'chevron-right-small': 'chevron-right-small',
  'chevron-left-small': 'chevron-left-small',
  'chevron-up-small': 'chevron-up-small',
  'upload': 'upload',
  'chevron-up': 'chevron-up',
  'chevron-down': 'chevron-down',
};

const COLLECTIONS = { 'tangible': 'tangible', 'tangible-solid': 'tangible-solid' };

const symbols = new Map();
for ( const [ , attrs, body ] of sprite.matchAll( /<symbol\b([^>]*)>([\s\S]*?)<\/symbol>/g ) ) {
  const id      = attrs.match( /\bid="([^"]+)"/ )?.[ 1 ];
  const viewBox = attrs.match( /\bviewBox="([^"]+)"/ )?.[ 1 ] || '0 0 24 24';
  if ( ! id ) continue;

  const shapes = body
    .replace( /<defs>[\s\S]*?<\/defs>/g, '' )
    .replace( /<g\b[^>]*>/g, '' )
    .replace( /<\/g>/g, '' )
    .trim();

  symbols.set( id, { viewBox, shapes } );
}

const titleCase = s => s.split( '-' ).map( w => w.charAt( 0 ).toUpperCase() + w.slice( 1 ) ).join( ' ' );

/** A current TUI name's qualified name here: tangible/x, tangible-solid/x, or core/x where WordPress draws it. */
const qualify = name => {
  if ( name.endsWith( '-solid' ) ) return `tangible-solid/${ name.slice( 0, -'-solid'.length ) }`;
  if ( WORDPRESS_DRAWS[ name ] ) return `core/${ WORDPRESS_DRAWS[ name ] }`;
  return `tangible/${ name }`;
};

const current = Object.values( manifest ).filter( e => e.set === 'core' && ! e.deprecated );
for ( const name of Object.keys( WORDPRESS_DRAWS ) ) {
  if ( ! current.some( e => e.name === name ) ) throw new Error( `WORDPRESS_DRAWS: TUI has no current icon "${ name }"` );
  if ( current.some( e => e.name === `${ name }-solid` ) ) throw new Error( `WORDPRESS_DRAWS: "${ name }" has a solid twin, so it stays as its pair` );
}

const icons = { 'tangible': {}, 'tangible-solid': {} };
for ( const entry of current ) {
  const qualified = qualify( entry.name );
  const [ collection, slug ] = qualified.split( '/' );
  if ( ! COLLECTIONS[ collection ] ) continue; // WordPress draws it.

  const symbol = symbols.get( entry.id );
  if ( ! symbol ) throw new Error( `${ entry.name }: no sprite symbol ${ entry.id }` );

  icons[ collection ][ slug ] = {
    label: titleCase( slug ),
    file: `${ slug }.svg`,
    keywords: [ categories[ entry.category ] || entry.category ],
    symbol,
  };
}

// Every name a card may have saved before => what it is now. Two shapes: the TUI 0.2 name
// ("cred/trophy", the manifest's key) and this collection's old slug ("tangible/cred-trophy", from
// the sprite id). Only renamed icons have somewhere to go; the ones TUI hands to other products
// have no successor here.
const legacy = {};
for ( const [ key, entry ] of Object.entries( manifest ) ) {
  if ( ! entry.aliasOf ) continue;
  const target = qualify( entry.aliasOf );
  legacy[ key ] = target;
  legacy[ `tangible/${ entry.id.replace( /^tui-/, '' ) }` ] = target;
}

for ( const collection of Object.keys( COLLECTIONS ) ) {
  const dir = join( root, 'icons', collection );
  rmSync( dir, { recursive: true, force: true } );
  mkdirSync( dir, { recursive: true } );
  for ( const icon of Object.values( icons[ collection ] ) ) {
    writeFileSync(
      join( dir, icon.file ),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ icon.symbol.viewBox }" fill="currentColor">\n\t${ icon.symbol.shapes }\n</svg>\n`
    );
  }
}

const q   = s => `'${ String( s ).replace( /\\/g, '\\\\' ).replace( /'/g, "\\'" ) }'`;
const row = ( slug, i ) => `\t\t\t${ q( slug ) } => array( 'label' => ${ q( i.label ) }, 'filePath' => ${ q( i.file ) }, 'keywords' => array( ${ i.keywords.map( q ).join( ', ' ) } ) ),`;
const php = `<?php
/**
 * Tangible UI's icons, generated from @tangible/ui ${ version } (MIT) by tools/build.mjs.
 * Do not edit by hand.
 *
 * 'collections' collection => icon slug => label, file (icons/{collection}/) and keywords,
 *               registered as {collection}/{slug}.
 * 'legacy'      a name a card saved before (TUI 0.2's, or this collection's old slug) => its icon now.
 */
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

return array(
	'collections' => array(
${ Object.keys( COLLECTIONS ).map( c => `\t\t${ q( c ) } => array(\n${ Object.entries( icons[ c ] ).map( ( [ s, i ] ) => row( s, i ) ).join( '\n' ) }\n\t\t),` ).join( '\n' ) }
	),
	'legacy'      => array(
${ Object.entries( legacy ).map( ( [ key, name ] ) => `\t\t${ q( key ) } => ${ q( name ) },` ).join( '\n' ) }
	),
);
`;
writeFileSync( outFile, php );

console.log( `${ Object.keys( icons.tangible ).length } outline, ${ Object.keys( icons[ 'tangible-solid' ] ).length } solid, ${ Object.keys( WORDPRESS_DRAWS ).length } left to WordPress, ${ Object.keys( legacy ).length } old names mapped` );
