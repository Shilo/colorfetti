# Translating the showcase page

`en.json` is the source. After changing it: `npx whisper-i18n todo`, translate what it lists, `npx whisper-i18n apply <file>`. The steps and rules are in `node_modules/whisper-i18n/skills/whisper-translate/SKILL.md`.

This page sells the app in a minute, so its texts are apart from the app's. The names of things are not: a visitor who opens the app must find the same words there. The terms, the names that stay unchanged and the form of address are in [the app's TRANSLATING.md](../../../src/locales/TRANSLATING.md).

## Audience and tone

People who make or edit pixel art, sprites and animated GIFs, and everybody who likes colors. Short, plain and friendly, like a host who opens the door. Write what a native speaker would say at a party, never word for word. No em dashes.

## How the text is used

- `hero.title` and `meta.title` are the catchphrase. Use the wording of `help.tagline` in the app, as a headline. It is set very large: words that are longer than about 16 letters break the first screen on phones.
- `postcards.title`, `motion.title`, `onebit.title`, `app.title` and `finale.title` are large headlines too. One short sentence each.
- `nav.open`, `hero.throw`, `hero.pause` and `hero.play` are buttons. `nav.open` also stands in the orange button at the end of the page, in letters as large as a headline.
- `nav.automatic` is the app's word for the language that follows the browser.
- `nav.lightsOff` and `nav.lightsOn` switch between the light and the dark page. The page is a dance floor, so say it like a light switch if that sounds natural.
- `*.scene`, `*.status`, `app.shot` and `app.phone` are read aloud to people who do not see the picture. Full, plain sentences.
- `onebit.style.*` are the names of the app's styles: copy `styles.*.name` from the app.
- `postcards.names.*` are titles of three pictures.
- `{name}`, `{author}`, `{names}`, `{styles}`, `{size}` and `{colors}` are filled in. Never attach an ending to them. `{colors}` is a whole phrase such as "8 colors".

## Languages

The same ten as the app, with the same choices, such as `du` in German and 해요체 in Korean.
