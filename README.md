# Crownfall Heroes Nexus

[![Crownfall Heroes Nexus ensemble featuring Gambit, Classic Spider-Man and Cyclops](artwork/wallpaper.webp)](https://thelawer.github.io/Doomday_X/)

**[Play in your browser](https://thelawer.github.io/Doomday_X/)** · [Download the offline game](https://raw.githubusercontent.com/thelawer/Doomday_X/main/Crownfall-Nexus.html) · [Controls](#controls) · [Hero guide](#hero-guide) · [Build and test](#build-and-test)

Crownfall Heroes Nexus is a single-player 3D runner built with Three.js. You have three lanes, four skill buttons and a different combat rhythm for each of the 24 playable selections. Dodge a shield, swing over a barrier, then send a captured shot back at a boss. Between fights, pick relics to shape the rest of your run.

![Doctor Doom running through Neon Reach](artwork/neon-reach.jpg)

## First run

1. Open the game in a WebGL 2 browser. Switch between Vietnamese and English with the language control. Sound starts after your first interaction.
2. Open **Training / How to play** and start interactive training. Practice moving, jumping, guarding, dodging a marked lane and chaining skills.
3. Open the hero gallery. Rotate the model, inspect the passive and preview each skill. Start with Captain America for blocks and counters or try Classic Spider-Man for aerial movement.
4. Choose a realm and start running. Your hero advances automatically. Collect runes, keep your chain going and watch the road for attack warnings. If two lanes light up, move into the remaining lane before the strike.
5. When a boss appears, line up your attacks and save a defensive skill for the next warning. After a win, choose one of three relics when offered. Open the build panel to see how their effects combine.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move one lane | A / D or ← / → | Swipe left or right |
| Jump | W, ↑ or Space | Swipe up |
| Slide | S or ↓ | Swipe down |
| Cast a skill | Q, E, F, R or 1–4 | Tap the matching skill |
| Use a held variant | Hold the supported key | Hold its button |
| Pause or resume | P or Esc | Pause or resume button |
| Browse the gallery | ← / →, Q/E/F/R to preview, Enter to select, Esc to leave | Tap a portrait or skill card |
| Open run history outside the gallery | H | Open the history panel |

## Modes and realms

- **Endless** cycles through a route of 20 bosses. Survive as long as possible, improve your distance and compare runs in your local history.
- **Boss practice** lets you work on one matchup without affecting your endless leaderboard.
- **Boss Rush** puts you through five fights. The queue draws from Thor, Thanos, Knull, Doctor Doom, Sentry and Doctor Strange, skipping your own selection.
- **Training** walks through the fundamentals. The **gallery** lets you examine models, forms and combo previews without entering combat.

The ten realms are Jade Citadel, Polar Crown, Solar Forge, Astral Rift, Sunken Wilds, Neon Reach, Vermilion Pass, Abyssal Garden, Desert Observatory and Lunar Shipyard.

## Hero guide

The two Spider-Man suits occupy separate slots. The Void and Darkhold are transformations. Gambit has a second set of moves on hold. Together the roster has 96 base skill slots and 12 alternate slots.

| Hero | What to practice |
| --- | --- |
| Captain America | Time a perfect block to bank a counter for R. |
| Black Panther | Store kinetic energy and cash it in with R. |
| Iron Man | Charge the reactor with Q and F. E and R draw from the same cells. |
| Hulk | Build Rage by taking hits or crushing obstacles with Q and F. |
| Thor | Throw and recall the hammer to build storm charges. |
| Doctor Strange | Build three seals with Q/E/F. Tap R for Winds of Watoomb or hold for 0.45 seconds with enough health to begin the Darkhold ritual. |
| Thanos | Light a different pair of stones with each basic skill. All six unlock R. |
| Solar Regent | Change lanes in flight to gather feathers for the eclipse. |
| Storm Oracle | Follow the omen for Q and use the safe-lane arrows during E. |
| Iron Colossus | Absorb pressure with E and leave faults with F before R. |
| Doctor Doom | Gather five runes and summon the legion with R. Block with E while it is active, then press R again to detonate. |
| Ghost Rider | Build three sins with Q, F and blocks before judgment. |
| Moon Knight | Use three different basic skills to reach a full moon. |
| Knull | Seed nests with Q and F in different lanes to raise three dragons. |
| Venom | Lash and pounce on marked targets, then spend Hunger on E or R. |
| Spider-Man · Iron Spider | Dodge precisely or switch lanes in midair to build Momentum. Taking damage resets it. |
| Magneto | Earn metal shards through hits, blocks and airborne rune pickups. R consumes the stock. |
| Wolverine | Stay unharmed for three seconds to begin regenerating health. |
| Loki | Let illusions intercept attacks to strengthen your next R. |
| Ultron | Keep a drone from Q or F in reserve for a once-per-run rescue. |
| Sentry | Bank Stability with perfect blocks. In The Void, Q/E/F cost one point each. Return with R before zero to heal. |
| Gambit | Cast from each lane to complete your hand. Hold for 0.35 seconds for alternate moves. A full-hand R interrupts and pierces armor. |
| Spider-Man · Classic | Catch shots with E, switch lanes during F to strengthen the landing kick, then fling stored shots with R. |
| Cyclops | Hold a lane for 1.2 seconds to focus Q. Aim through weak targets so excess force reaches the next row. |

### Key art

The poster and wallpaper feature the in-game 3D models, including The Void and Darkhold Strange. The eclipse background was created with ImageGen.

[Landscape · 3840 × 2160](artwork/wallpaper.webp) · [Portrait · 2400 × 3600](artwork/poster.webp)

<a href="artwork/poster.webp"><img src="artwork/poster.webp" width="440" alt="Doctor Doom above the heroes under a solar eclipse"></a>

### Skill gallery

| Doom's legion | The Void | Winds of Watoomb |
| --- | --- | --- |
| ![Doctor Doom summoning his legion](tests/visual/doom-legion.png) | ![Sentry in Void form](tests/visual/sentry-void.png) | ![Doctor Strange casting Winds of Watoomb](tests/visual/strange-watoomb.png) |

## Saves, offline play and performance

Progress and preferences live in browser storage. Export a JSON backup before clearing site data or moving to a different browser, device or offline copy. Review the import preview before restoring. A local file and the hosted game can have separate saves.

For offline play, save **Crownfall-Nexus.html** to disk and open it directly. The file includes the game, Three.js, artwork, fonts and dependency notices. The hosted version requests a page counter image from Hits. It counts page loads, including repeat visits, and is disabled offline.

If the scene is slow, lower quality and reduce effects in settings. If the canvas stays blank, check WebGL 2 and hardware acceleration. Use the built HTML file locally. The source index contains build placeholders.

## Build and test

Use Node.js 22 and npm. From the repository root run the following commands.

```sh
npm ci
npm run build
npm run check:syntax
npm run test:unit
npx playwright install chromium
npm test
```

The build writes **Crownfall-Nexus.html**. The full suite includes unit checks, browser gameplay, touch controls, audio, offline loading and visual comparisons. Set the CHROME environment variable to a compatible Chromium executable to use an existing installation.

| Path | Purpose |
| --- | --- |
| [src/runner.js](src/runner.js) | Game loop, controls, combat, gallery and mode transitions |
| [src/heroes](src/heroes) and [src/effects](src/effects) | Character rigs, animation and technique effects |
| [src/arsenal.js](src/arsenal.js) and [src/legends.js](src/legends.js) | Skills, worlds and encounter order |
| [assets](assets) and [build.cjs](build.cjs) | Art resources and standalone bundling |
| [tests](tests) | Deterministic fixtures, browser tests and visual baselines |
| [Pages workflow](.github/workflows/deploy.yml) | Release checks and publication of the playable HTML |

## Credits

An unofficial fan project. Character names and likenesses belong to their respective owners. Built with Three.js, esbuild, Cinzel and Manrope. Playwright drives the browser tests.
