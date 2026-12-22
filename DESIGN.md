# Design

The look is approved. Match it. All of it lives in `src/site.css`.

## The idea

The site is a desk where someone works on a resume: white sheets on a pale tint,
and a yellow marker. The marker means one thing everywhere: **look here, this came
across, or this changed.**

- Never use the marker on a button or a headline.
- Never use it only for decoration.
- No handwriting font.
- The resume is the main picture, and it is always a real exported page.

## Colors

| Use | Variable | Light | Dark |
|---|---|---|---|
| Page | `--page` | `#f3f2fb` | `#14172b` |
| Sheets and cards | `--sheet` | `#ffffff` | `#1e2240` |
| Quiet areas inside a sheet | `--quiet` | `#f6f5fc` | `#191d37` |
| Headlines | `--ink` | `#1b2340` | `#f1f2fb` |
| Text | `--text` | `#3b4460` | `#c5cae0` |
| Small print | `--mute` | `#5c6580` | `#9ba2c0` |
| Button, with white text | `--act` | `#533afd` | `#665efd` |
| Links | `--link` | `#4434d4` | `#b9b9f9` |
| Lines | `--line` | `#dcdaf0` | `#343a63` |
| Edges of answers | `--field` | `#8b90ad` | `#7a82ad` |
| Marker | `--mark` | `#ffe27a` | `#ffe27a` |

Text on the marker is always `#1b2340`. There is one button color. Resume pages
stay white in the dark, because paper is white.

Dark mode follows the visitor's computer. There is no switch and no script for it.

## Type

- One font: Hanken Grotesk, served from this site. Its licence is beside it in
  `src/assets/fonts/`.
- Headlines are extra bold (800). The home headline is 54 px on a computer.
- Text is 18 px, and 17 px on a phone. Small print is never under 14 px.
- Sizes are in `rem`, so they follow the visitor's own text size.

## Layout

- The content is at most 1240 px wide, with 24 px on each side.
- **Text runs across the full width.** Do not limit the length of a line.
- **A picture in a card lines up with the card's text:** the same space on the
  left, the right and the bottom.
- Corners are 10 px on buttons and cards, 4 px on paper.
- The header is one line, 68 px high, and stays at the top.
- On a phone the header shows the name and "Menu". The main button comes right
  below, so the header does not repeat it.
- On a phone each table row becomes a card. Nobody scrolls sideways.
- Every page but Privacy ends with the closing band.

## Which button

A phone or tablet can't install the extension, so it gets "Send this to my
computer". The CSS asks for the main way of pointing (`pointer: coarse`), not for
the width. A small window on a computer still gets "Add to Chrome, free".

## Movement

The marks draw themselves once when the page opens. That is the only animation
that explains something. Visitors who turned animations off see no movement.
