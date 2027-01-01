# New card design

Our own card pictures: Steel unit cards, and Official match tactics cards and tokens. No Bandai artwork is used.
For now only the app's owner sees them (see the top of `app/newcards.js`).

- `design.js`, `design.css`: how a card is drawn from `app/carddata.js`.
- The game's symbols come from the app: `app/symbols.js`, and their styles at the end of `app/cards.css`. After changing them, run `build.js` for all cards.
- `sprue.js`: the model kit frame on unit cards, with our own drawing of each unit's head (or whole ship) in its colours.
- `runner.js`, `tactic.js`: the runners themselves, for unit cards and for tactics cards. Both stop with an error if a drawing touches a corner cell or the frame. The half ring on the frame moves by itself to a free stretch (or is left off when there is none), a number tag goes to a free corner or is left off, and joins keep away from the ends of the cells.
- `build.js`: makes the pictures in `app/img/cards` and updates the list in `app/newcards.js`. It stops with an error if any wording doesn't fit.

## When new cards come out

1. Add them to `app/carddata.js` as usual. Cards from a set that isn't out yet go in `app/preview.js`, which only the owner sees (its top says how to give them to everyone).
2. For each new tactics card, choose a picture in `ART4` in `design.js` (the choices are in `PIC`). Without one it gets the star. The picture goes on a runner in the card type's colour with spare parts, and a signature card also gets its unit's head; `tactic.js` does both by itself. No two cards should share a picture. Every separate part of a picture is joined to the runner by itself; `JOIN` in `design.js` sets the joins by hand (the sides for each part, how many, or a short `link` between two parts), and `TRY=1` in front of the build command prints joins that don't work instead of stopping. Keep parts apart, with no explosions or lightning bolts. Tokens (`kind:'token'`) work the same way: a picture in `ART4`, its colour in `TOKC`, and the head of the unit that places it. For each new unit, add a drawing to `UNIT` in `sprue.js`; without one it gets a plain head and `build.js` says so. Draw it from simple shapes, don't trace Bandai's pictures. Its gates stop at the edge of the drawing by themselves (`outline.js`). Then give it a runner of its own in `LAY` in `runner.js` (the notes there say what each setting does; without one it gets a plain runner). `z` in `UNIT` makes a small unit sit smaller. Weapons and spare parts are drawn in one colour, the same as their runner. They pick their outline from their name in `wk`; one that needs its own drawing goes in `OWN` in `sprue.js`. Carriers get `ship:1`, are drawn flat from the side and fill the frame, with no weapons.
3. Run `node tools/new-cards/build.js` (all cards, about 20 seconds) or `node tools/new-cards/build.js DX02-U01 DX02-T01` (only those), and look at the pictures. Each unit also gets its playing card (`-p`: Practice v AI and printing) and its head on its own (`-h`: the coloured squad card).

## Giving it to everyone

In `app/newcards.js` make `owner()` return true and remove the "Only you can see this" switch if it isn't wanted. In `app/sw.js` add the small pictures (`img/cards/*-s.webp`) to `CORE` so a new install works with no signal, or leave them to be saved after the app opens.
