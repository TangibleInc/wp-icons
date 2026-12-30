# wp-icons

[Tangible UI](https://design.tangible.one)'s icons for WordPress's Icons API, so they show up in the Icon block and anything else that reads it. Any number of plugins and themes can bundle this package: the icons are registered once.

- `tangible/{name}`: outline icons.
- `tangible-solid/{name}`: solid icons. Each has an outline twin.

Outline icons that WordPress already draws are left out, unless they have a solid twin. TUI's categories are search keywords. Icons that belong to one product are not here; that product registers its own.

Needs WordPress 7.1. Below that it registers nothing, but the manifest can still be read.

## Use it

```sh
composer require tangible/wp-icons
```

In a plugin on the Jetpack Autoloader, that's all. Anywhere else, include it as the plugin or theme loads:

```php
require __DIR__ . '/vendor/tangible/wp-icons/load.php';
```

`tangible_wp_icons_manifest()` returns the labels, files and keywords, and the names icons used to have.

## When there are several copies

Each copy adds itself to a list. On `init`, at priority 20, the newest one registers its icons and skips any already there. So a SearchSync that still registers these icons itself doesn't cause duplicates either.

`load.php` may run from an older copy than the one that registers. Keep it small, and put changes in `register.php`.

## Update the icons

```sh
npm install @tangible/ui@latest --save-exact --save-dev
npm run icons
```

Then raise the version in `package.json` and `load.php`, and tag it.

If WordPress starts drawing one of our outline icons, add the pair to `WORDPRESS_DRAWS` in `tools/build.mjs`.

## Test

```sh
npm install
npm run env start   # needs Docker
npm test
```
