# Changelog

What changed in each build of the Travelling Inn prototype, newest first. The build number shows in-game (bottom of the map) and comes from `BUILD_NUMBER`.

From build 92 on, every build that changes the game gets an entry here, with the date it was built and whether it's deployed to the playtest site. Builds 21–91 were written up afterwards from the git history, so they're grouped where one change spanned several builds.

---

## Build 137 · Dec 2, 2026 · deployed

### Added

- **The paper knows where it's printed.** A piece can be marked for some places only, and then it doesn't turn up anywhere else. The ferry and the quay (19 pieces) are now news at the docks only, the high street only in the town centre and at the docks, and the toll gate only at the crossroads.
- **Some pieces wait for the weather.** A piece can wait for rain, snow, a hot day or a cold one, going by the day's forecast. On a day that matches it leads its column, and it isn't printed again for 28 days. Swimming at the mill pond, the school shutters, the awning on the square and the almanac's milk jug wait for a warm or hot day; ice on the mill pond for a cold one; sand on the chapel path for cold or snow.

## Build 136 · Dec 2, 2026 · deployed

### Added

- **A season's worth of newspaper.** The paper now has enough copy for 28 days without repeating itself: 181 news stories (two gossip stories a day, a seasonal one, more for the morning after a storm), 84 town pieces, 56 letters to the editor, 112 small ads, 56 town notices, 28 Hearth & Table and 28 Trade & Commerce pieces, and an almanac line for every day of every season. A few of the town stories carry on over several issues (the crossing at the washhouse, Mr Bale's bell, the seed ledger). Recurring names turn up across the columns.

### Changed

- **The paper goes through its copy in order** instead of drawing at random, so a piece comes back only after the rest of its pile has been printed. Seasonal news and the almanac follow the day of the season.
- **"Market day is Saturday" is only in the first morning's paper**; on market day itself the paper still says so.
- **On a busy news day the back drops the town notice and the almanac** rather than cut a column off mid-sentence.

## Build 135 · Dec 2, 2026 · deployed

### Added

- **The morning paper is a newspaper you hold.** It spins in from far off and lands as a broadsheet: _The Town Courier_ (named after where the inn stands), the issue number and the date, three columns of news. The town's news comes as headlines with a short story under each, in modest type; a quiet day looks like a quiet day, filled out with the town's small affairs. The clock stops while you read it. It tilts towards the pointer, or with the right stick, like the cards.
  - **The weather sits in the corner by the masthead every day:** a small woodcut and a line, and the reminder that forecasts may be wrong. The back has the full forecast: morning, midday, afternoon and evening, each with its sky and how warm it'll be.
  - **The back of the paper** also has the Hearth & Table (cooking and keeping a house), Trade & Commerce, Town Notices, the Almanac, Letters to the Editor and the Classifieds. F, R3, a right-click or the ↻ tab turns it over.
  - **Zoom in** with Z, L2 or the mouse wheel. Zoomed in, move the pointer, the right stick or the arrow keys to look around the page; Backspace (○) or a click zooms back out.
  - **The first morning's paper** leads with the inn's opening: "A new tavern opens in the town centre", across two columns. With the guided first day, a notice points to the Today list. It lands before you have control, and the day starts when you fold it (Enter, Space or a click).
  - The pictures are placeholders for now.

### Changed

- **The clock is 20% slower:** 3 seconds of real time per game minute, up from 2.5. The speed-up while the inn is closed or empty is unchanged.
- **Resetting a game opens on setting up the new inn** (the Set up your inn card), not the title.

### Fixed

- **Clicking a window opens or closes it.** In the isometric view a click on a window used to walk the keeper to the floor behind it. And the bedroom window, with the desk and the wardrobe under it, couldn't be reached at all; the keeper now reaches a window across what stands under it (up to 2.1 tiles).

## Build 134 · Dec 2, 2026 · deployed

### Added

- **A note before the title.** The game opens on its name, a short note from the designer, and "Press any key". That first press switches sound on, so the title has its music and sounds from the start. After a save is reset, the page opens straight on the title.
- **A title screen.** Continue, New game, Options. Nothing is highlighted until you point at a button or press a key. Every button makes a soft bump on hover; New game adds a bell shimmer. Pressing New game plays a warm chord while a wave of gold spreads from where you clicked, the rest fades, and the game moves on.
- **What the game is about, then the setup dealt as cards.** A short page on the four parts of the game, then one card to play: Set up your inn. You're dealt a hand for each choice: where the inn stands, which inn, which season you open in (picked now, no longer random), and whether you want a guided first day. A played card flies up to its slot on a table, landing with a tap, a bell, a gold halo and a sheen. Backspace, or a click on the table, takes a card back; Esc on the first hand goes back to the title; ⚡ Default start (1) plays the usual choices for you.
- **Cards turn over.** In the setup, F (R3), a right-click or the ↻ tab turns the focused card over. Locations and inns have their longer text on the back, which leaves the fronts clearer.
- **The hand you played, in a line.** When the setup's done, a line sums it up ("A cold spring morning in the town centre, and the small tavern opens its doors…"), over the four cards on the table. Open the inn plays a wooden latch and the chord, with the same wave of gold; the inn only appears once you're in.
- **The basics as cards.** Straight after the setup ("Here you go: the inn is yours"), or when the tutorial's done ("Well done, keeper!"): a day in outline and four cards on how it works, to keep.
- **Sounds for the cards.** Each card makes a soft sound as it's dealt into the hand, and a quieter rustle as you move between cards; the hand asks its question with a pluck; the card you play answers with another, and a soft whoosh as it flies. Taking a card back has its own sound. Options and the pause screen tick with a soft castanet as you change a setting. Most of these have several takes, so they never quite repeat.
- **Placing hardware has its own key.** G (L3) from anywhere picks up what's waiting to be placed, with a choice when there are several kinds. The view pans when you near the room's edge, and the right stick zooms. The desk card is now Arrange the Inn.
- **A heater in hand shows its reach**: how far its warmth carries at full strength.

### Changed

- **Hardware shows its whole name on the map** ("Garnishes", "Pot-belly stove"), wrapped to fit.
- **The desk takes two tiles,** under the bedroom window.
- **Music from the first moment.** In the menus, background music starts after a 1.5-second quiet, not 90 seconds, and fades in. No global fade-in when the page opens; on Continue, the inn's own sounds fade in over 3 seconds.
- **Storms ease in.** Heavy rain and strong wind indoors rise over 8 and 6 seconds instead of starting at full.
- **Sound files load in order:** the setup sounds first, then one background track, then the rest.

## Build 133 · Nov 27, 2026 · deployed

### Added

- **Open the windows.** Walk up to any window (or click it) to open or close it; an open one shows the lower sash pushed up. Open windows air the room: its warmth from the fire, the heaters and the guests goes out of them (up to 60% with four or more open), the draught makes it feel up to most of a step cooler, and it settles twice as fast. On a hot day that's how you cool the place down; in winter it costs you the warmth. When the room gets stuffy with every window shut, the log says so, once a day. Windows are closed again each morning.
- **Building work.** A new card at the desk, 🔨 Building Work, books the builders for work on the inn itself, one job after another. Each makes the building snugger, so it keeps more of the warmth in and more of the summer heat out:
  - 🪟 **Draught-proofing**, 1 cr 5s: felt strips and fresh putty. Done overnight; the inn opens as usual. The building goes from draughty to fair.
  - 🧱 **Lath and plaster**, 6 cr: the inn stays shut for a day while the builders are in. Fair to snug.
  - 🏠 **Storm windows**, 12 cr: shut for a day. Snug to very snug.
    While the builders are in, the front door won't open. The desk card says how snug the building is.
- Debug: the autopilot can air the room when it gets warm (`--windows`).

## Build 132 · Nov 27, 2026 · deployed

### Added

- **The room has a temperature.** The taproom has one warmth of its own, on the same steps as outside (freezing to hot). Left unheated, the old, leaky building sits barely above the outside. The fire and any lit heater warm it, each guest adds a little, and it takes the best part of an hour to settle. On a freezing day the small tavern is freezing with nothing lit, cold with the fire, and cool with the fire and a pot-belly stove. Where you sit adds what's near: the fire or a heater close by.
- **The cold at the door.** The tiles round the front door sit closer to the outside temperature, and when the door opens they go all the way, settling back over about 8 minutes.
- **Guests feel the cold, and some are used to it.** On a cold day guests walk in colder. Sitting in a room colder than they like, they get colder; in a warm one, they warm up. Cold enough, they shiver. Dockworkers and farmhands mind the cold least, scholars most; the ferryman hardly notices it and Old Wil feels every draught. Cold and wet guests head for the warmest seats.
- **A warm room brings them in and keeps them.** On a cold day, a room warmer than the street draws more passers-by (up to 30% more), and a guest sitting comfortably warm stays about 20 minutes longer for every hour.
- **Heaters.** Three to buy in the shop's Hearth and heating tab, placed on the taproom or entry floor (Arrange) and lit or put out by walking up to them. They burn firewood and glow while lit:
  - 🏮 **Brazier**, 6s: warms the tables right round it. 0.4 logs an hour.
  - ♨️ **Pot-belly stove**, 2 cr 2s: warms the room, and the tables beside it bake. 0.8 logs an hour.
  - ♨️ **Parlour stove**, 4 cr 8s: warms the whole room evenly. 0.7 logs an hour.
- **The temperature in Innsight.** Holding Innsight washes the taproom and entry floor blue where it's cold and amber to red where it's warm. The fireplace card says how warm the room is and how cold it is outside ("room cool · outside freezing"); heater cards say whether they're lit and the wood they burn; guest cards say when someone's too warm.
- Debug: the autopilot can place and light a heater (`--heater potBellyStove`) and reports the room's warmth and how many guests are shivering.

### Changed

- **Too hot isn't only the fire.** Being too hot is now measured where each guest sits against what they like, so a lit fire on a warm day, a heater, or a packed room on a hot day can all roast someone, with the same effects as before (less patience, a shorter stay, no one more round, food enjoyed less). Innsight says "too hot where they sit".
- **The fire warms the whole room,** as well as the tables near it. The shop tab "Hearth" is now "Hearth and heating".

## Build 131 · Nov 26, 2026 · deployed

### Added

- **The weather changes what people want.** Like the calendar season, the weather now leans guests' cravings, what they order, and how well a dish lands: cold, crisp and tart things on a hot day; warm and hearty in the cold, the rain and the snow; warm, hearty and rich when it's freezing.
- **Mind the fire on a hot day.** On a warm or hot day a lit fire is too much. Guests sit away from the hearth if they can, and those near it lose patience (up to 40% at the hearth), leave sooner, won't stay for one more round, enjoy their food less, and grumble ("Who lights a fire on a day like this?"). The log warns you when the fire's lit on a hot day, or the day turns hot with it lit. Innsight shows "too hot by the fire".
- **Each place has a past.** Three bits of history per location (the town's new electric lamps, last year; the new mill, twelve years back; the great fire, forty years back), which guests bring up now and then, regulars more often. They age as the years go by.
- **Guests talk about the world.** Market day ("Square's heaving today."), today's paper ("Did you see the paper? “Lost: one grey cat…”"), and the old days. New weather talk for hot and freezing days.
- Debug: the autopilot keeper doesn't light the fire on hot days (`--fireWhenHot 1` keeps it lit, to compare).

## Build 130 · Nov 26, 2026 · deployed

### Added

- **The side panel folds away.** A small tab on the right edge of the map folds the whole side panel (the sign and prompt, Today, orders, trays, the hatch, the pie safe and the log) out of the way, and the map widens to fill the screen. The tab brings it back, and the game remembers which you chose.

### Changed

- **The thermometer stands upright.** It's a column at the right of the status card now, with the bulb at the bottom and the tube filling upwards, blue when freezing to red when hot. The temperature's name is back beside the weather ("☀️ Clear · Warm").
- **The cards on the map go behind the glass too.** While a menu stops the clock, the status card, the Today card, the order tickets and the Offer unasked card blur and turn blue with the room behind the glass, and come back when the menu closes.

## Build 129 · Nov 26, 2026 · deployed

### Added

- **Blue glass behind menus that stop the clock.** The pause screen, the desk's screens, the calendar, deliveries, arranging and yes/no questions now blur the inn behind them and lay a faint stained-glass window over it: large irregular panes in shades of blue, from navy to pale ice, with hairline lead, fading in over about a third of a second. The window is made once when the game starts, a different one each session. Menus that let the clock run keep the plain shade. Pause → Display → "Behind menus" switches back to the plain dimmed look.

## Build 128 · Nov 26, 2026 · deployed

### Fixed

- **The mouse wheel scrolls card screens again.** Over a card it did nothing, because the card the pointer is on is a larger copy laid over the menu, and the cards' tilt stopped the browser from passing the wheel through. Now the wheel over any card scrolls the cards.
- **The card under the pointer is the one picked up after a scroll.** It used to stay on the card you'd been over, which then rode along with the scroll. With the pointer over empty space (after a scroll, or moving off a card), no card is picked up; before, the first card was.

## Build 127 · Nov 26, 2026 · deployed

### Added

- **The cold keeps the fire's heat close.** The colder it is outside, the less far the fire warms the room in the old building: on a freezing day it reaches about 60% as far (cold 75%, cool 90%, full from mild up). Guests by the hearth still get warm and dry; the far tables stay chilly. Guests in from the rain or snow already head for the table nearest the fire.
- **Snow thins the street.** Fewer people are out in snow (30% fewer) and far fewer in a blizzard (70% fewer). Those who are out still come in to shelter.
- **The carter and the roads.** The carter now comes by 8 in the morning (usually around 7:15), not the moment you wake. Snow on the roads, or just fallen, can make him a few hours late, or in a blizzard keep him away until the next morning; on the mountainside the pass road also slows him now and then in spring, autumn and winter. The log says when he's late, the paper prints a roads line ("Snow on the roads: carts expected late."), and a delivery put off a day moves on the calendar. Each supplier's slip says when he comes and that the roads can hold him up.

### Changed

- **Firewood burns at the same rate in any weather** (1.2 logs an hour in the hearth). It used to burn 1.4 times as fast in winter or rain.
- Debug: the autopilot (`tools/sim/run.mjs`) takes `--location` and `--season`, and lists snow hours and bad roads by day.

## Build 126 · Nov 26, 2026 · deployed

### Added

- **A thermometer on the status card.** Beside the weather, a small thermometer shows the temperature at a glance: the bulb is blue when it's freezing and red when it's hot, and the tube fills from left to right. Each of the six steps takes a sixth of the tube, and within a step the level follows the actual temperature, so you can watch it climb through the morning. The step's name stays beside it.

## Build 125 · Nov 26, 2026 · deployed

### Added

- **Each place has its own climate.** Every location now has its own rain, storms and temperature for each calendar season. Dockside autumns and winters are wet and stormy but mild; the mountainside freezes most nights; the crossroads and the hill country get hot summer afternoons; the hill country's winters are cool and dry.
- **Temperature.** It's outside in six steps (freezing, cold, cool, mild, warm, hot) and moves through the day: coldest before dawn, warmest mid-afternoon, colder on clear nights, cooler on grey and rainy days. Warm spells and cold snaps come and go every day or two. The status card shows it ("☀️ Clear · Freezing"), the keeper notices when it turns ("It's turning cold."), the waking line says it, and the newspaper forecasts it ("Cold morning, mild by the afternoon."). Guests feel the cold by the temperature now, not just by the calendar season.
- **Light shows the temperature.** A cold day has a blue light, stronger by the windows; a hot one a golden haze. Cold nights are a deeper blue, frost creeps over the panes when it's freezing, and the fire's glow counts for more on a freezing day.
- **Snow.** When it's cold enough, what falls is snow: flurries, snow or a blizzard, and a shower can turn from rain to snow as the day cools. For about three hours after it stops, guests still come in snowy. Snow on a guest shows as a white cap and flecks; it melts inside, faster by the fire, and the melt leaves them wet, so they shiver and look for the fire like guests in from the rain. Guests talk about it ("Look at me, I'm white all over."). Maren the baker loves a snowy day; Ysolde the courier hates blizzards. Snow falls most on the mountainside and at the crossroads in winter, now and then in town (mixed with rain), rarely at the docks, and not in the hill country. Snow light is brighter than rain light; flakes drift past the windows and the sills turn white. Until it has sounds of its own, snow is heard through the wind, and the street goes quiet.
- **Guests bring the weather in.** Walking in from a wet road, guests leave a trail of muddy prints from the door (they fade over about 2½ hours); in the rain, wet ones (about 40 minutes); in snow, white prints that turn wet and fade, and flakes blow in at the open door. The road dries after rain, faster on a warm sunny day, and frozen ground leaves no mud. The prints are only a sign of the weather, not a mess to clean.

### Changed

- **Day length through the year.** Dawn and dusk move gradually day by day instead of jumping when the calendar season changes. Midsummer has full daylight from 7:00 to 18:00, midwinter from 9:30 to 15:30. A long winter, like the mountainside's, is a long dark stretch.
- Debug: the weather line shows the temperature, the spell, how wet the ground is and the snow's aftermath; the weather picker has Flurries, Snow and Blizzard.

## Build 124 · Nov 23, 2026 · deployed

### Fixed

- **Innsight no longer slows the game down.** The room was greyed by blending a colour over the whole picture every frame, a kind of blend the graphics card can't do, so the browser drew it slowly by hand. Now the room's picture is greyed by a filter the graphics card applies, and the guests and cards are drawn on a clear layer over it. In a test with 11 guests, a frame with Innsight on cost about as much as one without (it was about half as much again before); on a real graphics card the difference should be bigger. Text widths on the cards are also kept rather than measured every frame.

## Build 123 · Nov 23, 2026 · deployed

### Added

- **Wear.** When you turn in, the day's small mishaps take a share of the takings and tips: 0.4% for each messy guest who came in, up to 10%. The purse placard lists them under a Wear line, up to four with a cost each ("a candle, eaten on a dare: 4d"), drawn from 81. In an autopilot week it came to 2.5–7.5s a day.
- **Keen eye**, a new knack: wear is ¾, ½, then ¼ of what it would be (1, 1 and 2 points).
- **Hearth cooking.** The fireplace has a hook over the fire for a kettle, a coffee pot, a Dutch oven or the new hanging pot (60 pence; stew, porridge or soup at three quarters of a hob's speed). What hangs there cooks only while the fire's lit, on the fire's own wood. An iron crane (250) gives two hooks, a cooking hearth (700) three; each replaces the last. With the fire lit, Space at the fireplace asks whether to put it out or see to the hooks.

- **Equipment wears in.** Anything that cooks counts the servings made on it and levels up at 100, 250, 500, 900 and 1,500. Each level adds a trait, rolled by weight: runs hot (a tenth faster), quick to heat (a sixth faster), generous or bottomless (one or two more servings a batch), and from level 4, rarely, a taste every dish made on it carries. These are tastes nothing else in the game gives, and each kind of piece has its own: comforting, lively or creamy from a stove; jolly, floral or refreshing from a kettle; festive, yeasty or nutty from an oven; ember-kissed or cast-iron from a Dutch oven. Odd, gamey and old-house are kept for used hardware. A ✦ line says so, and it counts as something learned that day. In an autopilot week the stove and kettle each reached level 3.
- **Rare loves.** Now and then (one visitor in five) a guest loves one of those hardware tastes instead of a usual one: Dockworkers ember-kissed, cast-iron or warming; Scholars floral, wistful or copper-bright; Travellers a taste of summer, comforting or old-house; Farmhands yeasty, tender or nutty. Each named regular has one among the things they might crave. Placeholder balance.
- **Equipment can break down.** Everything that cooks has health: 100, plus 10 for each tier above the first. It loses 0.1 for each serving made. Each time something is finished on it, it may break, rarely while it's in good shape and more often as it wears down (in an autopilot week, a new stove and kettle fell to about 75% and didn't break). A broken piece cooks nothing until it's mended.
- **Mending.** Send for the tinker from the piece's Manage tab: 15% of its price (at least 10 pence), and he comes in about two hours, or first thing tomorrow if it's late, and mends it good as new. Or mend it yourself with the new **Handy** knack (1, 1 and 2 points: back to half, three quarters, then full health). Mending yourself, and looking a working piece over (15 health back, once a day per piece), take about 5 seconds standing at it, with a bar over the keeper; walk away to stop. Placeholder for proper repair play.
- **Tables and seats to buy and place** (a new Tables and seats tab in the equipment shop). Standing tables (round, on one tall leg; two guests stand at one, no chairs), small tables (seat two), square tables (four) and six-seaters (two tiles long), each plain or polished; chairs, cushioned chairs and carved armchairs; bar stools and padded ones; benches and high-backed settles. Each has a quality tier, a comfort and a room-feel value, not used yet. Prices are placeholders (a chair 20, a square table 80, an oak six-seater 320).
- **Placing them**: tables and chairs go on the taproom floor, a stool only against the bar, a bench in the taproom or the entry, and every seat has to stay reachable from the front door. A chair against a table seats a guest there, up to the table's number. Tables and seats are moved, placed or sold only while the room's empty. The furniture each inn starts with is now made of these pieces; the big tavern's three-tile long table is a six-seater now (43 seats, was 45).
- **The tinker's cart**: a new tab in the equipment shop with three used pieces, a fresh lot every Monday. Its price follows what it's worth: 40–60% of the new price for a plain one, 35% more for each level above the first and 20% more for each taste it gives, less the more worn it is, never more than one and a half times new (a level 4 range stove in good health costs more than a new one). Each is at 35–70% health, and comes already worn in: 100–700 servings made, with the traits those levels rolled. Half come with a trait only used hardware has (odd, gamey or old-house). Bought pieces wait to be placed like new ones and keep their wear when placed; they sell back for half what you paid.
- **The small tavern's stove is used**: a new game starts it at level 2 (100–249 servings made), with one trait rolled for it and 35–70% health.
- **The Manage tab, clearer**: the stove itself, then its spots or hooks, each labelled (Spot 1, Spot 2) and showing what's on it, new or used, its level, health and traits, then the shelf, with every piece on it listed on its own (a new and a used Dutch oven are two cards). Pick a piece on a spot to take it off, look it over or get it mended; pick one on the shelf to put it on, or to swap it for one already on.
- **Arranging the kitchen** names each piece on a stove the same way ("Take the Dutch oven off (spot 1): used, level 4, health 55, runs hot…"), and the bar says which one you're holding.
- **Gear keeps its wear** when you take it off a stove and set it on another.
- **Gentle hands**, a new knack: equipment wears down ¾, ½, then about ⅓ as fast (1, 1 and 2 points).
- **A Manage tab on everything that cooks**: its level, health, servings to the next level, and its traits; pick a piece to look it over or get it mended; stoves and the hearth also show their back spots or hooks there.

### Changed

- **Stoves come in three tiers**: the wood stove has one hob and one small spot at the back (was two small spots), the two-hob stove two and two, and the range stove two hobs, two small spots and an oven (was one hob). In an older save, gear that no longer fits waits on the shelf.
- **Pots show what's left as a ring** around the count, emptying as servings go (the urn too); the bar under a pot is gone. A bar still shows while something cooks.
- **Shop cards say where a piece goes**, in a line on the face (stands in the kitchen, on a stove or over the fire, on the hobs, at the prep table, in your hands) and a sentence on the back.
- **The equipment shop** is sorted into Stoves and ovens, Hearth, Pots and pans, Drinks, Storage and Serving, each line from its first tier up, with the tier on the card.

## Build 122 · Nov 23, 2026 · deployed

### Changed

- **Skills recipe cards lead with what matters**: the name, the cost in points (or "known"), where it's made, what it is, its tags, and what it earns (a price each, a slice, or from a price when it varies, with how many a pie or pot makes). The "2 points, you have 1" line is gone. The back lists where it's made and its basic ingredients, without pantry amounts.
- **Knacks show as a stack**: the next level sits on top, named with its level (II, III…), its cost and what it adds; the levels after it show as cards beneath. Mastered knacks say so.

### Fixed

- **A flipped card no longer shows a copy of itself underneath**: the card picked up is hidden in the grid while it's held, and each side of a flipped card hides properly.

## Build 121 · Nov 22, 2026 · deployed

### Changed

- **Every card screen is built the same way**: a title, a line saying what the screen is for and what to do, tabs, a panel that stays put, the cards, and at most three buttons under them: confirm (□, Enter), an alternative (△, 1) and cancel (○, Backspace; Back or Close if the screen has none). Anything else a screen offers is a card on it.
- **Sending a supply order**: one button, "Send order…", asks how it should come: delivery with the carter, fetch it yourself, or a standing order. The other button copies the last order slip when the slip is empty and clears it when it isn't. Taking a pack off the slip is L3 on a controller (Delete or − on the keyboard).
- **Editing a standing order**: Done, and Pause/Resume as one button; its delivery days and stopping it are cards on the screen.
- **The cook button names the guest**: "Cook it for the traveller" (Bake for pies and bread); the other button cooks it for nobody in particular.
- **On the bill of fare**, All day / Meal times are the outer tabs (L1/R1) and the meals the inner ones (L2/R2).

### Fixed

- **Down on the D-pad goes down** on Skills and every card screen at larger UI sizes. The card in hand is drawn lifted, and at a big UI size the card beside it counted as "below"; moving now goes by where cards sit in the grid.

---

## Build 120 · Nov 22, 2026 · deployed

### Added

- **Innsight** (inn#90): hold L2 (Alt) to read the room. The camera eases in to 1.9×, the room greys out, and guests, who now wear everyday clothes like the keeper, show their occupation's colour. A card under each guest gives name (??? until known) and role, how hungry, thirsty or cold they look, a craving they said aloud, and what they were served before and now, with how it went; tastes stay "???". Equipment shows what's cooking, what's left, the tap's stock and the fire. R2 (Shift+Alt) adds a debug layer: true tastes, exact needs, schema and fussiness.
- **A new end-of-day tally**: three paper placards. The purse (the day's gain or loss in big figures, then takings, tips, spending, upkeep and the purse), the guests (served, came in, orders, a coloured bar of how they took it, walk-outs) and what was learned today (names, tastes, regulars opening up), with the kitchen's counts at the foot.
- **A new welcome screen**: the date, the shape of a day as a timeline, four cards for what to do, and the keys.

### Changed

- **Fewer Delights** (inn#92): each visitor draws their own tastes (1 love, 2 likes, 1 dislike), separately for food and drink, instead of their kind's whole list. Travellers like "warm" rather than love it. In an autopilot week Delights fell from 46% of serves to 12%, and repeating what worked no longer beats picking at random.
- **Card screens on a controller**: the D-pad moves over the cards only, and down on the bottom row stays put. Each button under the cards has a controller button of its own: □ the main one, ○ cancel or back, then △, L3, the touchpad and Create, as each button shows (1–4 on the keyboard). On the supplies slip △ still takes one off. Holding the D-pad repeats. A resting mouse no longer picks up the card under it when the screen redraws.
- **Fetch it yourself is a button again** on the supplies slip (L3 on a controller, 1 on the keyboard).
- **Every card has the same shape** (1 : 1.55), in two sizes: standard for things, large for choices. Long text moved to the back; what doesn't fit fades at the bottom. Every card picks up and its neighbours slide aside. The picked-up card stays inside the menu, below its tabs, and grows to fit its back when turned over.
- **Dish cards on the stove look like food**: a warm, firelit window, a bigger icon, time and servings as pills, and a green "On the menu" or amber "waiting for it" label.
- **Skills cards say what a recipe costs** ("2 points: you have 1"); missing equipment is a separate note, and equipment you own but haven't set out counts ("set out the dutch oven to make it"). Learning never needed equipment.
- **The morning guide goes desk first**: new equipment to place or new skills, then the crates, then new gear at the stove. The desk's Arrange the Kitchen card lights up whenever anything waits to be placed.
- **Highlights are about 15% stronger**: the glow in menus, the amber pulse, and the ring and arrow in the room.
- **The carter's crates go in a corner of the kitchen**, nearest the pantry, out of doorways and the spots where you stand to use things.
- **The Today list has no emojis**, and its toggle (O) now hides only the list in the log; the card on the left stays. It's called "Today's list in the log".
- **Location and inn cards turn over**: their backs carry the line that used to sit under the cards and a line of flavour.

### Fixed

- **Back-of-card text is readable**: dark ink on the paper instead of the menu's yellow and grey.

---

## Build 119 · Nov 22, 2026 · deployed

### Changed

- **Dear prices turn more guests away**: 70% of the usual guests come in (was 90%). Before, Dear always earned the most, because the room has seats to spare and losing a few guests cost nothing; now Fair and Dear earn about the same (about 4s a day apart in a simulated week), and the desk says "dearer, fewer".

### Added

- **The autopilot keeper** (`tools/sim/`, not in the game): runs the real game for a week in headless Chrome, serving, cooking, cleaning and ordering stock itself, and reports the money day by day, the guests hour by hour (come in, turned away, in the room) and how often serves delight. A "learner" keeper repeats whatever delighted each kind of guest; a "random" one picks ingredients at random.

---

## Build 118 · Nov 21, 2026 · deployed

### Changed

- **Dear prices say "fewer come in"** (was "a few fewer").
- **The stack of stages is real cards.** The older stages of an ingredient sit as cards behind the top one, each peeking out above it, slightly turned, with its band's colour showing (amber on the turn, rust stale). Turning the top card over leaves them where they are.
- **Recipe cards say it all on their face**: the picture, the name, then "~14 min · tended · 7 servings" over a rule; what always goes in as icons; the base choices as icons; "+ up to 2 extras"; on the menu or not (and who's waiting); the dish's flavour line; its tags at the foot. "Choose its ingredients" is gone. The back holds how it's made and what's in the pantry.
- **The desk speaks plainly.** Every desk card has its name (in title case), what you need to know now, a line on what it is in everyday words, and at the foot what picking it does ("Choose dishes and drinks →"). Bill of Fare says it's your menu and how many dishes are on it; House Prices shows the level and what it means (ale 4d a pint); Buy Supplies counts open orders not yet sent; Deliveries counts deliveries incoming, crates waiting and standing orders; Skills shows your level, points to spend and how close the next point is; the Journal counts new notes. Ten cards in two rows of five, no scrolling.
- **A flip tab instead of key hints**: the card picked up has a small ↻ tab just off its corner showing the key (F, or R3 on a controller) and "flip"; click it, right-click or press the key to turn the card over. The hint line no longer mentions it.
- **Cards lie flat until you tilt them**: no tilt by default; the sheen sits in the middle until the pointer or the right stick moves it.

### Fixed

- **A card's back is centred**: the name and the text panel sit in the middle of the card, not off to one side.
- **A turned card turns back** to its face when you move away from it.
- **Down on the D-pad always reaches the buttons under the cards** (Cook, Send it…), even while they can't be pressed yet. On the cook screen, Cook stays greyed until you choose a base, and down used to stop at the last row of ingredients.

## Build 117 · Nov 21, 2026 · deployed

### Added

- **Cards like playing cards.** Every card (the desk, cooking, supplies, the shop, the recipe book…) is printed card stock: a cream face in a thin printed frame, the icon in a dark art window, the name over a rule. Pointed at, a card lifts and tilts towards the pointer with a sheen moving across it; the one chosen with the keys or D-pad lifts and leans forward with a gold edge. A chosen card gets a red wax-seal ✓. The card picked up (grown under the cursor) shows its front and what picking it does, and **turns over** (F, right-click, or R3 on a controller) to its back, a latticed card back with the rest to read. On a controller the right stick tilts the card in hand.
- **Standing orders.** On a supplier's slip, "📌 Send it as a standing order" sends it and keeps it: each morning it's placed again for the supplier's next delivery day among its days, paid as it's placed (out-of-season lines are left off; if the purse can't cover it, that day's isn't sent and the log says so). A supplier can have several (milk every morning, an extra on Fridays). Their **📌 Standing orders** page shows one card each; pick one to change it on the same goods cards as the slip (−/+ change the standing order, not the slip), choose its days (📅, a tick for each of the supplier's delivery days), pause it (⏸: kept, nothing placed until you resume) or cancel it ("Cancel standing order"). What's already sent still comes. 📌 marks standing orders on the supplier's tab (⏸ when all are paused), the slips they place, the desk ("📌 Your standing order from Hollin's Farm"), the calendar and Deliveries.
- **Deliveries at the desk.** The desk's Supplies card is now **Buy Supplies**, and a new **Deliveries** card lists what's on its way, crates waiting at the kitchen door, and the last 60 deliveries (came with the carter, standing, fetched yourself, cancelled), each with what was in it and what it cost.
- **Cancel an order.** On Deliveries, an order on its way can be cancelled, for all your money back, until the supplier's order-by hour the evening before it comes (you're asked first). Its lines go back on the slip to change and send again; one placed by a standing order is skipped, and the standing order carries on.
- **Pie and bread on display can be ordered.** A guest can order pie if it's on the bill of fare or there are slices in the pie safe, and bread the same with the bread case, yours or the baker's.
- **A bowl that turns a taste says so on the table**: a small "sweet → bright" label under the bowl while there's some left, so you can tell without Innsight.
- **Xbox controllers.** An Xbox pad (or any controller that isn't a PlayStation one) works like the DualSense, and every prompt, button and the keys screen (H) name its buttons: A, B, X, Y, LB/RB, LT/RT, Menu, View. View opens the keys screen; so does Create on a DualSense.
- **Shelf life.** The pantry keeps each delivery as its own batch, and batches age from the morning after they arrive, by their ingredient's profile in `data/spoilage.json`: fish turns stale in a day and spoils in two, milk sours then curdles, meat and greens last a few days, butter and bacon a week, dry goods keep. Cooking takes the fresh first, and older batches only once the fresh runs out (and only at stages the dish allows: stale fish won't fry; bread pudding takes yesterday's bread first). A dish made with something stale is day-old (cheaper, and guests notice); sour milk makes it sour. Spoiled batches can't be used and stay on the shelves until you **clear out the spoiled** at the pantry, which now shows how each ingredient is keeping; pick an ingredient there to throw out what's past fresh. Waking says what's turned; ingredient cards say when the oldest is past fresh.
- **The baker's goods.** Pell the Baker sells a baker's pie (5d, six slices) and a batch of baker's bread (3d, eight slices). Carried in, they go into the pie safe or bread case and serve anyone who orders pie or bread, with one tag (homely): pleasant for most, a Delight for almost nobody. No recipe or oven needed; pie goes on the bill marked "the baker's". A slice sells for about a penny (what it cost x 1.4, `price.readyMade`).
- **Upkeep you can see.** Firewood (from the farm, 20 logs a cartload): the hearth burns 1.2 logs an hour while lit (more in winter or rain), each wood stove 0.6 while cooking; without wood the fire goes out and wood stoves stop, and the hearth shows the logs left. Lamp oil (0.15 pints an hour while the lamps are lit; without it they stay dark). Sundries (a little per guest; without them, tips halve). A licence of 140d every Monday. The end of the day shows what upkeep cost. **A red card under the objective** warns when one runs low (under about a day's worth), with what's left in hours of fire, hours of light or guests, and whether more is in a crate or coming with the carter; once one runs out it says "Out of lamp oil" and what that costs you, and glows. A new keeper starts with 140 logs, 8 pints of oil and 4 boxes of sundries (three or four days' worth); older saves get the same on loading. Rates in `economy.json` `upkeep`; placeholders.
- **Table snacks do things** while the bowl isn't empty and its tags suit the guest: roast chestnuts and apple rings make them wait longer; crostini and pickled eggs whet the appetite; salty bowls make them thirsty; bread and butter puts them at ease. Ale and cider loosen tongues too. **Pickled onions** (sweet tastes bright) and the **cheese board** (bitter tastes rich) change how a dish is judged; when that happens, a pill over the guest's head, above their reaction and under what they say, shows the old tag and turns over to the new one, glowing gold, then floats off; speech moves out of its way. Each snack's card says what it does.

- **First light**: a cue as the keeper wakes each morning, in a quiet room that fades back in after it. **Level up** has its own cue. **A pan sizzles** while anything made at a griddle cooks, as loud as the stew. First light is mixed softer than the service cues, a little above The Last Candle; the level-up cue matches the Delight chord.

- **No lamp oil means a dark inn.** When it gets gloomy inside and there's no oil, the room stays dark: passers-by come in at 0.4× the usual rate (the inn looks shut from the road) and guests wait 0.75× as long (`economy.json` `upkeep.lampOil` `darkFlow`, `darkPatience`; placeholders). The log says so as it happens.
- **Choose which batch goes in.** On the cook screen, each ingredient card has a coloured strip along its top saying which stage of it goes in: green FRESH, amber for past fresh but harmless (ON THE TURN, SOUR), rust for what costs the dish (STALE: day-old, −1 taste, sells for less). With more than one stage in the pantry, the other stages stack under the card (their colours show at its edge, also while it's grown under the cursor) with a count (2/3); Tab, R1 or the ⇄ on the strip brings the next to the top, and the top one goes in first. The dish panel shows what that does (fresh lit, or day-old). The card's drawer lists every stage in the pantry. Dishes that want old stock (bread pudding) start on the oldest. What "always goes in" still takes fresh first.
- **Fresh is a tag.** A dish made only from fresh stock carries **fresh**; anything on the turn takes it away, and it goes overnight. Some scholars like it, as some farmhands already could (`extraLikes`), and regulars can come to like it (it's in the taste pool).
- **Deliveries on the desk and the calendar.** The desk's Supplies card says "📦 A crate at the kitchen door" while one waits, or "🛻 Expected tomorrow" with whose order it is ("Your order from Hollin's Farm"). The calendar marks delivery days with 📦 (hover for who). A sent slip shows on its supplier's page as a signed slip with the day in big type and what's on it.

### Changed

- **Each supplier has pages**: 📝 Slip (the slip and their goods), 📌 Standing order and 🛻 On its way (n), the last two only when there is one, switched with L2/R2 or PageUp/PageDown, or clicked. The slip page no longer carries the standing order and the signed slips as banners above the goods.
- **Supply cards say less, more clearly**: the price and pack on one line, then "Pantry: 20 (fresh), 6 (on the turn), 3 (stale)", each stage in its colour (green, amber, rust, as on the cook screen). With more than one stage in the pantry, the card has the same stack under it. A counter across the foot, − 2 +, replaces the ✓ and "2 on the slip". The row of "− a sack of root veg" buttons under the slip is gone: take things off with the card's −, or △ / Delete. Opened up, a card says only what the thing is, in a line with a wink ("A whole bird, plucked and ready. Light, homely, and only slightly offended."): every ingredient has a `description` in ingredients.json. Under it, which of the recipes you know use it ("Goes into stew, porridge, tea and coffee."), or "None of the recipes you know use it." Salad greens are bright, not fresh: "fresh" is now only the condition tag.
- **The baker's prices.** A baker's pie costs 18d (six slices, about 4d each to a guest) and a batch of baker's bread 8d (eight slices, about 1.5d each); they were 5d and 3d.
- **The tag-flip pill is parchment, not gold**, since a flip isn't good or bad, just different: the bowl's icon and the old taste ease in, the old taste is struck through, and the new one follows an arrow in plum.
- **Out-of-season goods can't be ordered.** Apples, berries, walnuts, chestnuts, tomatoes, mushrooms, herbs and greens come and go with the calendar season (`seasons` in ingredients.json). Out of season, their cards are greyed at the end of the slip ("Only in summer", "Only in autumn and winter · back in autumn"). Copying last slip keeps them on, crossed out with "only in summer", and sending leaves them off. What's already in the pantry stays.
- **Turning in and waking are quiet**: background music and the room's ambience fade out fast for The Last Candle and for first light.
- **Deliveries pile up at the kitchen door**, one crate a morning, until you carry them in (one press takes the lot). Each crate's goods are dated the day it came, so a crate left waiting ages like anything else. The checklist says "Put away the delivery"; the desk says when one's due tomorrow.
- **A new keeper starts with 32 fish and 32 pints of milk** (was 84 and 80), so less rots on day 4.

### Fixed

- **The tutorial never picks itself up after a reload.** A save with the tutorial still going asks, after Continue, "Carry on with the tutorial?"; only Yes brings it back, and No drops it for good. Picked up, a step that needs the first guest (greet to eat) starts again from opening the inn, since that guest isn't in the save; before, it could resume on a step it could never finish.
- **✕ / Space on a card screen never presses a button you can't see selected**: it presses one only once the focus is down on the buttons.
- **The D-pad reaches every button on card screens.** Down from the last row of cards goes to the buttons under them (Fetch it yourself, the standing order, Tear it up, Copy last slip…); left and right move between them, ✕ presses one, up goes back to the cards. Before, a controller could only press the main button and the back button.
- **□ (X on Xbox) and Enter press the screen's main button** (Send it, Cook…) on card screens, instead of picking the card again. With no main button, they still pick the card.
- **The slip on Supplies** lists what's on it in tidy columns, with the total by the supplier's name; it had lost its styling and ran off the side.
- **Moving around a screen with the D-pad or arrows goes where you look.** Up and down go to the nearest card above or below, across sections and uneven rows. On Supplies, the two lists (for your bill, everything else) used to throw the cursor to the wrong card.
- **The calendar can be browsed.** The D-pad or arrows move a day at a time (up and down a week), and a line under it says what's on that day: the weather it had, market day, an order coming. Clicking a day does the same.
- **△ takes one off in menus** (a pack off the slip), as Delete does; the hint line in menus names the controller's buttons when one is in use.

## Build 116 · Nov 19, 2026 · deployed

### Added

- **A garnish board in the kitchen** for dishes (herbs, pepper, chives): in the small tavern's kitchen corner, and next to the prep table in the big one. The bar's garnish spot is now for drinks only; the wrong one tells you where to go.

### Changed

- **A finished objective's ✓ slides out from behind the card's right edge**, clear of the text, instead of stamping over it.

## Build 115 · Nov 19, 2026 · deployed

### Added

- **Guests bob as they walk**, like the keeper: in time with their footsteps, leaning a little the way they're going (in top-down, a slight swell mid-stride).

## Build 114 · Nov 19, 2026 · deployed

### Added

- **Levels.** Guests earn the keeper experience by how they took it: delighted 3, pleased 2, simply served 1. The first level takes 20, each after 14 more (about 5 levels in a 150-guest session). Each level is a point to spend in Skills. Placeholder curve, in `data/skills.json`.
- **Levelling up is celebrated.** A golden wave rises from the keeper's feet, then a gold "Level Up!" ribbon with the new level. The arrow points at the desk ("✦ New skills available") and the Skills card glows until you open it.
- **Knacks in Skills**, bought tier by tier on one card: **Quick hands** (wiping takes 0.8×, 0.65×, 0.5× as long) and **Charm** (every tip +1d, +2d, +3d).
- **A Dutch oven** (120d, Cooking): sits on a stove's back spot and bakes bread, pies and roasts at 0.6× speed. A roast on the small tavern's stove, early on.
- **Manage stove**: a tab on every stove menu (Tab or L1/R1) for its back spots. Take a kettle, coffee pot or Dutch oven off to the shelf, set a spare on, or swap one for another. Instant. A busy one waits; one with something left in it asks first. With every part busy, Space at the stove opens it.
- **Supplies come in a crate.** The carter leaves delivered supplies in a 📦 crate by the pantry; the arrow says "📦 Unpack supplies". Space (✕) next to it puts it all in the pantry. Fetching it yourself still goes straight in.
- **The arrow points at new things**: the desk for new furniture ("🛠 Place new equipment"), the stove for new gear ("🔧 Set out the Dutch oven"), each with an objective.
- **The tutorial ends** with a congratulations once the last step's done.
- **The wardrobe**: choose the keeper's coat and what's under it (the head), ten colours each. A new keeper wears slate blue over linen.
- **The keeper has two eyes** that blink, and **walking bobs** in time with the footsteps, leaning a little forward.
- **Progress bars say what's happening**: Cleaning…, Pouring…, Winding…, and Cooking…, Baking…, Boiling…, Brewing… or Preparing… at a station (on a multi-part stove, the part you're aiming at).
- **The garnish screen shows each drink's order plaque** and who it's for, and marks the garnish they asked for.
- Debug: **Level up** gives enough experience for the next level.

### Changed

- **A new keeper knows porridge, tea, coffee, stew, and bread and butter** (which needs a prep table); soup is learnt for 1 point.
- **Skills has tabs** (Drinks, Breakfast, Meals, Snacks, Knacks), and each recipe says where it's made and what your kitchen lacks for it.
- **Extras grey out** once a recipe's limit is reached, also when only one is allowed (take one out to pick another).
- **The trays beside the keeper only show with something on them.**
- **Controller glyphs** in menu buttons are drawn shapes, centred, beside the label; Resume is just "Resume".
- **The pause screen** says Toggle objectives, "keybind: H" and "Start Over?" (all your progress will be erased). Arrows and the controller move through it.

### Fixed

- **A wipe under way finishes** even if a guest at that table starts waiting to order.
- **Zooming with the right stick (and pinch) works** from 100%; it used to snap back.
- **Order plaque numbers are centred**, over guests and on tickets.

## Build 113 · Nov 19, 2026 · deployed

### Added

- **A tutorial, if you want it.** A new game asks "Play the tutorial?". Yes gives a guided first day in nine steps: the desk, the bill of fare, a pot of stew, opening up, a first guest (a patient traveller who comes for your stew), serving them, and buying a coffee pot. One step at a time shows on a card under the status card; a gold arrow and a soft ring point at where to go, and a gold ring lights the card or button to press in menus. Each step pays 10–30d (1 crown 40 in all), so the coffee pot never touches your starting purse. Wording and rewards are in `data/walkthrough.json`.
- **Objectives on screen.** Without the tutorial, the same card shows the next thing on today's checklist. A finished objective is stamped, shines gold and fades; its reward flies into the purse.
- **Money coming in shows by the purse** ("+5d"); payments close together add up.
- **A recipe book and Skills.** A new keeper knows porridge, soup, stew, tea and coffee (ale, cider and bought snacks need no recipe). Every 8 guests served earn a point; spend points on new recipes in **Skills** at the desk (1 point for simple dishes, 2 for bigger ones, 3 for the roast). Dishes you don't know say "learn it in Skills" on the bill of fare and don't show at the stove. Tuning in `data/skills.json`. Older saves know every recipe.
- **The pantry runs out, and Supplies at the desk.** Cooking, pouring, steeping, garnishes and bought snacks use stock. A Supplies card has a slip per supplier: pencil packs on, take them off with −, then send it for the carter (a few pence a morning) or fetch it yourself while the inn's shut. Goods your bill of fare uses come first, lowest stock first, saying which dish each is for and turning amber when low. A new keeper starts with about four busy days' worth of everything.
- **Start over** in the pause screen (Game tab), behind a confirm, so a controller can reset the save.
- **More dishes and kitchen pieces**: soup, fish cakes, and fish as a base for stew and pie; kettles and coffee pots sit on a stove's back; a tea urn kept from the kettle; a bread and pastry case; pots, pans and knives with better tiers; trays with 4, 6 or 8 slots. Table snacks include crostini, roast chestnuts, bread and butter and a cheese board, and garnishes suit their drink or dish.
- Debug: **Fill pantry** tops the pantry up to the starting stock.

### Changed

- **The isometric view is the default.** Top-down is still a press of V away.
- **Dish cards list what they take**: what always goes in, the base choices and the extras, with how much of each is in the pantry (amber when short).
- **Tab picks one part of a stove** (a hob, the kettle, the coffee pot), and Space works on just that part. **Hold F** (□ on a controller) to hurry what's cooking there; Space still hurries too.
- **Controller in menus**: □ presses the confirm button and ○ the negative one (Not now, Keep playing), each marked with its glyph while the controller's in use.
- **The small tavern starts with a used two-hob stove**, so porridge and stew can cook at once.
- **Prices are worked out from what goes in** (ingredients, the cook's time, a margin), so dishes cost what their choices cost.
- **Until you set the bill of fare**, waking says it's on its default (ale and cider), and so does the objective card.

## Build 112 · Nov 19, 2026 · deployed with build 113

### Changed

- **Everything on the bill costs 7% more.** Guests pay the exact amount, fractions of a penny and all, so it adds up over a day even on a 4d pint; the bill shows prices to the nearest penny (a roast now reads 10d, a fry-up 9d). One knob (`PRICE_MARKUP` in money.ts) for tuning.

## Build 111 · Nov 19, 2026 · deployed

### Changed

- **The rest of the kitchen's screens match the cooking ones.**
  - A station's choices ("What now?", "Put back which?", "Empty which?") are small cards with an icon and one line each, not a plain list.
  - **Snack bowls** show the bowl that's out at the top, with how much is left; each snack says whether it makes guests thirsty, and grows to say what it is and whether picking it tops up or swaps the bowl.
  - **The pie safe** is in headed sections (from the oven, in the safe, on your tray), with slices shown as dots and day-old pies marked.
  - Offering something unasked, the scrap bin, the kitchen hatch and setting a tray down lost their paragraphs and say what picking does ("Give it to Ana", "Throw it away"). The bin's button is now "Throw it all away".

## Build 110 · Nov 19, 2026 · deployed

### Changed

- **Cards grow when you point at them.** The card under the cursor, controller or mouse grows in place (a quick animation) and its description and what picking it does fade in inside it. This replaces the small panel that used to pop up beside it.
- **Desk cards are down to a name and one line**: the state ("Not set", "Fair", "Unread", "Autumn 1") or, with nothing to report, what's inside ("Information about patrons you served."). The rest shows when a card grows. The newspaper card is now "Today's Newspaper".

## Build 109 · Nov 19, 2026 · deployed

### Changed

- **Cooking screens all work the same way.** Choosing what to make at a stove, oven or prep table is now a row of cards: how long each takes (and whether you must stay with it), how many guests are waiting for it, whether it's on the board, and its tags. Point at one for what a batch makes and its description. Dishes guests are waiting for come first.
- **Building a dish shows the result first.** A panel at the top shows the dish as it will come out, with the tags your ingredients add lit up; below it, the ingredients in one row (point at one to see what it adds); then one button, **Cook**, **Bake** or **Boil**, that says what's still missing or who it's for. The recipe's description sits quietly under the title.
- **Steeping tea and garnishing a drink** use the same panel and cards: the cup or drink as it will be, who it's for, and what each leaf or garnish adds.

## Build 108 · Nov 19, 2026 · deployed

### Added

- **Cards say more when you point at them.** With the cursor, controller or mouse on a card, it lifts and a panel beside it says what it is and what picking it does. At rest a card keeps to the essentials: name, one fact (a price, a count), its state, and tags for food.
- **House prices has its own screen**: Cheap, Fair and Dear side by side, each with the price of a pint, how much it changes everything, and what it does to the number of guests. It used to step round silently on each press.

### Changed

- **The desk is tidier**: two balanced rows (bill of fare, prices, newspaper, calendar; then equipment, arranging, journal), every card the same height, each saying what's inside and how things stand ("Not set", "Fair · ale 4d a pint", "3 pieces"). The paragraph at the top is gone.
- **Equipment**: "Supplies" is now **Upgrades** (wider trays, seasoned oak). The tabs stay in place while you scroll; cards show the price and one line of status; what you own has a "You have 1" band. The long instructions are down to one line.
- **Bill of fare** is shorter: the mode switch, meal tabs, the band of the day and the meal's hours stay pinned at the top; the dishes sit in two even rows of seven, each with its price, where it's made and its tags. Dishes you can't make say what they need.
- Newspaper sections have a heading with a note: "Weather · forecasts may be wrong".

## Build 107 · Nov 18, 2026 · deployed

### Added

- **Background music.** After 90 seconds with no music, a background track fades in softly (over 6 s) and fades away over its last 8 s (clean, not through the horn, heard the same in every room), then quiet again before the next one, never the same track twice running. Winding the gramophone fades it out. It's on the Music volume. Six tracks: _Dawn in the Vale_, _A Day of Gentle Rain_, _A Rather Busy Morning_, _Beyond the Green Hills_, _The Long Road Ahead_, _Where the River Bends_.
- **The Last Candle**, a short jingle, plays as the keeper turns in and the screen fades to the day's summary. Any background track playing makes way for it.
- **The desk and the menus have sounds.** Opening the desk: you sit down, then shuffle the papers. The journal opens and its pages turn; tabs turn a page too (bill of fare, Equipment). The newspaper rustles open and folds up; the calendar flips; the bill of fare is picked up off the desk. House prices and buying or selling equipment clink coins. Arranging the kitchen taps the table as you start and as each piece goes down, and finishing plays the piano. Confirming in the in-world menus ticks a box with a pen (the bill of fare, cooking, snack bowls, the pie safe, garnishing, the bin, the hatch, setting a tray down, an unasked gift). Pausing opens a wooden latch, then everything goes quiet.

### Changed

- **The gramophone picks up where it stopped.** If the spring gives out mid-record, winding it again carries on from that point in the record, coming back up to speed over a moment (no needle drop: the needle never left). If the spring was spent as a record ended, winding it again plays the next record, not the same one over.
- The piano confirm now plays only for choices outside the world (where to start, which inn) and for finishing arranging the kitchen; putting up the bill of fare ticks a box, buying clinks coins.
- Behind the scenes: sound files are sorted into folders by what plays them (cues, menus, weather, ambience, fire, cooking, foley, gramophone, bgm, jingles). The unused finger snap is parked.

## Build 106 · Nov 18, 2026 · deployed

### Changed

- Tip sounds: the **Delight coins** if anything that visit delighted the guest; otherwise by size, **the coin purse** for 3d or more and the **small tip** sound below that.

## Build 105 · Nov 18, 2026 · deployed

No change: meant to bring back the Delight coins for tips, but the edit didn't make it in. Done in 106.

## Build 104 · Nov 18, 2026 · deployed

### Changed

- The tip, paid on the way out, plays the **coin purse** sound (not the Delight one). Orders keep their coin sounds by size; the coin purse is no longer one of them.
- **Walking out** on an order, a guest still leaves **half** the tip they'd built up: they may have been well served all evening.

## Build 103 · Nov 18, 2026 · deployed

### Changed

- **Tips are paid when a guest leaves**, all at once, not with each serve. Everything they meant to tip over the visit builds up, so a good visit ends on one bigger moment (and the tip sound, or the Delight one if any serve delighted them). Walking out on an order, they keep it. At closing time everyone still in settles up.
- Orders are still paid for at the table, when they're served.

## Build 102 · Nov 18, 2026 · deployed

### Changed

- **Equipment and goods cost coin.** Each card in the shop shows its price in coins, and greys out with how much you're short when you can't afford it. Prices (placeholders, tuned to the pacing targets): tea kettle 5s, coffee pot 8s, ale or cider barrel 6s, copper kettle 15s, pie safe 1 crown, prep table 1 cr 5s, tea urn 2 cr, wood stove 3 cr, two-hob stove 6 cr, range stove 12 cr, bread oven 15 cr; wider trays 1 cr, seasoned oak 5s.
- **Buying asks how:** order it and **the carter brings it tomorrow morning**, or **fetch it yourself now**, which takes about an hour and a half and only while the inn is shut and empty.
- What the carter brings **waits to be placed**: the desk's Arrange the kitchen card says how many, the morning checklist has a line for it, and arranging starts with the first one in hand ("Place what the carter brought", A or △, for the next). Esc sets it aside for later.
- **Delete sells** the piece in hand back for half its price (it used to just go to the shed). The end-of-day screen shows what was spent and sold back.
- What you start with is yours already, as before. No secondhand pieces yet: they come with the tinker.
- Debug: "Carter now" delivers today's orders straight away.

## Build 101 · Nov 18, 2026 · deployed

### Added

- **Coin.** A purse in crowns, shillings and pence (10d = 1s, 10s = 1 crown), shown on the status card. Money is drawn as small turned coins in their metal (gold crown, silver shilling, copper penny), each with its count: on the status card, the bill of fare, the desk, the end-of-day screen and the pops over guests. A new keeper starts with 2 crowns; older saves get the same.
- **Guests pay** for what they ordered, always, however it went. **Tips follow the reaction:** a Delight tips about half the price again, Pleased a penny or so, anything else nothing. The coins rise beside the guest.
- **Unasked serves are on the house:** no charge, but a Delight or Pleased still tips.
- **Prices** come from the dish and what's in it: ale 4d, tea and coffee 3d, a serving of stew 6d, fried fish 7d, a fry-up 8d, a roast 9d (placeholders). Dearer ingredients (beef, bacon, cheese, lamb…) add a penny or two; a garnish adds a penny. They never inflate. The bill of fare shows each price.
- **House prices** on the desk: Cheap (a quarter off; a few more come in), Fair, or Dear (about a third more; a few fewer come in). Pick the card to switch.
- **Coin sounds** when a guest pays, a moment after their reaction. A Delight that tips has its own sound, and so does a tip. Otherwise it goes by the biggest coin: a few pennies, a handful from the purse, silver, crowns. A table paying at once clinks one after another.
- The end-of-day screen opens with takings, tips and what's in the purse.
- Debug: +1 / −1 crown.

## Build 100 · Nov 18, 2026 · deployed

### Changed

- **The small tavern is the first choice** when a new game asks which inn is yours, and it's picked unless you choose otherwise. It's tagged "easiest start"; the big tavern is tagged "harder". Saves from before there was a choice stay in the big tavern.

## Build 99 · Nov 17, 2026 · deployed

### Changed

- **A serving goes back into any pot of the same dish**, made with the same ingredients, if that pot has room (fewer servings than it started with). Before, only the pot it came out of would take it. If its own pot is gone and the hob is free, it still starts a pot there. A pot that won't take it says why: it's full, or it was made with other ingredients.
- The desk's arrow and the "set the bill of fare" reminders stay until you press **Put it up**, even with the same bill. Picking dishes and closing the screen no longer counts.

## Build 98 · Nov 16, 2026 · deployed

### Added

- **The desk teaches itself.** Until you've set the bill of fare once, the desk glows and an arrow points to it ("Set the bill of fare"), in both views.
- The desk screen says what it's for ("Manage your business"). While the bill of fare isn't set, a warning sits over the cards and the Bill of fare card pulses.
- **Where each dish is made**, on the bill of fare cards: a pot on a hob, a pan on a hob, in an oven, the kettle, the coffee pot, the prep table, a barrel. Hover for the equipment that can make it.

### Changed

- **One button puts things down**: R (or Q), D-pad ↓ on a controller, 🫳 on touch. At the station a dish came from, it goes back there; anywhere else, a tray goes down on the nearest counter or table. △ is free while playing; the touch bar's ↩️ is gone.
- **Tended dishes come to you.** Fish, eggs, toast and a fry-up need you at the stove; when they're done they go straight onto your tray if there's room, and wait on the shelf if not.
- The "range" is called the **range stove**.

### Fixed

- Small tavern: a chair at the right-hand table stood off the table's corner.

## Build 97 · Nov 16, 2026 · deployed

### Added

- **A small tavern**, as an optional start. After picking where the inn stands, a new game asks which inn is yours: the big tavern (as before) or a small one. The small one has:
  - two four-seat tables and three stools at a short bar
  - a small fire and the gramophone
  - a one-hob stove, a kettle, one barrel of ale and the pantry
  - no oven and no prep table
  - a spare room let to a tenant

  Everything else can be bought at the desk and placed.

### Changed

- The bill of fare greys out dishes your kitchen can't make and says why ("needs an oven", "needs a barrel of cider"). Guests never order them, even if they're on a bill, so selling the oven can't strand an order.

## Build 96 · Nov 16, 2026 · deployed

### Changed

- **Two levels of tabs.** L1/R1 (Tab on the keyboard) switch the outer level; L2/R2 (PageUp/PageDown) switch the tabs inside it. On the bill of fare: L1/R1 switch between the all-day bill and meal times, L2/R2 between breakfast, lunch, dinner and between meals. This replaces build 95's single row. The pause screen and the equipment shop have one level, on L1/R1.

## Build 95 · Nov 16, 2026 · deployed

### Changed

- Bill of fare: **Tab** (L1/R1 on a controller) walks one row: All-day bill → Breakfast → Lunch → Dinner → Between meals → back. Stepping onto a meal switches to meal times; back onto the all-day bill switches back, and every bill keeps what's on it. Before, Tab did nothing on the all-day bill, and a controller couldn't change the mode at all.

## Build 94 · Nov 16, 2026 · deployed

### Changed

- Controller: **□ confirms** a screen (Cook, Put up…) without going to its button; **✕ picks** (an ingredient, a card, a list item), like Space.
- Controller: **D-pad ↓** puts a dish back, and **holding ↓** empties a pot. △ only sets a tray down.
- Controller: ○ no longer stops the keeper (letting go of the stick does that). ○ and □ are free while playing; ○ still goes back in menus.

## Build 93 · Nov 16, 2026 · deployed

### Added

- **Controller support** (PS5 DualSense, or any controller Chrome and Edge map to the standard layout).
  - **Playing:** left stick walks (all the way over, or R2, runs) · ✕ uses, like Space (hold to hurry or clean; garnishes at the counter) · ○ stops · L1/R1 pick between things in reach · △ sets a tray down, held △ empties a pot · D-pad ←/→ choose a card, ↑ plays it, ↓ puts a dish back · right stick zooms (↑↓) and turns the isometric camera (←→) · R3 switches the view · Options pauses · the touchpad opens the keys screen.
  - **Menus:** D-pad or left stick to move, ✕ confirms, ○ goes back or closes, L1/R1 switch tabs.
  - **Arranging the kitchen:** the left stick drives a cursor · ✕ picks up and places · ○ puts back or finishes · □ buys · △ another · L2 gets rid of the piece in hand.
- When a controller is in use, the prompts and the arrange banner show its buttons (✕, ○, △…) instead of keys.
- The keys screen (H) has a controller section.

## Build 92 · Nov 16, 2026 · deployed

### Added

- **Keys and controls screen**: press **H** (or Pause → Game → Keys and controls). It lists every key, grouped: getting about, using things, serving, arranging the kitchen, looking, the day.

### Changed

- The side panel's help is down to one line (Space, R, X, H), so the "What's happening" log has more room.
- On a busy night the Orders list scrolls in its own box instead of pushing the trays and the log off the panel. The tickets along the top still show every order.

## Build 91 · Nov 16, 2026 · deployed

### Changed

- A serving goes back (R) only into the pot it came out of, or onto its hob if that's empty now. A fresh pot of the same dish won't take it.

## Build 90 · Nov 15, 2026 · deployed in 91

### Changed

- **Space always serves, picks up, pours or cooks.** It asks only when two of those are possible at once (the range's hob and oven both ready).
- **R** puts back a dish picked up by mistake; **X** empties a pot, urn or kettle. On touch screens these are ↩️ and 🗑️ on the toolbar.

## Build 89 · Nov 15, 2026 · deployed in 91

### Added

- **Equipment shop tabs**: Cooking, Drinks, Storage, Supplies (Tab switches). What you own comes first, with a gold border and a count.
- **Fuel** on equipment, shown as a tag (🪵 wood on the stoves and ovens).
- **Ale and cider barrels** to buy and place. The two taps at the bar are barrels now, movable like the rest.
- At a station with several dishes ready, choose what to pick up, or pick up everything.
- Put back a dish picked up by mistake; empty a pot to free the hob.

## Build 88 · Nov 15, 2026 · deployed in 91

### Added

- While arranging the kitchen: **Buy** (B) opens the equipment without leaving, and **+ Another** (A) hands you one more of what you just placed.

## Builds 86–87 · Nov 15, 2026 · deployed

### Added

- **Isometric view**: V or Pause → Display switches between top-down and isometric. Blocks drawn in code, back to front, so the keeper passes behind tables and the counter. Walls are low except along the back.
- **Zoom** in both views: mouse wheel, pinch, or [ and ]. Each view keeps its own zoom.
- **Turn the isometric camera** a quarter at a time with , and .

### Changed

- The keeper walks round guests instead of getting stuck on them, and finds a new way if someone steps in front.
- Tables are easier to tap on a touch screen: a tap just off the edge counts.
- The mouse wheel zooms now; Tab picks between things in reach.

## Build 85 · Nov 15, 2026 · deployed

### Added

- Nooks in the kitchen wall, so kettles and coffee pots stand side by side behind the bar.
- A counter flap at the right end of the counter: the keeper's way through.

## Build 84 · Nov 15, 2026

### Added

- **Bread**, and the bread oven bakes two at once (bread, pies, roasts, in any pair).
- **Pie safes** to buy; they share the pies between them.
- More snacks: crostini, bread & butter, a cheese board, pretzels, roast chestnuts, pickled onions, dried apple rings.
- **Seasoned oak** firewood: everything heated cooks a little faster.

## Build 83 · Nov 15, 2026

### Added

- **Equipment** to buy at the desk (money's no object for now) and **Arrange the kitchen**: move any piece at any time, and the clock stops while you do. What's cooking moves with it.
- A two-hob stove, a stove with an oven (the range), a copper kettle, a tea urn. Hobs take a pot or a pan.

### Removed

- The separate pan station: hobs do pans now.

## Builds 79–82 · Nov 15, 2026

### Changed

- Snack bowls sit in the middle of long tables.
- Pop-ups fit the screen at any UI size, and their content scrolls.
- The desk, the bill of fare, the journal and the calendar stop the clock.
- Records and the fire are quieter by default.
- Card grids are centred, with room for the focus ring.

## Build 78 · Nov 15, 2026

### Added

- **Breakfast**: scrambled eggs, toast, a fried breakfast, porridge. **Roasts** in the oven.
- A **tabbed pause screen** (Game, Sound, Display) with volume sliders for effects, music and background, and a UI size slider.
- Sound fades in at the start of the day, as the keeper wakes.

## Build 77 · Nov 15, 2026

### Added

- **Meal times** on the bill of fare: one all-day bill (the default), or a bill per meal with drinks only between meals.
- **Names learned over time**: guests show by their role until they tell you their name; how soon depends on how open they are.

### Changed

- Chatter lasts as long as it takes to read, and gets cut short when someone at the table is waiting.

## Builds 74–76 · Nov 15, 2026

### Added

- **Readable chatter**: dark plates with tails; one voice per table; bubbles nudge apart.
- **Order tickets** along the top: upright cards with the order number on a plaque at the bottom. The same ringed plaque floats over the guest, and both count down together to a walkout.

## Builds 69–73 · Nov 15, 2026

### Added

- **The counter**: stools, snack bowls for the bar, a kettle and coffee pot behind it.
- **Coffee** by the pot, poured by the cup.
- **Tea by the kettleful**: boil once, steep a cup at a time with its own leaf; guests ask for a leaf by name.
- **The gramophone**: wind it, put a record on. The spring runs down and the record sags.
- Sound settings; the status page (docs/status.md).

## Builds 62–64 · Nov 14, 2026

### Added

- **Light and dark**: daylight through the windows by hour, calendar season and weather; lamps lit when it's gloomy; candles on tables; the keeper carries a candle; thunder flashes.
- **Seasonal tastes**: what people crave shifts with the calendar season.
- **The morning newspaper**: forecast, market days, town news.
- **A calendar** screen (K, the desk, or the status card).

### Fixed

- The location picker stays steady; pies wait on the oven until there's room in the pie safe.

## Builds 52–58 · Nov 14, 2026

### Added

- A **status card** over the map: date, time, weather.
- Thunder, wind and street sounds.
- **Orders grow from needs**: hunger, thirst and warmth decide what people ask for, with a soft "full".
- **Soaked guests seek the fire.**
- **Pick where the inn stands**: town centre, dockside, mountainside, crossroads, hill country. It reshapes the year, the weather and who passes by.
- Rain brings passers-by in and keeps them; when it stops, guests decide whether to go.

## Builds 44–48 · Nov 14, 2026

### Added

- **One time of day** for everything (greetings, cravings, flow, weather).
- **Needs** measured: hunger, thirst, warmth.
- **A calendar**: four calendar seasons, weekdays, years.
- **Weather**: states with transitions, rain with intensity that you can hear, guests who talk about it.

## Builds 37–43 · Nov 12–13, 2026

### Added

- One-button mouse: click to walk, click to use, double-click to run, right-click to stop.
- Station shelves: finished dishes wait where they were made.
- **Card screens** for cooking, garnish, offering, the bin, the hatch, setting a tray down, the desk, the bill of fare and upgrades.
- The urn pours with its own length and sound.
- The fire has a sound: it catches, roars, settles and dies down.
- `npm run deploy`, `--no-bump`, and Vercel builds from source on every push.
- The game pauses when its tab goes out of sight.

### Changed

- The piano confirm plays only on real decisions (the bill of fare, upgrades).

## Builds 21–30 · Nov 12, 2026

### Added

- **The first prototype**: the keeper's day from waking to turning in; guests who order, wait, eat, react and leave; cooking at stations; communal pots and single servings; two trays; garnishes; hidden tastes in four schemas (open, reserved, unformed, veiled); regulars and a journal; mess and cleaning; the "Today" checklist; sound.
- Table serves: reactions ring out one by one, with a breath between.
