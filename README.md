# MERRY CHAOS · The North Pole Press

*Design it like a masterpiece. Program it like a menace.*

A deliberately annoying Christmas website, made for the **Hack Club VIT Chennai Rage Click Challenge** (Festive Frustration). It is a storybook printed by the North Pole Press, a 300-year-old letterpress shop at the back of Santa's workshop. Tinsel, the Press's quality-assurance elf, proofreads everything and causes every error. Every annoyance has a physical cause inside that world: the press jammed, the elf swapped the label slip, the stamp missed, the curtain stuck.

## Run it

```bash
npm install
npm run dev        # Vite dev server; open the URL it prints
npm run build      # design lint, type-check, then the production build in dist/
npm run preview    # serve dist/ locally (module scripts do not run from file://)
```

`npm run build` fails on any anti-slop violation (see Design rules), so the rules stay enforced.

## The book

| Chapter | Room | Route |
|---|---|---|
| I | **The Stage**: a Victorian paper toy theatre showing the North Pole at night | `#home` |
| II | **The Letters Office**: write to Santa; the first letter is returned for insufficient cheer | `#wishes` |
| III | **Tinsel's Penny Arcade**: three cabinets, three games | `#games` |
| IV | **Tinsel and Sons Toy Emporium**: seven impossible products, three checkout forms, a total of ₹0 | `#shop` |
| V | **Santa's Office**: Form NC-1, a reindeer CAPTCHA and a naughty-or-nice certificate | `#office` |
| VI | **The Workshop Advent Calendar**: twelve doors, some stuck, one padlocked | `#advent` |
| VII | **The Hall of Records**: a device-only leaderboard, medals and the task ledger | `#leaderboard` |
| § | **The Colophon**: about, privacy and the rules of the workshop | `#about` |
| Epilogue | **The Postcard**: the Christmas greeting at the end | `#finale` |

**The games** (all finite and winnable, with mercy rules after repeated losses):
- **The Chimney Drop**: catch presents in Tinsel's sack. Coal wears trench coats, golden presents are mostly fake, and the sensitivity dial turns itself.
- **The Switchboard of Doom**: five rounds of buttons that swap, dodge and lie. Typed cards tell the truth; handwritten notes are Tinsel.
- **The Wrapping Vise**: unwrap three nested gifts against the clock while a tiny judge holds up score paddles.

## The annoyances

- **No warm-up.** A fresh visit fires a scripted opening: eleven events in the first ten seconds, then escalation through five tiers as time, clicks and rage rise.
- **At least half of all meaningful clicks are trolled,** and never two clean clicks in a row.
- **Every fake loading bar climbs to 99% and sits there for 10 to 12.5 seconds,** with a stopwatch counting the time at 99%.
- **Popups in twenty paper forms**: memos, telegraph tapes, shipping tags, broadsides, Form NP-25 in triplicate, CHRISTMAS.EXE, brass medals, an intermission curtain and more. Five named sequences: the breakup, the confirmation nightmare, the fake system error, the popup that wants attention, and the cascade.
- **Twelve button trolls**, including the label ladder CLICK ME, NOT ME, ARE YOU BLIND?, WRONG ONE., TRY AGAIN., YOU'RE GETTING CLOSER., FINE. CLICK ME.
- **A navigation nightmare**: fake loading pages, an emotional readiness form, a sold-out blind, a velvet rope, misprinted pages and proof-corrected chapter names.
- **The Rage Meter**, a brass gauge that climbs through six levels. At 100 the North Pole issues a proclamation declaring you a threat.

## The rules it never breaks

- At most 3 popups on screen, at most 5 in a row, then a 4 to 6 second cooldown.
- Every popup and overlay closes with its X and with Escape.
- RESET CHAOS and MUTE are always visible and reachable, by mouse and by keyboard.
- Every loader completes; Cancel stops it and RESET CHAOS completes it.
- At most 10 navigation trolls per session; screen shakes last under half a second.
- Every essential action eventually succeeds, every game ends, and the final greeting is always reachable.
- Reduced motion is respected (system setting or the Control Cabinet).

## Privacy

No accounts, analytics, advertising or tracking. The nickname, scores, achievements, wishes, cart, advent doors and settings live in this browser's `localStorage` under keys starting with `merrychaos:`; troll budgets for the visit live in `sessionStorage` and vanish when the tab closes. The only outside request is Google Fonts. **Burn the Records** in the Control Cabinet erases everything.

## Architecture

```
src/core/engine/   the Annoyance Engine: one controller for every annoyance (tiers, the
                   click gate, popup ledger, sequences, progress, navigation budget, rage)
src/rooms/<room>/  each chapter: a presentational view, a services adapter, and Route.tsx
src/popups/        the popup layer (slots, scrim, focus, Escape) and the popup objects
src/loaders/       the Press Room loader, press strips and the 99% stopwatch
src/overlays/      navigation interstitials and the Proclamation
src/ui/            the ui kit (tickets, stamps, keys, paper, forms) and TrollButton
src/elf/           Tinsel: dock, speech balloon and peeks
src/effects/       paper snow, confetti, visual trolls and proof marks
src/art/           the cast, props, scenes and icon sprite, all hand-drawn SVG in code
src/chrome/        running head, contents, folio, footer, the rage dock, Control Cabinet
scripts/           lint-design.mjs, the anti-slop gate run by every build
```

Rooms never troll anything themselves: every annoyance goes through the engine, which enforces the limits above.

## Design rules

Ink and paper only: a fixed palette of 25 inks, flat spot colour, hard offset shadows and hatching. No gradients, no blur, no glass, no pure black or white, no emoji, no icon library, and no dashes in the copy. Seven typefaces, each tied to an object: IM Fell (printed), IM Fell SC (labels), Ultra (wood type), Special Elite (typed), Shantell Sans (Tinsel's handwriting), Pinyon Script (Santa's pen) and Libre Franklin (readable text).

## Tech

React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Anime.js and the Web Audio API (every sound is synthesised). Typefaces from Google Fonts.

*An entry for the Hack Club VIT Chennai Rage Click Challenge. Not affiliated with Hack Club, Santa Claus, the North Pole or any reindeer.*
