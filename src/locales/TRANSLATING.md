# Translating Colorfetti

`en.json` is the source. After changing it: `npx whisper-i18n todo`, translate what it lists, `npx whisper-i18n apply <file>`. The steps and rules are in `node_modules/whisper-i18n/skills/whisper-translate/SKILL.md`.

## Audience and tone

People who make or edit pixel art, sprites and animated GIFs, from beginners to game artists. Short, plain and friendly. Controls sit on small glass panels, so labels stay as short as the English ones where the language allows it; hints (`…Hint`) may be full sentences.

## What stays unchanged

- Colorfetti, Aseprite, Lospec, GIMP, Adobe ASE, JASC-PAL, Game Boy, Playdate, Nokia, End of End, Bayer, Atkinson, Oklab, RGB, sRGB, HEX, GPL, PNG, GIF, ZIP, JPEG, WebP, BMP, KiB, MiB.
- `#RGB`, `#RRGGBB`, the color codes and links in examples, `colorfetti.zip`, 3×3.
- Palette names such as Resurrect 64 or Black & White: they are data, not text of the interface. Only Auto and Custom are translated.

## How the text is used

- `common.auto` and `palettes.auto` are the same word, and messages that say "Select Auto" repeat it exactly. The same goes for `common.all` in "choose All", `recolor.cleanup` in "turn Cleanup off", `recolor.cut` and `recolor.opacityCut` / `opacityKeep`, `settings.brightness`, `image.reuse`, `app.saveImage`, `editor.solid` and `common.save` wherever a message names that control.
- `recolor.opacityCut` and `recolor.opacityKeep` are the two sides of a small switch: cut partly transparent pixels away, or keep them.
- `styles.*.name` are the names of eleven visual effects; `silhouette` is called Shape. `settings.*` are the names of an effect's settings: a rim is the outer edge line of a sprite, seams are lines cut between its parts, `darks` fills dark areas.
- `settings.maximum` ("Value") is the V of the HSV color model, and `luma` is perceived brightness.
- `recolor.limit` stands in a column 78 pixels wide, as do the other row labels of that panel (`matching`, `cleanup`, `dither`, `strength`, `opacity`, `cut`): keep each to about 12 characters, or to two short words that can wrap.
- `help.add`, `palette`, `recolor`, `style` and `save` are one-word step names, of about 10 characters.
- `help.tap`, `swipe`, `click`, `dropAction`, `scroll` and `image` are drawn as small keys, so they are as short as possible. `help.keyCtrl`, `keyShift` and `keyEnter` are the words on the keyboard's keys.
- `colors.*` are plain names for a color, shown alone or after a label. Write each as one natural phrase, with the first letter as a label has it.
- `editor.textExample` is a placeholder of two lines: translate only the word "or".

## Terms

| Concept | es | zh-Hans | pt-BR | ja | de | fr | ko | tr | id |
|---|---|---|---|---|---|---|---|---|---|
| palette | paleta | 调色板 | paleta | パレット | Palette | palette | 팔레트 | palet | palet |
| Auto | Auto | 自动 | Auto | 自動 | Auto | Auto | 자동 | Otomatik | Otomatis |
| recolor | recolorear | 重新着色 | recolorir | リカラー | umfärben | recolorer | 색 변경 | yeniden renklendirme | warnai ulang |
| style | estilo | 样式 | estilo | スタイル | Stil | style | 스타일 | stil | gaya |
| dithering | tramado | 抖动 | dithering | ディザリング | Dithering | tramage | 디더링 | titreklik | dithering |
| matching | coincidencia | 匹配 | comparação | マッチング | Abgleich | correspondance | 매칭 | eşleştirme | pencocokan |
| cleanup | limpieza | 清理 | limpeza | クリーンアップ | Bereinigung | nettoyage | 정리 | temizleme | pembersihan |
| opacity cut | corte de opacidad | 不透明度阈值 | corte de opacidade | 不透明度しきい値 | Deckkraftgrenze | seuil d’opacité | 불투명도 기준 | opaklık eşiği | batas opasitas |
| frame | fotograma | 帧 | quadro | フレーム | Einzelbild | image (d’une animation) | 프레임 | kare | bingkai |
| backup | copia de seguridad | 备份 | backup | バックアップ | Sicherung | sauvegarde | 백업 | yedek | cadangan |
| 1-bit | 1 bit | 1 位 | 1 bit | 1ビット | 1-Bit | 1 bit | 1비트 | 1 bit | 1-bit |

## Languages

| File | Language | Notes |
|---|---|---|
| `en.json` | English | The source |
| `es.json` | Spanish | |
| `zh-Hans.json` | Chinese, Simplified | A space between Chinese and Latin words or numbers |
| `pt-BR.json` | Portuguese, Brazil | |
| `ja.json` | Japanese | |
| `de.json` | German | `du` |
| `fr.json` | French | |
| `ko.json` | Korean | 해요체 |
| `tr.json` | Turkish | |
| `id.json` | Indonesian | |
