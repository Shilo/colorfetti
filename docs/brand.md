# Colorfetti brand assets

Use these logos and icons to link to Colorfetti, feature it on your site, or write about it. Every download link opens
the file from [shilo.github.io/colorfetti](https://shilo.github.io/colorfetti/). Save a copy to your own site instead of
hot-linking it.

## Logos

The logos have transparent backgrounds. Choose the file that matches the surface behind it: the `-light` files are for
light backgrounds. The previews below follow your GitHub theme.

| Logo | Best for | Download |
| --- | --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../public/brand/horizontal.svg"><img src="../public/brand/horizontal-light.svg" width="216" alt="Colorfetti horizontal logo"></picture> | Headers, footers, sponsor rows and text links | [Dark background](https://shilo.github.io/colorfetti/brand/horizontal.svg) · [Light background](https://shilo.github.io/colorfetti/brand/horizontal-light.svg) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../public/brand/stacked.svg"><img src="../public/brand/stacked-light.svg" width="140" alt="Colorfetti stacked logo"></picture> | Centered placements, cards and README headers | [Dark background](https://shilo.github.io/colorfetti/brand/stacked.svg) · [Light background](https://shilo.github.io/colorfetti/brand/stacked-light.svg) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../public/brand/mark.svg"><img src="../public/brand/mark-light.svg" width="64" alt="Colorfetti symbol"></picture> | The symbol alone, where the name already appears nearby | [Dark background](https://shilo.github.io/colorfetti/brand/mark.svg) · [Light background](https://shilo.github.io/colorfetti/brand/mark-light.svg) |

## Icons

The app icon carries its own off-white tile, so it works on any surface.

| Icon | Best for | Download |
| --- | --- | --- |
| <img src="../public/brand/icon.svg" width="80" alt="Colorfetti icon"> | Avatars, app tiles and square links at 32 px and larger | [SVG](https://shilo.github.io/colorfetti/brand/icon.svg) · [PNG, 1024 px](https://shilo.github.io/colorfetti/brand/icon.png) · [PNG, 512 px](https://shilo.github.io/colorfetti/pwa-512x512.png) · [PNG, 192 px](https://shilo.github.io/colorfetti/pwa-192x192.png) |
| <picture><source media="(prefers-color-scheme: dark)" srcset="../public/favicon-dark.svg"><img src="../public/favicon-light.svg" width="32" alt="Colorfetti favicon"></picture> | Favicons and inline icons from 16 to 48 px, transparent, with a dark or light C | [SVG, adaptive](https://shilo.github.io/colorfetti/favicon.svg) · [ICO, 16 to 48 px](https://shilo.github.io/colorfetti/favicon.ico) · [PNG, 16 px](https://shilo.github.io/colorfetti/favicon-16x16.png) · [32 px](https://shilo.github.io/colorfetti/favicon-32x32.png) · [48 px](https://shilo.github.io/colorfetti/favicon-48x48.png) · [Dark-background ICO](https://shilo.github.io/colorfetti/favicon-dark.ico) |
| <img src="../public/maskable-icon-192x192.png" width="64" alt="Colorfetti maskable icon"> | Home-screen and launcher icons that the platform crops | [Apple touch, 180 px](https://shilo.github.io/colorfetti/apple-touch-icon-180x180.png) · [Maskable, 512 px](https://shilo.github.io/colorfetti/maskable-icon-512x512.png) · [192 px](https://shilo.github.io/colorfetti/maskable-icon-192x192.png) |

## Social preview

<img src="../public/og.png" width="480" alt="The Colorfetti logo among colorful confetti, above the line Throw your pixels a palette party. Recolor images and animations.">

A 1280 × 640 banner for articles, link cards and announcements. [Download PNG](https://shilo.github.io/colorfetti/og.png).

## Colors

| Color | Hex | Use |
| --- | --- | --- |
| Black | `#202020` | C and name on light backgrounds |
| Off-white | `#FFFDF9` | C and name on dark backgrounds; icon tile |
| Orange | `#F47A34` | Top-right confetti square |
| Teal | `#0EAAA5` | Right-center confetti bar |
| Violet | `#7952C7` | Bottom-right confetti square |
| Pink | `#E63E82` | Upper confetti bar |
| Yellow | `#F4C340` | Lower confetti bar |
| Night | `#17181D` | Social preview and installed-app splash background |

The five confetti colors always keep their places in the symbol. Only the C and the name change between dark and light
versions.

## Link to Colorfetti

Save both horizontal logos to your site's `/brand/` folder. This example follows the visitor's system theme. If your
site has its own theme switch, use the file that matches the actual background instead.

```html
<a href="https://shilo.github.io/colorfetti/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="/brand/horizontal.svg" />
    <img src="/brand/horizontal-light.svg" alt="Colorfetti" width="162" height="30" />
  </picture>
</a>
```

When you don't know the background, use the icon:

```html
<a href="https://shilo.github.io/colorfetti/"><img src="/brand/icon.svg" alt="Colorfetti" width="48" height="48" /></a>
```

## Usage guidelines

- Write the name as **Colorfetti**: one word, capital C, lowercase f.
- Leave clear space around the logo at least as wide as the C's stroke, one fifth of the symbol's height.
- Scale the files evenly. Don't stretch, rotate, outline, shadow, filter or recolor them, and don't rearrange the
  confetti.
- The horizontal and stacked logos already spell the name, so don't add it again beside them.
- Place logos on plain backgrounds where they stay readable, not on busy photos or patterns.
- Don't suggest that Colorfetti sponsors, endorses or is part of your product, and don't use these marks as your own
  logo.

Colorfetti is [MIT-licensed](../LICENSE). Questions about using the brand?
[Open an issue](https://github.com/Shilo/colorfetti/issues).

---

## Maintaining the brand artwork

This section is for contributors. The [brand guide](research/2026-10-13-colorfetti-identity.md) records the approved
identity, its geometry and the reasoning behind the icon suite.

### How the artwork is made

- **Symbol.** A thick C forms the top, left and bottom of a picture frame. A right column holds a square at each corner
  and a tall center piece; two wide pieces fill the interior. On a 30 × 30 grid the C is 6 units thick and every gap is
  2 units. Crisp rectangles and flat fills echo pixels; the confetti colors make the palette idea visible.
- **Name.** "Colorfetti" is set in Schibsted Grotesk Medium (500) with −0.048 em tracking, the app's own typeface and
  the lockup used in the trailer. The letters are outlined paths, so no font has to load.
- **Horizontal.** The name is drawn at 32 units, its cap height centered on the 30-unit symbol, 7 units from it.
- **Stacked.** The symbol is centered above the name, drawn at 22 units, with the capitals starting 8 units below the
  symbol.
- **Icon.** The symbol sits on an off-white tile with 4 units of padding on a 38-unit grid, the same artwork as the
  installed app icons.

Transparent logos use the dark-background inks from [Colors](#colors). Their `-light` copies switch the C and the name
to black; the suffix describes the background.

### Masters and exports

The two SVG masters are [mark-light.svg](../public/brand/mark-light.svg) (the symbol geometry) and
[wordmark-light.svg](../public/brand/wordmark-light.svg) (the outlined name). Edit only these. Everything else in
[public/brand/](../public/brand/), the favicons, the app icons and the app's own copies in `src/assets/` is generated.

```sh
npm run icons                       # write every export
node build/brand-assets.mjs --check # fail if any export is stale
```

The [generator](../build/brand-assets.mjs) needs only Node.js. It composes the lockups, recolors the dark versions and
rasterizes every PNG and ICO from the symbol's rectangles, snapping edges to whole pixels without blended colors.
Commit the generated files with the masters; builds use the checked-in assets.

To change the lettering, outline it again from the bundled font
([video/assets/schibsted-grotesk.ttf](../video/assets/schibsted-grotesk.ttf), [OFL](../video/licenses/font-license.txt)), then run
`npm run icons`:

```sh
npm install --no-save fontkit@2.0.4
node build/outline-text.mjs "Colorfetti" --weight 500 --tracking -0.048 --fill "#202020" > public/brand/wordmark-light.svg
```

Check the results at actual size on white and on Night, and squint at the 16 and 32 px favicons: the C, its gaps and
five distinct confetti colors should stay readable.

### Recreate the social preview

[og.png](../public/og.png) is a 1280 × 640 opaque PNG. The [homepage](../index.html) points link crawlers to it with
Open Graph tags, and the same file is uploaded as the GitHub repository's social preview. Keep only this one image.

1. Open [social-preview.mjs](../build/social-preview.mjs). It draws a Night background, confetti in the symbol's own
   shapes on an 8 px grid, the horizontal logo and two lines of outlined copy from [build/brand/](../build/brand/).
2. To change the copy, outline new lines with `build/outline-text.mjs` into `build/brand/og-tagline.svg` and
   `build/brand/og-purpose.svg`. To move confetti, edit the `pieces` list. Keep the logo and copy inside the central
   90%: 64 px from each side and 32 px from the top and bottom.
3. With ImageMagick 7 and librsvg on the path, run `npm run social`. It writes one 8-bit RGB PNG and fails above 1 MB.
   Check it at thumbnail size, update the `og:image:alt` text in `index.html` and the alt text above if the content
   changed, and commit it.
4. After deployment, check [the hosted PNG](https://shilo.github.io/colorfetti/og.png). Upload the same file in
   [repository settings](https://github.com/Shilo/colorfetti/settings) under **General → Social preview → Edit**;
   GitHub keeps its own copy, so a commit alone doesn't update it. If a sharing service still shows an older image,
   give the `og:image` URL a version query.
