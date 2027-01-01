# GA SQUADS: Site Format

All of the app's design choices in one place. Values are taken from `app/style.css`, `app/cards.css`, `app/index.html` and `app/manifest.webmanifest`. If you change the look of the app, update this file too.

---

## 1. Brand

| Item | Value |
|---|---|
| Name on banners | **GA SQUADS** (uppercase, Barlow Condensed 700) |
| Strapline (Home only) | UNOFFICIAL GUNDAM ASSEMBLE RESOURCE HUB (wraps to two lines on phones) |
| Logo | `app/icons/head.png`: pixel-style robot head in red, gold, blue and navy |
| Colour pips | Three short bars under the name: red `#c4161c`, gold `#e8a900`, blue `#0a58ad` (fixed, they do not change in dark mode) |
| Browser bar / status bar colour | `#16202e` (navy) |
| Installed app splash background | `#10161f` |
| App icons | `icons/icon-192.png`, `icon-512.png`, maskable 192/512, `apple-touch-icon.png`, `favicon-32.png`, `favicon.ico` |
| Fan-made disclaimer | Shown at the foot of Home, small muted text above a hairline |

The red / gold / blue trio is the app's signature. It appears as the banner pips, the stripe before every page heading (h2), and the Red player / Blue player sides of a game.

---

## 2. Colour

The app has a light and a dark theme. The user picks **Light / Dark / Auto** at the foot of the sidebar (stored in `localStorage` key `ga-theme`); Auto follows the phone.

### 2.1 Theme colours (CSS variables)

| Variable | Role | Light | Dark |
|---|---|---|---|
| `--bg` | Page background | `#eceff3` | `#10161f` |
| `--panel` | Cards, top bar, inputs, sidebar | `#ffffff` | `#19222e` |
| `--ink` | Main text, primary buttons | `#16202e` | `#e8edf3` |
| `--mute` | Secondary text, labels, icons | `#5d6b7c` | `#98a6b7` |
| `--line` | Borders and dividers | `#cfd6df` | `#2c3947` |
| `--red` | Red player, errors, winner pill | `#c4161c` | `#ff7478` |
| `--blue` | Blue player | `#0a58ad` | `#6aaef5` |
| `--gold` | Accent: active nav item, focus ring, winner glow, CTA icon | `#e8a900` | `#f2c230` |
| `--redbg` | Red player panel tint | `#fbe9ea` | `#2a1a1d` |
| `--bluebg` | Blue player panel tint | `#e6f0fb` | `#16253a` |
| `--goldbg` | Gold highlight tint | `#fdf3d4` | `#2b2716` |

### 2.2 Tactics card types

| Variable | Type | Light | Dark |
|---|---|---|---|
| `--atk` | Attack | `#c4161c` | `#ff7478` |
| `--cmd` | Command | `#232b78` | `#8189da` |
| `--rsp` | Response | `#e67300` | `#ffa24a` |

Used as a left stripe on chips, dropdowns, table cells and card thumbnails (`.ty-A`, `.ty-C`, `.ty-R`).

### 2.3 Fixed colours (same in both themes)

| Colour | Where |
|---|---|
| `#16202e` | Text on gold (active nav, tags, ticks), sidebar header in light mode |
| `#0b1018` | Sidebar header in dark mode |
| `#c9d1db` | Close icon in the sidebar header |
| `#ffe58a` / `#7a6000` | Search match highlight (`mark`), light / dark |
| `#8e2fb5`, `#efe3f6`, `#f6eefb`, `#5b1d78` (dark: `#2a1a33`, `#e3c3f3`) | Purple "custom card" badge and notes, so homebrew cards are never mistaken for official ones |
| `--gold` / `--goldbg` with `#16202e` text | Card errata (`errata.js`): gold ERRATA tag with a warning icon on Cards tiles and the card viewer title, gold-edged box at the top of card details, dashed gold CORRECTED tag on changed weapons and abilities |
| `rgba(16,22,31,.55)` | Dimmed veil behind the open sidebar |

### 2.4 Custom card colours (Card workshop, `cards.css`)

Custom cards are printed objects, so they look the same in light and dark mode. Colours follow the official cards.

The **squad card** (`squadcard.js`, `.sqk` in `cards.css`) is also a printed object: 10 px = 1 mm, 88 × 63 mm sideways in full colour (`.ka`), or 63 × 88 mm upright in full colour (`.ka.kv`) or low ink (`.kd`). No text under 19 px (5.4 pt). Navy `#16202e` lines and text, `#4c596a` small text, steel paper `#cfd6df` / `#dfe4ea` / `#cbd3dc`, tactics `#c4161c` / `#232b78` / `#e67300`, signature star `#b98500`. Low ink uses no colour except the three bars: Attack is a filled square, Command an outlined square, Response a circle.

| Variable / class | Use | Value |
|---|---|---|
| `--atk` | Attack | `#c11722` |
| `--cmd` | Command | `#252d82` |
| `--rsp` | Response | `#ed881c` |
| `--ong` | Ongoing | `#2f9446` |
| `--ink` | Card text | `#15171c` |
| `--paper` | Card paper | `#eef0f2` |
| `--grey` | Neutral | `#6e7479` |
| Strength / Speed / Shield keywords | | `#d42032` / `#159a7a` / `#1b86d1` |
| Trait tags | e.g. `bfr` `#be2287`, `aar` `#7fae35`, `acd` `#3fa3bd` | |
| Critical burst | yellow `#f6d21c` with red text | |

**Custom scenarios** (`board.js`, `scenario.css`) are printed objects too. Every page has a purple `#8e2fb5` CUSTOM SCENARIO tag and "Fan-made scenario, not official Gundam Assemble content" at the foot, and no logo or emblem. Pages are A4 at 96 dpi (794 × 1123 px, or 1123 × 794 px on its side), navy `#16202e`, red `#c4161c`, gold `#e8a900`, blue `#0a58ad`. Red pieces have a red edge and blue pieces a blue one; the black and white Field sheet uses solid for red and outlined for blue. Map type colours (`LOOKS` in `board.js`) are for looks only and never carry a rule.

---

## 3. Typography

Fonts are self-hosted in `app/fonts/` (SIL Open Font Licence, `OFL.txt`), so they work offline.

| Family | Weights | Use |
|---|---|---|
| **Barlow** | 400, 600, 700 | Body text, buttons, labels, inputs |
| **Barlow Condensed** | 700 | Banner name, headings, scores, big numbers, card names |

Fallbacks: `system-ui, sans-serif` for Barlow; `Impact, sans-serif` for Barlow Condensed.

### Type scale

| Role | Style |
|---|---|
| Home banner name | Condensed 700, 2.1rem, line-height 1, uppercase, letter-spacing .03em |
| Small banner / sidebar name | Condensed 700, 1.3rem, uppercase, letter-spacing .04em |
| h1 | Condensed 700, 2rem |
| h2 (section heading) | Condensed 700, 1.4rem, with the 5px red/gold/blue stripe before it |
| h3 | Condensed 700, 1.3rem |
| Big stat numbers | Condensed 700, 2rem (tiles), up to 2.8rem (score tracker) |
| Body | Barlow 400, 16px, line-height 1.45 |
| Buttons | Barlow 600, 1rem |
| Labels | Barlow 600, .9rem |
| Small / helper text | .8 to .85rem, `--mute` |
| Overline (sidebar groups, strapline) | Barlow 600, .72 to .78rem, uppercase, letter-spacing .14em, `--mute` |

Inputs are always 16px so Android and iOS do not zoom on focus.

---

## 4. Layout

| Item | Value |
|---|---|
| Content width | max 980px, centred, 16px side padding, 40px bottom padding |
| Top bar | Sticky, `--panel` background, 1px `--line` bottom border; menu button left, GA SQUADS banner centre (hidden on Home), cloud button right |
| Sidebar (drawer) | Slides in from the left, width `min(304px, 86vw)`, shadow `8px 0 24px rgba(0,0,0,.25)`, 160ms slide, no motion if reduced motion is on |
| Sidebar header | Navy strip (`#16202e` light, `#0b1018` dark) with logo, GA SQUADS and pips |
| Navigation groups | Home, then **Play** (Log game, Dice, Chess clock, History, plus Practice v AI and Events for the owner and chosen testers while they are tested), **Build** (Squads, Cards, Collection, Card workshop, Scenario workshop), **Learn** (Scenarios, Rules, Stats), **Help** (Report a bug, Suggest a feature, My reports, plus Inbox for the owner with a red count) |
| Practice v AI board | Raised ground is outlined on its higher side and labelled the same way on every map: white `L1`, orange `#ff9d2e` `L2`. Hexes with no label are level 0. Engaged pairs, and hexes where a move would end Engaged, have crossed swords on pink `#d6006c`. A key sits under the board |
| Practice v AI Garrisons | Under the score, a red and a blue tinted box with one 22px tile per Garrison that side has scored: its own with a green tick (rescued), the enemy's with a white cross (destroyed), and the counts in words. No VP, because beside the score it reads as points still to add |
| Practice v AI help | Enemy threat: red `#ff2b2b` diagonal stripes on hexes an enemy could attack next turn, a red outline round pieces in reach, one dashed stripe when it needs a Command ability. Hint: numbered green `#4dff88` hexes in the order of the steps, with the steps written in a gold box |
| Stats matchups | green ✓ Does well, red ! Struggles, grey = About even (always icon and words, never colour alone), 44px card pictures, two columns from 700px. Going first: gold bar with the likely range shaded and a line at 50%, same as the squad tester |
| Practice v AI squad tester | Form in one card, report in the next (side by side from 860px). Scenarios are chips with a tick box (pick one or more), under a 3v3 / 5v5 switch. Big win rate, then a gold bar with the likely range shaded and a line at 50%. Plain tables, best first |
| Practice v AI guides | Two outlined buttons under the intro on both tabs open a pop-up (`practice-guide.js`): short sections with 340-unit-wide SVG pictures, 440px at most. Gold = gains, likely range or chosen turns, red = costs, `--line` = everything else |
| Stats | `stats.js` (v Players) and `practice-stats.js` (v AI, Squad tests), with shared pieces in `stats-kit.js`. Filters, three tiles (six on a computer), six page buttons, then cards. A win rate is a `.fsb` bar: gold = won, shaded = likely range (95%), line = 50%, with the percentage and "6 of 14" beside it. Anything with fewer than 10 games (5 for v Players) goes in its own folded list. Gold = games won, `--mute` = games lost |
| Events (owner and testers) | Players / Tables / Rounds / Standings switch under the event name (no Standings in a Friendly Battle), and one big action at the foot for the next step. A pairing is two boxes with "v" between, the winner outlined in gold with the word Winner. Squads show a green tick and Valid, or a red triangle and Not valid. The scanner is a full-screen black page with a gold square, always with Paste a code |
| Events second screen | Always dark, whatever the theme, and sized from the screen (`--u` = one step of a 1280 x 720 layout). Event name and round top left, a very large countdown top right, a gold bar under them. Up to 4 tables are cards (map, gold table number, players, VP); more become a list that shrinks to fit. Countdown turns gold in the last 5 minutes and red at 0:00. Buttons at the foot fade out after 6 seconds; the first tap brings them back |
| Practice v AI on bigger screens | Upright tablet (700px and wider): board about half the screen high, actions and hand side by side under it. Landscape tablet and desktop (900px and wider): the board fills the height and stays in place while everything else scrolls beside it. 1600px and wider: a third column for the units and the log. The page uses up to 2200px, other pages stay at 980px. Phones are not affected |
| Sidebar foot | Light / Dark / Auto switch, Sync and backup card |
| Home | Full banner, short intro, big "Log a game" button, Recent games / Stats switch, disclaimer |
| Grids | Auto-fit columns: stat tiles min 150px, form rows min 200px, cards min 260px; Red/Blue sides in 2 columns |
| Safe areas | Top bar, sidebar and sheets pad for the phone's notch and gesture bar (`env(safe-area-inset-*)`) |
| Rotation | The installed app is not locked to portrait. The manifest has no `orientation`, so it follows the device's own auto-rotate setting. Do not use `any`, which ignores the rotation lock |

### Breakpoints

| Query | Change |
|---|---|
| `max-width: 380px` | Smallest phones: Log game action buttons get smaller text and padding |
| `max-width: 520px` | Old tab strip packs into 5 columns |
| `max-width: 560px` | Card rulings table turns into stacked cards |
| `max-width: 700px` | Red/Blue sides and two-column panels stack into one column; stats bars stack |
| `min-width: 700px` | Tablet / desktop: wider card grids (6 across, test draw hand 5 across) |
| `max-height: 700px` | Short screens: compact score tracker |

---

## 5. Shape, depth and spacing

| Token | Value | Use |
|---|---|---|
| Radius XS | 2 to 4px | Pips, tags, chips |
| Radius S | 6px | Buttons, inputs, small panels |
| Radius M | 8px | Tiles, game rows, panels |
| Radius L | 10 to 12px | Cards, nav items, list groups, switches |
| Radius XL | 14px | Big "Log a game" button |
| Pill | 999px | Pills and chips |
| Card shadow | `0 1px 2px rgba(16,24,40,.06), 0 3px 10px rgba(16,24,40,.06)` | `.card` |
| Sheet shadow | `0 8px 22px rgba(0,0,0,.18)` | Pop-ups |
| Winner glow | `0 0 0 3px var(--gold)` | Winning side of a game |
| Spacing | Mostly 4, 6, 8, 10, 12, 14 and 16px gaps | |

Accent borders: stat tiles and the test draw panel have a 4px gold top border; Red/Blue panels have a 5px top border in their colour; game rows have a 6px coloured side bar.

---

## 6. Components

| Component | Look |
|---|---|
| **Primary button** (`.go`) | `--ink` background, `--bg` text, radius 6px, padding 10 x 18px, min height 44 to 48px |
| **Secondary button** (`.sm`) | Transparent, `--mute` text, 1px `--line` border, min height 40px |
| **Icon button** (`.ib`) | 44 x 44px round, no background |
| **Big CTA** (`.cta`) | Full width, min height 72px, radius 14px, `--ink` background, gold round icon (44px) on the left, condensed title + small subtitle |
| **Segmented switch** (`.segc`, `.thm`) | Track in `--bg` with 1px border, radius 10px; selected segment is `--panel` with a soft shadow |
| **3D map** (`.m3`) | Sits under a Flat map / 3D segmented switch. Board on a fixed navy `#12171f` stage in both themes, radius 8px; red `#c4161c` and blue `#0a58ad` bars mark each player's edge. Controls below in order: hint line, setup step with arrow buttons, four view buttons, token switch, Full screen |
| **Nav item** | 46px tall, radius 10px, 22px line icon + label; current page is filled gold with navy text |
| **Card** (`.card`) | `--panel`, 1px `--line`, radius 12px, soft shadow |
| **Stat tile** (`.tile`) | `--panel`, radius 8px, 4px gold top border, big condensed number + muted label |
| **Game row** (`.gr`) | 62px tall, coloured 6px side bar (red / blue / grey for draw), title, muted detail line, score in condensed type |
| **Player sides** (`.side`) | Red or blue tinted panel with a 5px top border; winner gets a gold ring and a "Winner" pill |
| **Pill** (`.pill`) | Red, small 600 text, fully rounded |
| **Tag** (`.tag`) | Gold background, navy text, radius 4px |
| **Chip** (`.chip`) | `--panel`, radius 4px, 5px left stripe in the card type colour |
| **Inputs** | `--panel`, 1px `--line`, radius 6px, 16px text |
| **Card picker** | Grid of card images with type filters. Tactics cards have a **Sort** drop-down to the right of the filters (Traits, Type, A to Z) with a line and a small heading (`.pgh`) between groups; cards that can't be used are greyed out (`grayscale(1)`, opacity .45) with a reason, and sit in a collapsed "Unavailable (N)" section |
| **Played tick** | Small gold circle with a navy check |
| **Status message** (`#msg`) | Sticky under the top bar, muted text |
| **Page footer link** (`.fbfoot`) | Every page except Home and the report pages: hairline above, speech-bubble icon, "Something not right on this page?" with blue Report a bug · Suggest a feature links |
| **Picture tiles** (`.fbup`) | 3 columns of 9:16 tiles, radius 8px; a picture has a round dark remove button top right and its size bottom left; the add tile is a dashed 2px `--line` border with a plus |
| **Choice chips** (`.fbchips`) | Pill buttons, `--panel` with 1px border; selected is `--ink` with `--bg` text |
| **Switch** (`.tg`) | 46 x 28px track, `--ink` with a gold knob when on, `--line` with a `--panel` knob when off |
| **Report rows** (`.fbl`, `.ibx`) | `--panel` rows with a 6px side bar: red for bugs, blue for ideas; small uppercase type + reference above the title |
| **Status pill** (`.st`) | New red, Seen blue tint, Planned gold tint, Fixed green `#2f9446`, Sent / Not planned grey outline |
| **Count badge** (`.nb`) | Red pill with white bold number (Inbox count) |

### Icons

Inline SVG line icons, 22px, 2 to 2.2px stroke, round caps and joins, `currentColor`. No icon font.

---

## 7. Accessibility and behaviour

- Focus ring: 3px gold outline on every focusable element (`:focus-visible`).
- Touch targets: 44px minimum for buttons (40px for small secondary buttons).
- Native controls follow the chosen theme (`color-scheme`), so dropdowns match.
- Animations are turned off when the phone asks for reduced motion.
- Logo images have empty alt text where the name sits next to them; the pips are hidden from screen readers.
- The app works offline (service worker `app/sw.js`; bump its cache name `V` on every change so phones update).

---

## 8. Voice

- Short, plain sentences. Talk to the player as "you".
- Sentence case for buttons and headings ("Log a game", "Save all card images"); uppercase only for the banner, strapline and overlines.
- Explain what a button does when it might surprise ("Loading a backup replaces everything on this phone").
