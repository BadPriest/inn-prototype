# Travelling Inn prototype: Sound

Nov 15, 2026 · build 73 · Describes what's built and draws the line for what comes next.

Markers: **Decided**, **Suggestion** (Claude, not decided), **Q** (open), **Later**.

## Why sound is in a lofi prototype

The prototype tests whether the loop is fun. Sound earns its place in two ways:

1. **Cues: the game telling you something.** An order came in, how a serve landed, a guest gave up. These carry information the circles can't, so they belong in slice 1 without question.
2. **Atmosphere: the inn as a place.** Fire, crowd, rain, music. These answer one of the slice's questions directly: *does it stay cozy?* (prototype spec §15, question 3). The vision says sound, light and small gestures carry the mood, so a cozy test without them is only half a test.

Everything else waits for the real game.

## The rule for what goes in

**Decided:** a sound is in scope if it **reacts to state the game already has** (the fire being lit, the headcount, the weather, the door, which room the keeper is in). It waits if it needs **new authored content** per guest, per event or per line.

Reacting costs a small listener and a row in `SOUNDS`. Authoring grows with the cast and the script, and that belongs to later specs (Spec 5 for voices, Spec 3 for mood-driven music).

A second check: **would a playtester notice it on a top-down map of circles?** If not, it waits for the isometric game.

## How it's built (Decided, in place)

- **One listener.** `src/sound.ts` listens to game events and calls `soundscape()` every frame. Systems never call sound directly.
- **Data, not code.** Which files, how loud, how much pitch variation: `SOUNDS` in `src/data.ts`. Behaviour tuning: `SOUND_TUNING`, `FIRE`, `CROWD`, `DOOR_TUNING`, `GRAMOPHONE`, `GRAMOPHONE_TONE`.
- **The engine** (`src/sound/engine.ts`) loads files, evens out their loudness, slices footstep files into single steps, and places sounds: distance, pan, and muffling through walls (next room at 0.35, two rooms away silent).
- **One treatment for every file (Decided, Dec 1, 2026).** Each new file goes through the add-sound skill's `prepare-sound.mjs`. It sets the level to the engine's target loudness (peak at most -1 dB), so a file's `volume` is its mix level alone. For cues and effects it also cuts the silence before the sound, fades in over 5 ms (30 ms with `--soft`) and fades the last 300 ms to silence. It can low-pass a sound (`--lowpass`) and make variants (`--variants`). The source is kept in `assets/sounds/originals/` (not packed, not committed). Every sound file is .opus, sources included (a wav or mp3 source is kept as a 256 kbps opus); the song originals in `music/` are the exception and stay as they came. Files made before this are not re-treated; any of them can be, in place.
- **Organic repetition.** Every sound varies a little in pitch and volume. Loops start at a random point, so two pots never play in step. **Decided (Dec 1, 2026):** the game should feel lilting and organic, never quite robotic, so nearly every sound gets variants as well, and never repeats exactly. Menus and cards now; in-game sounds later. Whether variants are files or made in code (less to pack) is open.
- **Loading in order (Decided, Dec 1, 2026).** Files start downloading at page load, before the first click: one background track chosen at random, then the title and setup sounds (`SETUP_SOUNDS` in `src/data.ts`), then everything else. They're decoded in the same order once the first click switches sound on, so the title has music within a couple of seconds. The inn's own sounds (fire, crowd, weather, street) only play once the inn is on screen.
- **Pause silences everything** (the audio context is suspended). **M** mutes.
- **Files by what plays them (Decided, Nov 18).** `assets/sounds/` has a folder per source: `cues/`, `menus/`, `weather/`, `ambience/` (crowd, street), `fire/`, `cooking/`, `foley/` (door, bell, pouring, footsteps), `gramophone/` (records and its own noises), `bgm/`, `jingles/` (short pieces for a moment, like turning in); `questionable/` is parked. Original songs are in `music/` (not committed, not packed).
- **Three volume groups (Decided, in place).** Every sound is a cue (the game telling you something), atmosphere, or music (`SoundDef.bus`). The pause screen sets **Cues** and **Atmosphere** volume (off to 100%) and switches **Music** off, kept in the browser. Cues: the bell, order taps, paper, confirm, serve outcomes, delight, and the synthesised placeholders. Music: the records and every gramophone sound. Everything else is atmosphere.
- **Files stay clean.** Effects such as the gramophone's tone are applied live, so a file can be swapped or reused without re-exporting.
- **How sounds are made** (which tool, prompt shapes, the prompt behind each file): [audio-production.md](audio-production.md).
- **Synthesised placeholders** cover cues that don't have a file yet (a guest leaving early, a resolution moment). They're marked as placeholders in `sound.ts`.

## What's in (build 69)

| Layer | What it does | Where |
| --- | --- | --- |
| Door and bell | Opens and closes with whoever is in the doorway; the bell rings as it swings. Quicker for one person | `sound.ts`, `DOOR_TUNING` |
| Orders | Two or three taps, heard anywhere, panned toward who ordered | `sound.ts` |
| Serve outcomes | Delight, positive, neutral, negative chords. A whole table plays one after another, like chords being played | `sound.ts`, `OUTCOME_SOUND` |
| Coins (build 101) | A guest paying us, a moment after their reaction: an order by its biggest coin (a few pennies, a handful, silver, crowns); the tip, paid on the way out, is the Delight coins if anything that visit delighted them, else the coin purse for 3d or more and the small tip sound below that. A table pays one clink after another | `sound.ts` `coinSound`, `assets/sounds/cues` |
| Paper and confirm | Checklist ticks, journal notes; a piano note on confirming a decision | `sound.ts` |
| Pouring | Taps and the tea urn; stops when the pour stops | `sound.ts` |
| Cooking | Kettle while brewing; stew cooking, then simmering while the pot has servings; a pan frying while anything made at a griddle cooks (`frying`, level with the stew boil, quiet when a wood stove has no firewood) | `sound/loops.ts` |
| Footsteps | One step per stride for the keeper and guests, at most 3 guest steps at once | `sound/footsteps.ts` |
| Crowd | Taproom murmur in four levels by headcount (1, 6, 15, 27), crossfading once the count holds | `sound/crowd.ts`, `CROWD` |
| Fire | Catches small, roars, settles; dies to embers when put out | `sound/fire.ts`, `FIRE` |
| Weather | Rain indoors, through the open door, and at the windows, mixed by intensity; wind; thunder; street noise. Indoors the storm rain and strong wind come up slowly (8 s and 6 s, `WEATHER_SOUND.stormRiseSeconds`) under the steady rain, so a storm breaking eases in (**Decided** Dec 1, 2026) | `sound/weather.ts` |
| Gramophone | Records through a horn and turntable effect; the spring runs a few minutes and sags the record when it gives out; wound again, it carries on where it stopped | `sound/gramophone.ts` (#9, in review) |
| Menu sounds | The desk, its papers and books, ticks and page turns in the in-world menus, the pause latch (see Menu sounds) | `sound.ts` `menuSound` |
| Turning in | *The Last Candle*, a short jingle as the keeper goes to bed; the atmosphere and music fade out fast first, and the room stays quiet until morning | `sound.ts` (`TurnedIn`), `hushAtmosphere` in `sound/engine.ts` |
| First light | A cue each morning as the keeper wakes (`firstLight`, 6 s, `cues/`): the room is hushed while it plays (`SOUND_TUNING.firstLightSeconds`, 5 s), then fades back in over `wakeSeconds`. Mixed quieter than the service cues, which have to cut through a crowd, and a little above *The Last Candle*, its bookend (**Decided** Nov 20, 2026) | `sound.ts` (`DayStarted`), `dawn` in `sound/engine.ts` |
| Level up | A cue with the golden wave (`levelUp`, 3 s, `cues/`), as loud as the Delight chord | `sound.ts` (`LevelUp`) |
| Background music | A clean track as a game opens, then after 90 s without music; the gramophone fades it out. Nothing else fades in at the start: effects play at their own level, and only the weather and street loops come up gently (**Decided** Nov 27, 2026). On Continue the atmosphere fades in over 3 s (`SOUND_TUNING.enterSeconds`), and a new game's first light does the same for the setup (**Decided** Dec 1, 2026) | `sound/bgm.ts` |

## The gramophone

### As built

- **Music comes from the gramophone (Decided, design journal).** It stands in the taproom and is heard from there, muffled through walls like anything else.
- **Wound by hand (Decided).** The keeper winds it, staying by it while the crank turns (a progress bar shows it; walking away leaves it unwound). The spring then runs `GRAMOPHONE.springSeconds` of music (240, about two records: short for testing, so the run-down comes round; the real game would run longer), counted only while music plays and the game isn't paused. Winding is a small chore with a reward, and optional. **Suggestion (journal):** because it's wound, it plays on through a power cut, once outages exist.
- **The sequence:** the crank turns, the needle drops, the record plays with surface crackle underneath. At the end of a record: the run-out groove, then the next. Changing the record lifts the needle and drops it on the next. The record's title shows as a line (♪ *Go, Little Boat*). The prompt tells how the spring is doing (freshly wound, running a while yet, nearly spent, winding down).
- **Running down (Decided).** If the spring gives out mid-record, the record sags over its last seconds (`GRAMOPHONE.sag`: speed to 0.45 and level to 0.35, so the pitch drags down) with the winding-down sound layered over it, as you'd hear the mechanism labour. If it's spent as a record ends, the run-out plays, then the winding-down sound. Either way it then goes **silent** until wound again: no run-out hiss, nothing that nags.
- **Wound again (Decided, Nov 18).** After giving out mid-record, the record carries on from where it stopped, coming up from the sag's speed to full over `GRAMOPHONE.resume.spinUpSeconds` (0.8), with no needle drop. After being spent at a record's end, the next record plays.
- **Five records**, the in-house songs. The originals are in `assets/sounds/music/in-game-tracks/`; the copies the game plays are in `assets/sounds/gramophone/`.

### The tone (in place)

Applied live to each record, set in `GRAMOPHONE_TONE`:

| Stage | Setting | What it does |
| --- | --- | --- |
| High-pass | 320 Hz | Removes the bass the horn can't make |
| Low-pass | 3400 Hz | Dulls the top |
| Horn resonance | +6 dB at 1400 Hz | The nasal, boxy middle |
| Drive | 2.4 | Soft distortion on the louder parts |
| Wow | 0.55 Hz, 0.6% | The slow wander of the turntable |
| Flutter | 6.5 Hz, 0.18% | A faster shimmer |
| Make-up gain | 1.6 | Brings the band-limited sound back to level |

Crackle is a separate looped file, so it doesn't pass through the effect and can be mixed on its own.

### Background music (Decided, Nov 18)

When there's been no music for `BGM.quietSeconds` (90, real seconds, not counting pause), a background track plays: clean (no horn), heard the same everywhere, on the music bus, fading in over 6 s and fading away over its last 8 s (`BGM.fadeInMs`, `endFadeMs`). When it ends the quiet is counted again before the next, never the same track twice running. Winding the gramophone fades it out over 4 s. **Decided** Nov 30, 2026: on the title screen and through the new-game setup, the quiet is only 1.5 s (`BGM.menuQuietSeconds`), so a track starts straight away and another follows when it ends. When the day starts it fades out over 4 s (`BGM.dawnHushMs`) under first light. Continue goes straight into the inn without starting a new day, so the track carries on into play. Tracks: `BGM.tracks` and their `SOUNDS` entries (`bgmDawn` → `assets/sounds/bgm/dawn-in-the-vale.opus`: files named for the song, like the records; originals in `assets/sounds/music/bgm/`). Six so far, 2–3 min each: *Dawn in the Vale*, *A Day of Gentle Rain*, *A Rather Busy Morning*, *Beyond the Green Hills*, *The Long Road Ahead*, *Where the River Bends*. Code: `sound/bgm.ts`.

## Menu sounds (Decided, Nov 19)

The desk and the in-world menus sound like paper, pens and wood. The pause screen's latch is the one sound outside the world. All are cues (the Sound effects slider), files in `assets/sounds/menus/`, `SOUNDS` keys `menu*`, played on `MenuSound` events (`sound.ts` `menuSound`).

| File | Key | Plays when |
| --- | --- | --- |
| `sfx-sitting-down` | `menuSit` | Opening the Desk: you sit down… |
| `sfx-paper-shuffling` | `menuShuffle` | …then shuffle its papers, `SOUND_TUNING.deskShuffleAfterMs` (1.1 s) later, as the chair settles |
| `sfx-wooden-latch-open` | `menuPause` | Opening the pause screen. Atmosphere and music drop at once; the latch plays out, then all sound stops |
| `sfx-journal-opening` | `menuJournal` | Opening the Journal |
| `sfx-page-turn-1`, `-2` | `menuPageTurn` | A journal page (a regular's, or passing visitors) opening and closing; switching tabs on the bill of fare (all-day or meal times, and which meal) and in the Equipment shop |
| `sfx-newspaper-opening` | `menuPaperOpen` | Opening the Newspaper, in full |
| `sfx-newspaper-closing` | `menuPaperClose` | Folding it up or closing the menus; cuts the opening short if you're quick |
| `sfx-calendar-flipbook` | `menuCalendar` | Opening the Calendar, however it's opened (desk, K, the status card) |
| `sfx-pickup-paper` | `menuBillOfFare` | Opening the Bill of fare |
| `sfx-house-prices` | `menuPrices` | Changing House prices (Cheap, Fair, Dear) |
| `sfx-coins-clinking` | `menuCoins` | Buying equipment (order it or fetch it), and selling a piece back while arranging |
| `sfx-pen-clicking` | `menuPenClick` | Picking a desk card that has no sound of its own (today: Equipment) |
| `sfx-wooden-table-tap` | `menuTableTap` | Starting to arrange the kitchen, and setting each piece down |
| `sfx-pen-checkbox-1`, `-2` | `menuTick` | Confirming in an in-world menu: putting up the bill of fare, cooking or boiling, a station's choices (put back, empty), setting out a snack bowl, the pie safe, garnishing, an unasked gift, the bin, the hatch, setting a tray down |

**Rule (Decided, Nov 19):** the pen tick confirms in-world actions (paper, signing, the keeper's own doing); the piano (`confirm`) confirms what isn't in the world. Today the piano plays for where to start and which inn, and for **finishing arranging the kitchen**, a build mode. It used to play on every piece set down.

Not covered: the pause screen's own tabs. Sound stops while paused, so a page turn there wouldn't be heard. Steeping tea has no tick, as the pour already sounds. `sfx-coins-clinking` and `sfx-house-prices` came in with each other's names and were swapped.

### Card hands (trial, Nov 27)

The dealt card screens (the new game's deal, what the game is about, the basics) have their own sounds, in `assets/sounds/cards/`, cues, played on `MenuSound` events from `ui/deal.ts`. Direction and the cues still to make: [design-sfx-generic-cards.md](../design-sfx-generic-cards.md) (inn#125).

| File | Key | Plays when |
| --- | --- | --- |
| `sfx-single-card-drawn`, `-2`, `-3`, `-4` | `cardDealt` | Each card of a hand as it flies in (Dec 1, 2026: replaced `sfx-single-card-dealt`, which was too abrupt; treated with `--variants 4 --soft`; the variants are a little lower and darker, higher and thinner, and a touch lower with the mids dipped; the engine takes turns and varies pitch ±6%), one after another (`FLY.stagger`, 110 ms apart); its contact, about 0.3 s in, lands as the card settles. Each step of the new game, taking a card back (the hand is dealt again), a spread opening. Not while the default start plays itself through |
| `cue-soft-plucking-question-1` | `cardsAsk` | The deal's hands only, once the hand is fully formed (`FLY.formed`, 0.3 s after the last card lands): the hand asks you to choose |
| `cue-soft-plucking-question-2` | `cardChosen` | The answer to that question: as you play a card from a hand that asked. Not during the default start, which asks nothing |
| `sfx-card-hover`, `-2`, `-3`, `-4` | `cardHover` | A card in a hand gets the focus, by pointer or arrow keys (the deal and the spreads); four variants (`--variants 4`), taken in turn. Cut from `sfx-single-card-drawn`, 0.10–0.23 s: its soft start |
| `sfx-card-being-played-2` | `cardSetDown` | The played card sliding onto the table: it starts 310 ms before the card lands, so its contact lands with it (`SET_DOWN` in `src/ui/deal.ts`). Also during the default start |
| `cue-card-applied-bell-2` | `cardLanded` | ...and as that card lands in its slot on the table, with the gold shine. Not during the default start |
| `sfx-card-woosh-1` | `cardPlayed` | A card played from a hand (the deal, the spreads), as it flies up; pitch varies a little (±3%). The file is faded in over 160 ms and out from 0.45 s (original parked as `questionable/sfx-card-woosh-1-unfaded.opus`) |

**Decided (Dec 1, 2026):** the pluck and the bowed note answer the question: they play wherever a hand asks one (today, only the deal's hands), never with a hand that doesn't.

Taking a card back off the table plays `cardRemoved` (`cards/sfx-card-removed-1`, `-2`, taking turns), as the card lifts off (Dec 1, 2026; it replaced the page turn). Going back from the first hand to the title still turns a page. No sound on lift, and no piano confirm anywhere in these screens (the title's buttons, Open the inn): taken out while the card sounds are reworked; the hover whooshes (`sfx-air-woosh-1`, `-2`) are parked in `questionable/`. A shuffle for the whole hand (`sfx-card-shuffling-1`) was tried and dropped: too thick for five cards; parked in `questionable/`.

**New game (Dec 1, 2026).** Pressing New game plays a warm guitar chord (`newGameChord`, MenuSound `newGame`); the intro's card is dealt shortly after (`newGameDealAfterMs`). The latch was taken off this button (Dec 1): it belongs to Open the inn. Both files are in `menus/`.

**Options (Dec 1, 2026).** Every button pressed and every slider step in Options (and the pause screen) plays a soft castanet (`menuSetting`, volume 0.18), at most every 70 ms while a slider is dragged (`SOUND_TUNING.settingTickMs`). On the sound sliders it plays at the level just set.

**Press any key (Dec 1, 2026).** The page opens on the game's name and "Press any key". That press lets the browser play sound; the screen then waits for the setup sounds to decode (up to `SOUND_TUNING.pressAnyKeyWaitMs`, 1.5 s) and fades into the title, so the title's hovers and the music are heard from the start. After a save is reset (New game with a save, or Start over; the page reloads), the page opens straight on setting up the new inn (the Set up your inn card) instead, so its sounds wait for the first key or click there.

**Open the inn (Dec 1, 2026)** has the wave of gold too, with a wooden latch (`newGameLatch`) and the chord 320 ms later, as the latch clacks open (MenuSound `openInn`, `SOUND_TUNING.newGameChordAfterMs`), then into the inn.

**Buttons on hover (Dec 1, 2026).** Every title button, the two buttons under the finished hand (Open the inn, Take a card back) and every row and button in Options (and the pause screen, which is the same screen) play a percussive bump when pointed at or reached with the arrow keys (`menuHover`). New game and Open the inn also ring a bell shimmer with it (`menuHoverSpecial`, the title button's `hover` in `TitleButton`). Both files are softened: they swell in instead of striking (28 ms for the bump, 90 ms for the shimmer) and are low-passed (2.4 kHz, 6.5 kHz). The shimmer is very quiet in its source, so its file carries +15.6 dB and its `volume` is low (0.05). The unsoftened originals are parked in `questionable/`. Both are in `menus/` and load with the setup sounds; like every sound, they are silent until the first key press or click (inn#127).

### Turning in (Decided, Nov 19)

*The Last Candle* (9.6 s, `turnIn`, `assets/sounds/jingles/`) plays as the keeper goes to bed and the screen fades, into the day's summary. Music bus, heard everywhere. A background track playing then fades out over 1.5 s (`BGM.hushMs`) and the quiet is counted afresh. The atmosphere and music buses fade out over about 0.4 s so the jingle has room (**Decided** Nov 20, 2026: no music or ambience under the sleep and wake cues); they come back with first light the next morning. Code: the `TurnedIn` event in `sound.ts`.

### Next for the gramophone

- **Q:** How long the spring runs in the real game, once testing no longer needs the run-down to come round quickly.
- **Later:** records carry tags so guests react to the music (#35; Spec 7's foot-tap expression); requests from regulars; buying records.

## Next, in scope

| Item | Why it fits the rule | Task |
| --- | --- | --- |
| A base loop per calendar season (spring birdsong, summer insects, autumn wind and leaves, winter hush), maybe by time of day | Reacts to the calendar, which exists | #19 |
| Outdoor storm loop through the open door | Reacts to weather; today a storm uses the medium rain, louder | optional |

## Wanted: moments that have no sound yet (Nov 20, 2026)

Each reacts to something the game already does. What it should sound like is a suggestion: anything in the spirit works. Cues are short (under 2 s unless said), go in `cues/` or `menus/`, and play flat.

| Moment | What to listen for | Length | Where it would play from |
| --- | --- | --- | --- |
| **The carter arrives** (each morning with a delivery) | Hooves on cobbles getting closer, a cart creaking to a stop, a "whoa", a crate set down with a wooden thump, two knocks at the kitchen door. Muffled, outside. Could be one file or a few (hooves, thump, knock) | 3–6 s | `deliveriesArrive` / `carterArrives` (a new event) |
| **Fetching supplies yourself: setting off** | An empty cart rattling away: light, bouncy wheels, a horse trotting off, fading out | 2–3 s | `fetchSlip` / `fetchThing` |
| **Fetching supplies: coming back** | The same cart returning heavy (slower, deeper rumble, things clinking in crates), with a little musical flourish over it: a few bright notes, a "got it all" | 3–4 s | after the fetch |
| **Carrying the delivery in** (unpacking crates) | A crate lid prised up, then things going onto shelves: jars, a sack slumped down | 1–2 s | `unpackCrate` |
| **Opening Skills** | A book opened: a heavy cover, pages settling. Warmer than the newspaper | under 1 s | `MenuSound` when Skills opens |
| **Learning a recipe or a knack** | A pen's satisfied scratch and a small chime: something learned, written down | 1–1.5 s | `learn` / `buyKnack` |
| **Setting gear on a stove** (Dutch oven, kettle, coffee pot) | Cast iron set down on iron: a heavy clunk with a short ring. A kettle lighter and tinnier | under 1 s | Manage stove: set on, swap |
| **Taking gear off a stove** | A lift and a lighter set-down on a shelf | under 1 s | Manage stove: take off |
| **Throwing food out** | A scrape into a bucket, a hen's cluck outside (it goes to the hens) | 1 s | pantry: throw out, clear out the spoiled |
| **The licence paid** | A rubber stamp thud on paper and coins counted out | 1–1.5 s | `payLicence` |
| **The fire going out** (no firewood) | Embers settling, a last hiss | 1–2 s | `updateUpkeep` (fire out) |
| **The lamps sputtering out** (no oil) | A wick flickering and a soft pop | under 1 s | `updateUpkeep` (oil out) |
| **A tag flip over a guest** (snack bowl) | Very soft: a card flipped, a tiny pluck. Cozy, never sharp: it happens often | under 0.5 s | `showFlip` |
| **The wardrobe** | Fabric: a coat shrugged on | under 1 s | wardrobe pick |
| **Wear and tear** (when it's built) | Comic and varied: a mug smashing, a fork snapping, a mop flopping over, a goat bleat | under 1 s each | wear events |

## Not now

| Idea | Why it waits |
| --- | --- |
| Music that follows the game (tempo with how busy it is, chords with mood) | Mood isn't in the prototype; nothing to drive it |
| Guest voices, murmurs or barks per guest | Authored content; belongs to Spec 5 |
| Footsteps that change with the floor surface | Can't be noticed on circles; isometric game |
| Full 3D positioning (beyond distance, pan and walls) | Same |
| A tune heard in full during the quiet moment (Spec 7) | The quiet moment isn't in the prototype yet |
| Radio | Parked until electricity is a system |
| Sounds for cards (selected, played, spent) | Cards aren't in the prototype |

## Watch for in playtests

- **The music doing the work.** If notes praise the atmosphere but not the loop, test a session with music off.
- **Cue fatigue.** Order taps and outcome chords repeat all day. Do they still feel good after an hour, or do players mute?
- **Muddy mix on busy rainy days.** Crowd, rain, fire, cooking and music all at once. Can you still hear an order come in?
- **The gramophone as a chore.** Does anyone feel they *have* to keep it wound?

## Q

- **Decided:** the crowd murmur keeps reaching the kitchen through the wall, as now; it doesn't annoy (Bruno, though business has been slow: revisit if busy days get muddy).
